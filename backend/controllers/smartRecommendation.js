const db = require('../config/db');
const { ok, fail } = require('../utils/responseHelper');
const { normalizeProduct } = require('./productController');

const LIMIT = 10;
const query = db.promise().query.bind(db.promise());

// Products bought in the same orders as the given products (most often first).
async function boughtTogether(productIds, excludeIds, limit) {
  if (productIds.length === 0) return [];
  const [rows] = await query(
    `SELECT p.*, COUNT(*) AS score
     FROM order_items a
     JOIN order_items b ON a.order_id = b.order_id AND a.product_id <> b.product_id
     JOIN orders o ON o.id = a.order_id AND o.status <> 'rejected'
     JOIN products p ON p.id = b.product_id
     WHERE a.product_id IN (?) AND p.id NOT IN (?) AND p.stock > 0
     GROUP BY p.id
     ORDER BY score DESC
     LIMIT ?`,
    [productIds, excludeIds.length ? excludeIds : [0], limit],
  );
  return rows;
}

async function bestSellers(excludeIds, limit) {
  const [rows] = await query(
    `SELECT p.*, COALESCE(SUM(oi.quantity), 0) AS sold
     FROM products p
     LEFT JOIN order_items oi ON oi.product_id = p.id
     WHERE p.stock > 0 AND p.id NOT IN (?)
     GROUP BY p.id
     ORDER BY sold DESC, p.id
     LIMIT ?`,
    [excludeIds.length ? excludeIds : [0], limit],
  );
  return rows;
}

async function sameCategory(categories, excludeIds, limit) {
  if (categories.length === 0) return [];
  const [rows] = await query(
    `SELECT * FROM products
     WHERE category IN (?) AND stock > 0 AND id NOT IN (?)
     ORDER BY id LIMIT ?`,
    [categories, excludeIds.length ? excludeIds : [0], limit],
  );
  return rows;
}

// Appends rows to `picked` without duplicates, up to LIMIT.
function addUnique(picked, rows) {
  const seen = new Set(picked.map((p) => p.id));
  for (const row of rows) {
    if (picked.length >= LIMIT) break;
    if (!seen.has(row.id)) {
      seen.add(row.id);
      picked.push(row);
    }
  }
}

const strip = (rows) => rows.map(({ score, sold, ...p }) => normalizeProduct(p));

// GET /api/recommendations  (logged-in user's own picks)
// Order: bought together with cart/viewed items, same category, best sellers.
const getSmartRecommendations = async (req, res) => {
  const userId = Number(req.user && req.user.sub);
  if (!Number.isInteger(userId)) return fail(res, 'Invalid user.', 401);

  // Someone asking for another user's id gets a 403 instead of their data.
  if (req.params.userId !== undefined && Number(req.params.userId) !== userId) {
    return fail(res, 'You can only view your own recommendations.', 403);
  }

  try {
    const [cartRows] = await query(
      `SELECT p.id, p.category FROM cart c JOIN products p ON p.id = c.product_id WHERE c.user_id = ?`,
      [userId],
    );
    const [viewRows] = await query(
      `SELECT p.id, p.category, MAX(ua.created_at) AS last_seen
       FROM user_activity ua JOIN products p ON p.id = ua.product_id
       WHERE ua.user_id = ? AND ua.action = 'view'
       GROUP BY p.id, p.category ORDER BY last_seen DESC LIMIT 10`,
      [userId],
    );

    const cartIds = cartRows.map((r) => r.id);
    const interestIds = [...new Set([...cartIds, ...viewRows.map((r) => r.id)])];
    const categories = [...new Set([...cartRows, ...viewRows].map((r) => r.category))];

    const picked = [];
    // Don't suggest what they already bagged or just looked at, except as a last-resort filler.
    addUnique(picked, await boughtTogether(interestIds, interestIds, LIMIT));
    addUnique(picked, await sameCategory(categories, [...interestIds, ...picked.map((p) => p.id)], LIMIT));
    addUnique(picked, await bestSellers([...cartIds, ...picked.map((p) => p.id)], LIMIT));

    return ok(res, strip(picked));
  } catch (err) {
    console.error(err); return fail(res, "Database error.", 500);
  }
};

// GET /api/recommendations/product/:productId  ("Bought together", public)
const getRelatedProducts = async (req, res) => {
  const productId = Number(req.params.productId);
  if (!Number.isInteger(productId)) return fail(res, 'Invalid product.', 400);

  try {
    const [[product]] = await query('SELECT id, category FROM products WHERE id = ?', [productId]);
    if (!product) return fail(res, 'Product not found.', 404);

    const picked = [];
    addUnique(picked, await boughtTogether([productId], [productId], LIMIT));
    addUnique(picked, await sameCategory([product.category], [productId, ...picked.map((p) => p.id)], LIMIT));
    addUnique(picked, await bestSellers([productId, ...picked.map((p) => p.id)], LIMIT));
    return ok(res, strip(picked.slice(0, 6)));
  } catch (err) {
    console.error(err); return fail(res, "Database error.", 500);
  }
};

// POST /api/activity/view  { productId }
const recordView = async (req, res) => {
  const userId = Number(req.user && req.user.sub);
  const productId = Number(req.body && req.body.productId);
  if (!Number.isInteger(userId) || !Number.isInteger(productId)) {
    return fail(res, 'Invalid request.', 400);
  }
  try {
    // Skip repeat views of the same product within 5 minutes.
    const [recent] = await query(
      `SELECT id FROM user_activity WHERE user_id = ? AND product_id = ? AND action = 'view'
       AND created_at > (NOW() - INTERVAL 5 MINUTE) LIMIT 1`,
      [userId, productId],
    );
    if (recent.length === 0) {
      const [exists] = await query('SELECT id FROM products WHERE id = ?', [productId]);
      if (exists.length === 0) return fail(res, 'Product not found.', 404);
      await query(`INSERT INTO user_activity (user_id, product_id, action) VALUES (?, ?, 'view')`, [userId, productId]);
    }
    return ok(res, { recorded: true });
  } catch (err) {
    console.error(err); return fail(res, "Database error.", 500);
  }
};

module.exports = { getSmartRecommendations, getRelatedProducts, recordView };
