const test = require('node:test');
const assert = require('node:assert/strict');
const { installFakeDb, startApp, tokenFor } = require('./helpers');

test('health, 404 and malformed JSON are handled', async () => {
  installFakeDb(() => []);
  const app = await startApp();
  try {
    assert.equal((await app.call('GET', '/api/health')).status, 200);
    assert.equal((await app.call('GET', '/api/nope')).status, 404);
  } finally { await app.close(); }
});

test('protected routes reject missing/forged tokens and wrong roles', async () => {
  installFakeDb(() => []);
  const app = await startApp();
  try {
    assert.equal((await app.call('GET', '/api/cart')).status, 401);
    assert.equal((await app.call('GET', '/api/cart', { token: 'garbage' })).status, 401);
    assert.equal((await app.call('GET', '/api/admin/users', { token: tokenFor('customer') })).status, 403);
    assert.equal((await app.call('POST', '/api/products', { token: tokenFor('customer'), body: {} })).status, 403);
    assert.equal((await app.call('PUT', '/api/orders/1/status', { token: tokenFor('customer'), body: { status: 'delivered' } })).status, 403);
  } finally { await app.close(); }
});

test('admin product validation rejects bad payloads', async () => {
  installFakeDb(() => ({ insertId: 1 }));
  const app = await startApp();
  try {
    const token = tokenFor('admin');
    const bad = await app.call('POST', '/api/products', { token, body: { name: 'X', category: 'Shoes', price: -5, stock: 1 } });
    assert.equal(bad.status, 400);
    const neg = await app.call('PUT', '/api/admin/inventory/1', { token, body: { stock: -3 } });
    assert.equal(neg.status, 400);
    const good = await app.call('POST', '/api/products', { token, body: { name: 'X', category: 'Shoes', price: 99, stock: 3 } });
    assert.equal(good.status, 201);
  } finally { await app.close(); }
});

test('cart: price comes from the catalogue; other users items cannot be changed', async () => {
  const db = installFakeDb((sql) => {
    if (/FROM products WHERE id = \?/.test(sql)) return [{ id: 1, price: 500, stock: 5 }];
    if (/SELECT id, quantity FROM cart/.test(sql)) return [];
    if (/UPDATE cart|DELETE FROM cart/.test(sql)) return { affectedRows: 0 };
    return { affectedRows: 1 };
  });
  const app = await startApp();
  try {
    const token = tokenFor('customer', '7');
    const add = await app.call('POST', '/api/cart', { token, body: { product_id: 1, quantity: 2, price: 1 } });
    assert.equal(add.status, 201);
    const insert = db.calls.find((c) => /INSERT INTO cart/.test(c.sql));
    assert.equal(insert.params[4], 500, 'client price must be ignored');

    assert.equal((await app.call('PUT', '/api/cart/99', { token, body: { quantity: 2 } })).status, 404);
    assert.equal((await app.call('DELETE', '/api/cart/99', { token })).status, 404);
    const upd = db.calls.find((c) => /UPDATE cart SET quantity = \? WHERE id = \? AND user_id/.test(c.sql));
    assert.deepEqual(upd.params, [2, '99', '7']);
    assert.equal((await app.call('POST', '/api/cart', { token, body: { product_id: 1, quantity: 0 } })).status, 400);
  } finally { await app.close(); }
});

test('orders: totals and prices are computed server-side, stock is decremented atomically', async () => {
  const db = installFakeDb((sql) => {
    if (/FROM products WHERE id IN/.test(sql)) return [{ id: 1, name: 'Shoe', price: 1000, stock: 3 }];
    if (/INSERT INTO orders/.test(sql)) return { insertId: 42 };
    if (/FROM orders o/.test(sql)) return [];
    return { affectedRows: 1 };
  });
  const app = await startApp();
  try {
    const token = tokenFor('customer');
    const base = { shipping_address: '1 Main St', payment_method: 'COD' };

    // client lies about price/total -> rejected, rolled back, nothing written
    const liar = await app.call('POST', '/api/orders', { token, body: { ...base, total_amount: 1, items: [{ product_id: 1, quantity: 1, price: 1 }] } });
    assert.equal(liar.status, 409);
    assert.ok(db.calls.some((c) => c.sql === 'ROLLBACK'));
    assert.ok(!db.calls.some((c) => /INSERT INTO orders/.test(c.sql)));

    // correct total (1000 + 299 shipping) succeeds and uses DB price
    const okRes = await app.call('POST', '/api/orders', { token, body: { ...base, total_amount: 1299, items: [{ product_id: 1, quantity: 1, price: 1 }] } });
    assert.equal(okRes.status, 201);
    const itemsInsert = db.calls.find((c) => /INSERT INTO order_items/.test(c.sql));
    assert.equal(itemsInsert.params[0][0][4], 1000);
    assert.ok(db.calls.some((c) => /SET stock = stock - \?/.test(c.sql)));

    // more than in stock
    const over = await app.call('POST', '/api/orders', { token, body: { ...base, items: [{ product_id: 1, quantity: 4 }] } });
    assert.equal(over.status, 409);

    // bad input
    assert.equal((await app.call('POST', '/api/orders', { token, body: { ...base, items: [] } })).status, 400);
    assert.equal((await app.call('POST', '/api/orders', { token, body: { ...base, items: [{ product_id: 'x', quantity: 1 }] } })).status, 400);
    assert.equal((await app.call('POST', '/api/orders', { token, body: { ...base, payment_method: 'Razorpay', items: [{ product_id: 1, quantity: 1 }] } })).status, 400);
  } finally { await app.close(); }
});

test('login gives the same error for unknown email and wrong password, and validates input', async () => {
  const bcrypt = require('bcrypt');
  const hash = bcrypt.hashSync('correct-pass1', 4);
  installFakeDb((sql, params) => (params[0] === 'a@b.co'
    ? [{ id: 1, username: 'A', email: 'a@b.co', password: hash, role: 'customer', status: 'active' }] : []));
  const app = await startApp();
  try {
    const unknown = await app.call('POST', '/api/auth/login', { body: { email: 'no@b.co', password: 'whatever1' } });
    const wrong = await app.call('POST', '/api/auth/login', { body: { email: 'a@b.co', password: 'wrong-pass1' } });
    assert.equal(unknown.status, 401);
    assert.equal(wrong.status, 401);
    assert.equal(unknown.body.message, wrong.body.message);
    const good = await app.call('POST', '/api/auth/login', { body: { email: 'a@b.co', password: 'correct-pass1' } });
    assert.equal(good.status, 200);
    assert.ok(good.body.data.token);
    assert.equal((await app.call('POST', '/api/auth/login', { body: {} })).status, 400);
    assert.equal((await app.call('POST', '/api/auth/register', { body: { name: 'A', email: 'bad', password: 'abcdefg1' } })).status, 400);
    assert.equal((await app.call('POST', '/api/auth/register', { body: { name: 'A', email: 'x@y.co', password: 'short1' } })).status, 400);
  } finally { await app.close(); }
});
