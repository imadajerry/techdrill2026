// Runs against a REAL MySQL/MariaDB test database (schema.sql + seed.sql loaded).
// Skipped unless TEST_DB_NAME is set. Never point this at a live database: it changes stock and orders.
//   TEST_DB_NAME=techdrill_test DB_HOST=127.0.0.1 DB_PORT=3307 DB_USER=t DB_PASSWORD=t npm test
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');

const enabled = !!process.env.TEST_DB_NAME;
process.env.JWT_SECRET = 'test-secret-test-secret';
process.env.RAZORPAY_KEY_SECRET = 'rzp_secret_for_tests';

let app, server, base, db;
const jwt = require('jsonwebtoken');
const token = (sub = '1', role = 'customer') => jwt.sign({ sub, role, email: 'c@t.dev', name: 'C' }, process.env.JWT_SECRET);
const call = async (method, url, body, tok = token()) => {
  const r = await fetch(base + url, { method, headers: { 'content-type': 'application/json', authorization: `Bearer ${tok}` }, body: body && JSON.stringify(body) });
  return { status: r.status, body: await r.json() };
};
const q = (sql, p) => db.promise().query(sql, p).then(([r]) => r);

test('real DB: orders, stock, cart ownership, paid-but-unfulfillable orders', { skip: !enabled }, async (t) => {
  process.env.DB_NAME = process.env.TEST_DB_NAME;
  // fake Razorpay SDK: order amount is whatever the test says it is
  let rzpAmount = 0;
  const rzPath = require.resolve('razorpay');
  require.cache[rzPath] = { id: rzPath, filename: rzPath, loaded: true, exports: class { constructor() { this.orders = { fetch: async () => ({ amount: rzpAmount }), create: async (o) => ({ id: 'order_x', currency: 'INR', amount: o.amount }) }; } } };
  app = require('../app'); db = require('../config/db');
  server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => { server.close(); db.end(); });

  await q('UPDATE products SET stock = 5, price = 1000 WHERE id = 1');
  await q('DELETE FROM cart');
  const item = (qty) => [{ product_id: 1, quantity: qty, size: '9' }];
  const addr = { shipping_address: '1 Test Street' };

  // COD: server price used, shipping added (1000*2 < 10000 -> +299), stock drops 5 -> 3
  let r = await call('POST', '/api/orders', { ...addr, payment_method: 'COD', total_amount: 1, items: item(2) });
  assert.equal(r.status, 409, 'lying client total is refused');
  r = await call('POST', '/api/orders', { ...addr, payment_method: 'COD', total_amount: 2299, items: item(2) });
  assert.equal(r.status, 201);
  assert.equal(r.body.data.total, 2299);
  assert.equal((await q('SELECT stock FROM products WHERE id = 1'))[0].stock, 3);

  // Oversell is refused and leaves stock untouched
  r = await call('POST', '/api/orders', { ...addr, payment_method: 'COD', items: item(4) });
  assert.equal(r.status, 409);
  assert.equal((await q('SELECT stock FROM products WHERE id = 1'))[0].stock, 3);

  // Concurrent orders for the last 3 units: exactly one wins
  const results = await Promise.all([1, 2, 3].map(() => call('POST', '/api/orders', { ...addr, payment_method: 'COD', items: item(2) })));
  assert.equal(results.filter((x) => x.status === 201).length, 1);
  assert.equal((await q('SELECT stock FROM products WHERE id = 1'))[0].stock, 1);

  // Cart ownership
  await q('UPDATE products SET stock = 10 WHERE id = 1');
  await call('POST', '/api/cart', { product_id: 1, quantity: 1, price: 1 });
  const cartRow = (await q('SELECT id, price FROM cart WHERE user_id = 1'))[0];
  assert.equal(Number(cartRow.price), 1000, 'client price ignored');
  assert.equal((await call('DELETE', `/api/cart/${cartRow.id}`, null, token('4'))).status, 404);
  assert.equal((await q('SELECT id FROM cart WHERE id = ?', [cartRow.id])).length, 1);

  // Razorpay order creation checks the bag BEFORE the payment window opens
  r = await call('POST', '/api/orders/razorpay-order', { amount: 1 });
  assert.equal(r.status, 409, 'wrong amount');
  r = await call('POST', '/api/orders/razorpay-order', { amount: 1299 });
  assert.equal(r.status, 200);
  await q('UPDATE products SET stock = 0 WHERE id = 1');
  r = await call('POST', '/api/orders/razorpay-order', { amount: 1299 });
  assert.equal(r.status, 409, 'out of stock before payment');

  // Stock vanishes AFTER payment: payment is recorded for refund, no stock change
  const sign = (o, p) => crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${o}|${p}`).digest('hex');
  rzpAmount = 129900;
  r = await call('POST', '/api/orders', { ...addr, payment_method: 'Razorpay', items: item(1), razorpay_order_id: 'order_x', razorpay_payment_id: 'pay_1', razorpay_signature: sign('order_x', 'pay_1') });
  assert.equal(r.status, 409);
  assert.match(r.body.message, /refunded/);
  const orphan = (await q("SELECT status, payment_status, total_amount FROM orders WHERE razorpay_payment_id = 'pay_1'"))[0];
  assert.equal(orphan.status, 'rejected');
  assert.equal(orphan.payment_status, 'paid');

  // Happy Razorpay path, and the same payment can't be reused
  await q('UPDATE products SET stock = 10 WHERE id = 1');
  r = await call('POST', '/api/orders', { ...addr, payment_method: 'Razorpay', items: item(1), razorpay_order_id: 'order_y', razorpay_payment_id: 'pay_2', razorpay_signature: sign('order_y', 'pay_2') });
  assert.equal(r.status, 201);
  r = await call('POST', '/api/orders', { ...addr, payment_method: 'Razorpay', items: item(1), razorpay_order_id: 'order_y', razorpay_payment_id: 'pay_2', razorpay_signature: sign('order_y', 'pay_2') });
  assert.equal(r.status, 409);
  // Bad signature
  r = await call('POST', '/api/orders', { ...addr, payment_method: 'Razorpay', items: item(1), razorpay_order_id: 'o', razorpay_payment_id: 'p', razorpay_signature: 'nope' });
  assert.equal(r.status, 400);
});
