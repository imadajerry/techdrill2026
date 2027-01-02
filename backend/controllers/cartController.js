const Cart = require('../models/cartModel');
const Product = require('../models/productModel');
const { ok, fail } = require('../utils/responseHelper');
const { toPosInt, cleanStr } = require('../utils/validate');

const MAX_QTY = 20;

// Transform cart rows from DB to frontend CartItem shape
function normalizeCartItem(row) {
  return {
    id: String(row.id),
    quantity: row.quantity,
    size: row.size || '',
    product: {
      id: String(row.product_id),
      name: row.name,
      category: row.category,
      price: Number(row.price),
      originalPrice: row.originalPrice ? Number(row.originalPrice) : undefined,
      image: row.image,
      description: row.description,
      stock: row.stock,
      badge: row.badge || undefined,
      targetGroup: row.targetGroup || undefined,
    },
  };
}

// ➕ Add to cart (price always comes from the catalogue, never the client)
const addItem = (req, res) => {
  const userId = req.user.sub;
  const productId = toPosInt(req.body.product_id);
  const quantity = req.body.quantity == null ? 1 : toPosInt(req.body.quantity);
  const size = cleanStr(req.body.size, 20) || null;

  if (!productId) return fail(res, 'A valid product_id is required.');
  if (!quantity || quantity > MAX_QTY) return fail(res, `Quantity must be between 1 and ${MAX_QTY}.`);

  Product.getProductById(productId, (err, rows) => {
    if (err) return fail(res, 'Database error.', 500);
    if (rows.length === 0) return fail(res, 'Product not found.', 404);
    if (rows[0].stock < 1) return fail(res, 'This product is out of stock.', 409);

    Cart.addToCart({ user_id: userId, product_id: productId, quantity, price: rows[0].price, size }, (err) => {
      if (err) return fail(res, 'Database error.', 500);
      return ok(res, null, 'Item added to cart.', 201);
    });
  });
};

// 📥 Get cart (uses auth token, no URL param needed)
const getCart = (req, res) => {
  const userId = req.user.sub;

  Cart.getCartByUser(userId, (err, results) => {
    if (err) return fail(res, 'Database error.', 500);
    return ok(res, results.map(normalizeCartItem));
  });
};

// ✏️ Update quantity
const updateItem = (req, res) => {
  const { id } = req.params;
  const quantity = toPosInt(req.body.quantity);

  if (!quantity || quantity > MAX_QTY) {
    return fail(res, `Quantity must be between 1 and ${MAX_QTY}.`);
  }

  Cart.updateCartItem(id, req.user.sub, quantity, (err, result) => {
    if (err) return fail(res, 'Database error.', 500);
    if (result && result.affectedRows === 0) return fail(res, 'Cart item not found.', 404);
    return ok(res, { id: String(id) }, 'Cart updated.');
  });
};

// ❌ Remove item
const removeItem = (req, res) => {
  const { id } = req.params;

  Cart.removeFromCart(id, req.user.sub, (err, result) => {
    if (err) return fail(res, 'Database error.', 500);
    if (result && result.affectedRows === 0) return fail(res, 'Cart item not found.', 404);
    return ok(res, { id: String(id) }, 'Item removed.');
  });
};

// 🗑️ Clear cart
const clearCart = (req, res) => {
  const userId = req.user.sub;

  Cart.clearCartByUser(userId, (err) => {
    if (err) return fail(res, 'Database error.', 500);
    return ok(res, null, 'Cart cleared.');
  });
};

module.exports = {
  addItem,
  getCart,
  updateItem,
  removeItem,
  clearCart,
};