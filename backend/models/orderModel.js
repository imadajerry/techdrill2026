const db = require('../config/db');

// ➕ Create Order
const createOrder = (orderData, callback) => {
  const sql = `
    INSERT INTO orders (user_id, total_amount, status, payment_method, payment_status, shipping_address, eta, tracking_note, razorpay_order_id, razorpay_payment_id, razorpay_signature)
    VALUES (?, ?, 'placed', ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [
    orderData.user_id,
    orderData.total_amount,
    orderData.payment_method || 'COD',
    orderData.payment_status || 'paid',
    orderData.shipping_address || '',
    orderData.eta || null,
    orderData.tracking_note || 'Order confirmed and waiting for ops acceptance.',
    orderData.razorpay_order_id || null,
    orderData.razorpay_payment_id || null,
    orderData.razorpay_signature || null,
  ], callback);
};

// ➕ Add Order Items
const addOrderItems = (orderId, items, callback) => {
  const sql = `INSERT INTO order_items (order_id, product_id, quantity, size, price) VALUES ?`;
  const values = items.map(item => [
    orderId,
    item.product_id,
    item.quantity,
    item.size || null,
    item.price,
  ]);
  db.query(sql, [values], callback);
};

// 📥 Get Orders by User (with items and product details)
const getOrdersByUser = (userId, callback) => {
  const sql = `
    SELECT
      o.id, o.total_amount, o.status, o.payment_method, o.payment_status,
      o.shipping_address, o.eta, o.tracking_note, o.razorpay_order_id, o.razorpay_payment_id, o.created_at,
      oi.id AS item_id, oi.quantity AS item_quantity, oi.size AS item_size, oi.price AS item_price,
      p.id AS product_id, p.name AS product_name, p.category AS product_category,
      p.price AS product_price, p.originalPrice AS product_originalPrice,
      p.image AS product_image, p.description AS product_description,
      p.stock AS product_stock, p.badge AS product_badge, p.targetGroup AS product_targetGroup
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    WHERE o.user_id = ?
    ORDER BY o.created_at DESC
  `;
  db.query(sql, [userId], callback);
};

// 📥 Get All Orders (Admin) with user details
const getAllOrders = (callback) => {
  const sql = `
    SELECT
      o.id, o.total_amount, o.status, o.payment_method, o.payment_status,
      o.shipping_address, o.created_at,
      u.username AS customer_name, u.email AS customer_email,
      (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
    FROM orders o
    JOIN users u ON o.user_id = u.id
    ORDER BY o.created_at DESC
  `;
  db.query(sql, callback);
};

// ✏️ Update Order Status
const updateOrderStatus = (orderId, status, trackingNote, callback) => {
  const sql = "UPDATE orders SET status = ?, tracking_note = ? WHERE id = ?";
  db.query(sql, [status, trackingNote || null, orderId], callback);
};

// Get single order with items
const getOrderById = (orderId, callback) => {
  const sql = `
    SELECT
      o.id, o.user_id, o.total_amount, o.status, o.payment_method, o.payment_status,
      o.shipping_address, o.eta, o.tracking_note, o.razorpay_order_id, o.razorpay_payment_id, o.created_at,
      oi.id AS item_id, oi.quantity AS item_quantity, oi.size AS item_size, oi.price AS item_price,
      p.id AS product_id, p.name AS product_name, p.category AS product_category,
      p.price AS product_price, p.originalPrice AS product_originalPrice,
      p.image AS product_image, p.description AS product_description,
      p.stock AS product_stock, p.badge AS product_badge, p.targetGroup AS product_targetGroup
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    WHERE o.id = ?
  `;
  db.query(sql, [orderId], callback);
};

const SHIPPING_FREE_FROM = 10000;
const SHIPPING_FEE = 299;
const computeTotal = (subtotal) =>
  Math.round((subtotal + (subtotal >= SHIPPING_FREE_FROM ? 0 : SHIPPING_FEE)) * 100) / 100;

// Read-only price/stock check used before the payment window opens.
// Throws an error with .http set when the bag can't be fulfilled.
async function quoteItems(items) {
  const ids = [...new Set(items.map((i) => i.product_id))];
  const [products] = await db.promise().query('SELECT id, name, price, stock FROM products WHERE id IN (?)', [ids]);
  const byId = new Map(products.map((p) => [p.id, p]));
  const wanted = new Map();
  for (const it of items) {
    if (!byId.has(it.product_id)) throw Object.assign(new Error('A product in your bag no longer exists.'), { http: 404 });
    wanted.set(it.product_id, (wanted.get(it.product_id) || 0) + it.quantity);
  }
  for (const [pid, qty] of wanted) {
    const p = byId.get(pid);
    if (p.stock < qty) throw Object.assign(new Error(`Only ${p.stock} left of ${p.name}.`), { http: 409 });
  }
  const subtotal = items.reduce((sum, it) => sum + Number(byId.get(it.product_id).price) * it.quantity, 0);
  return { total: computeTotal(subtotal) };
}

const getCartItemsForQuote = async (userId) => {
  const [rows] = await db.promise().query('SELECT product_id, quantity FROM cart WHERE user_id = ?', [userId]);
  return rows.map((r) => ({ product_id: r.product_id, quantity: r.quantity }));
};

// A verified payment that could not become an order (e.g. stock ran out after
// paying). Stored as a rejected, paid order so an admin can refund it; no schema change.
async function recordOrphanPayment(userId, info, amount) {
  const [r] = await db.promise().query(
    `INSERT INTO orders (user_id, total_amount, status, payment_method, payment_status, shipping_address, tracking_note, razorpay_order_id, razorpay_payment_id, razorpay_signature)
     VALUES (?, ?, 'rejected', 'Razorpay', 'paid', ?, ?, ?, ?, ?)`,
    [userId, amount, info.shipping_address, 'REFUND DUE: payment received but the order could not be fulfilled (stock changed).',
      info.razorpay_order_id, info.razorpay_payment_id, info.razorpay_signature]);
  return r.insertId;
}

// 🔒 Place an order atomically: lock products, verify stock, decrement stock,
// insert order + items (prices taken from the catalogue) and clear the cart.
// `items` is [{ product_id, quantity, size }]. Returns { orderId, total }.
async function placeOrderTx(userId, items, info) {
  const conn = await db.promise().getConnection();
  try {
    await conn.beginTransaction();

    const ids = [...new Set(items.map((i) => i.product_id))].sort((a, b) => a - b);
    const [products] = await conn.query(
      'SELECT id, name, price, stock FROM products WHERE id IN (?) ORDER BY id FOR UPDATE', [ids]);
    const byId = new Map(products.map((p) => [p.id, p]));

    const wanted = new Map();
    for (const it of items) {
      if (!byId.has(it.product_id)) throw Object.assign(new Error('Product not found.'), { http: 404 });
      wanted.set(it.product_id, (wanted.get(it.product_id) || 0) + it.quantity);
    }
    for (const [pid, qty] of wanted) {
      const p = byId.get(pid);
      if (p.stock < qty) {
        throw Object.assign(new Error(`Only ${p.stock} left of ${p.name}.`), { http: 409 });
      }
    }

    const subtotal = items.reduce((sum, it) => sum + Number(byId.get(it.product_id).price) * it.quantity, 0);
    const total = computeTotal(subtotal); // mirrors the storefront shipping rule

    if (info.expectedTotal != null && Math.abs(info.expectedTotal - total) > 0.01) {
      throw Object.assign(new Error('Order total does not match current prices. Please refresh your cart.'), { http: 409 });
    }
    if (info.paidAmount != null && Math.abs(info.paidAmount - total) > 0.01) {
      throw Object.assign(new Error('Paid amount does not match the order total.'), { http: 409 });
    }

    for (const [pid, qty] of wanted) {
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, pid]);
    }

    const [orderRes] = await conn.query(
      `INSERT INTO orders (user_id, total_amount, status, payment_method, payment_status, shipping_address, eta, tracking_note, razorpay_order_id, razorpay_payment_id, razorpay_signature)
       VALUES (?, ?, 'placed', ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, total, info.payment_method, info.payment_status, info.shipping_address, info.eta, info.tracking_note,
        info.razorpay_order_id || null, info.razorpay_payment_id || null, info.razorpay_signature || null]);
    const orderId = orderRes.insertId;

    await conn.query('INSERT INTO order_items (order_id, product_id, quantity, size, price) VALUES ?', [
      items.map((it) => [orderId, it.product_id, it.quantity, it.size || null, byId.get(it.product_id).price]),
    ]);
    await conn.query('DELETE FROM cart WHERE user_id = ?', [userId]);

    await conn.commit();
    return { orderId, total };
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

const paymentAlreadyUsed = async (paymentId) => {
  const [rows] = await db.promise().query('SELECT id FROM orders WHERE razorpay_payment_id = ? LIMIT 1', [paymentId]);
  return rows.length > 0;
};

module.exports = {
  quoteItems,
  getCartItemsForQuote,
  recordOrphanPayment,
  placeOrderTx,
  paymentAlreadyUsed,
  createOrder,
  addOrderItems,
  getOrdersByUser,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
};