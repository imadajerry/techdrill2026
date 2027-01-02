const Order = require('../models/orderModel');
const Cart = require('../models/cartModel');
const { ok, fail } = require('../utils/responseHelper');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const { toPosInt, isMoney, cleanStr } = require('../utils/validate');

// Created lazily so the server (and tests) can start without Razorpay keys.
let razorpayClient;
const getRazorpay = () => {
  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayClient;
};

const PAYMENT_METHODS = ['COD', 'Razorpay'];
const MAX_ITEMS = 50;
const MAX_QTY = 20;

// Transform flat joined rows into nested CustomerOrder shape
function groupOrderRows(rows) {
  const ordersMap = new Map();

  for (const row of rows) {
    const orderId = String(row.id);

    if (!ordersMap.has(orderId)) {
      ordersMap.set(orderId, {
        id: orderId,
        total: Number(row.total_amount),
        status: row.status,
        paymentMethod: row.payment_method,
        shippingAddress: row.shipping_address || '',
        eta: row.eta ? new Date(row.eta).toISOString() : '',
        trackingNote: row.tracking_note || '',
        placedAt: new Date(row.created_at).toISOString(),
        items: [],
      });
    }

    const order = ordersMap.get(orderId);
    order.items.push({
      id: String(row.item_id),
      quantity: row.item_quantity,
      size: row.item_size || '',
      product: {
        id: String(row.product_id),
        name: row.product_name,
        category: row.product_category,
        price: Number(row.product_price),
        originalPrice: row.product_originalPrice ? Number(row.product_originalPrice) : undefined,
        image: row.product_image,
        description: row.product_description,
        stock: row.product_stock,
        badge: row.product_badge || undefined,
        targetGroup: row.product_targetGroup || undefined,
      },
    });
  }

  return Array.from(ordersMap.values());
}

// Transform admin order rows
function normalizeAdminOrder(row) {
  return {
    id: String(row.id),
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    itemCount: row.item_count,
    total: Number(row.total_amount),
    status: row.status,
    paymentStatus: row.payment_status,
    placedAt: new Date(row.created_at).toISOString(),
  };
}

function getTrackingNote(status) {
  const notes = {
    accepted: 'The operations team accepted the order and moved it into the live queue.',
    processed: 'Warehouse QC is complete and the shipment is moving toward dispatch.',
    dispatched: 'The parcel left the hub and is now in the courier network.',
    delivered: 'The order reached the customer and delivery has been confirmed.',
    rejected: 'The order was rejected by the operations team.',
  };
  return notes[status] || '';
}

function createEtaDate() {
  const eta = new Date();
  eta.setDate(eta.getDate() + 4);
  return eta;
}

function parseItems(rawItems) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) return { error: 'Order must contain at least one item.' };
  if (rawItems.length > MAX_ITEMS) return { error: 'Too many items in one order.' };
  const items = [];
  for (const raw of rawItems) {
    const product_id = toPosInt(raw && raw.product_id);
    const quantity = toPosInt(raw && raw.quantity);
    if (!product_id || !quantity || quantity > MAX_QTY) {
      return { error: `Each item needs a valid product_id and a quantity between 1 and ${MAX_QTY}.` };
    }
    items.push({ product_id, quantity, size: cleanStr(raw.size, 20) });
  }
  return { items };
}

// ➕ Place Order
// Prices, totals and stock are decided on the server; client-sent totals are only
// used as a consistency check, never trusted.
const placeOrder = async (req, res) => {
  const userId = req.user.sub;
  const body = req.body || {};
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
  const paymentMethod = body.payment_method || 'COD';

  const parsed = parseItems(body.items);
  if (parsed.error) return fail(res, parsed.error);
  const items = parsed.items;

  const address = cleanStr(body.shipping_address, 500);
  if (!address) return fail(res, 'Shipping address is required.');
  if (!PAYMENT_METHODS.includes(paymentMethod)) return fail(res, 'Unsupported payment method.');

  let paidAmount = null;
  if (paymentMethod === 'Razorpay') {
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return fail(res, 'Missing Razorpay payment details.');
    }
    if (!process.env.RAZORPAY_KEY_SECRET) return fail(res, 'Online payments are not configured.', 503);

    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    const given = Buffer.from(String(razorpay_signature));
    const expected = Buffer.from(expectedSign);
    if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
      return fail(res, 'Invalid payment signature.');
    }

    try {
      if (await Order.paymentAlreadyUsed(razorpay_payment_id)) {
        return fail(res, 'This payment has already been used for an order.', 409);
      }
      const rzpOrder = await getRazorpay().orders.fetch(razorpay_order_id);
      paidAmount = Number(rzpOrder.amount) / 100;
    } catch (err) {
      console.error('Razorpay verify error:', err);
      return fail(res, 'Could not verify the payment.', 502);
    }
  }

  const clientTotal = body.total_amount != null && isMoney(body.total_amount) ? Number(body.total_amount) : null;

  try {
    const { orderId } = await Order.placeOrderTx(userId, items, {
      expectedTotal: clientTotal,
      paidAmount,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'Razorpay' ? 'paid' : 'pending',
      shipping_address: address,
      eta: createEtaDate(),
      tracking_note: 'Order confirmed and waiting for ops acceptance. Tracking will update from the admin queue.',
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    Order.getOrderById(orderId, (err, rows) => {
      if (err || rows.length === 0) {
        return ok(res, { id: String(orderId) }, 'Order placed successfully.', 201);
      }
      return ok(res, groupOrderRows(rows)[0], 'Order placed successfully.', 201);
    });
  } catch (err) {
    if (err.http) {
      // The shopper already paid but the order can't be fulfilled: keep a record so it can be refunded.
      if (paymentMethod === 'Razorpay' && paidAmount != null) {
        try {
          await Order.recordOrphanPayment(userId, {
            shipping_address: address, razorpay_order_id, razorpay_payment_id, razorpay_signature,
          }, paidAmount);
          return fail(res, `${err.message} Your payment was received and will be refunded.`, err.http);
        } catch (recErr) {
          console.error('CRITICAL: paid order could not be recorded', razorpay_payment_id, recErr);
        }
      }
      return fail(res, err.message, err.http);
    }
    console.error('placeOrder error:', err);
    return fail(res, 'Database error.', 500);
  }
};

// 📥 Get user orders
const getUserOrders = (req, res) => {
  const userId = req.user.sub;

  Order.getOrdersByUser(userId, (err, results) => {
    if (err) return fail(res, 'Database error.', 500);
    return ok(res, groupOrderRows(results));
  });
};

// 📥 Get all orders (Admin)
const getAllOrders = (req, res) => {
  Order.getAllOrders((err, results) => {
    if (err) return fail(res, 'Database error.', 500);
    return ok(res, results.map(normalizeAdminOrder));
  });
};

// ✏️ Update status (Admin)
const updateStatus = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!toPosInt(id)) return fail(res, 'Invalid order id.');

  const validStatus = ['placed', 'accepted', 'rejected', 'processed', 'dispatched', 'delivered'];

  if (!validStatus.includes(status)) {
    return fail(res, 'Invalid status.');
  }

  const trackingNote = getTrackingNote(status);

  Order.updateOrderStatus(id, status, trackingNote, (err, result) => {
    if (err) return fail(res, 'Database error.', 500);
    if (result && result.affectedRows === 0) return fail(res, 'Order not found.', 404);
    return ok(res, { id: String(id), status, trackingNote }, 'Order status updated.');
  });
};

// 🔧 Create Razorpay Order Context
const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!isMoney(amount) || Number(amount) <= 0) {
      return fail(res, 'A valid amount is required.');
    }

    // Check prices, stock and total BEFORE the payment window opens, so the
    // shopper is never charged for a bag that can't be fulfilled. Items come
    // from the request if sent, otherwise from the saved server-side bag.
    let rawItems = req.body.items;
    if (!Array.isArray(rawItems)) rawItems = await Order.getCartItemsForQuote(req.user.sub);
    const parsed = parseItems(rawItems);
    if (parsed.error) return fail(res, parsed.error);
    try {
      const { total } = await Order.quoteItems(parsed.items);
      if (Math.abs(total - Number(amount)) > 0.01) {
        return fail(res, 'Prices have changed since you opened your bag. Please refresh and try again.', 409);
      }
    } catch (qErr) {
      if (qErr.http) return fail(res, qErr.message, qErr.http);
      throw qErr;
    }

    const options = {
      amount: Math.round(Number(amount) * 100), // convert to paise
      currency: "INR",
      receipt: "rcpt_" + Date.now(),
    };
    
    const order = await getRazorpay().orders.create(options);
    return ok(res, order, 'Razorpay order created successfully.');
  } catch (err) {
    console.error('Razorpay Error:', err);
    return fail(res, 'Order failed', 500);
  }
};

module.exports = {
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateStatus,
  createRazorpayOrder,
};