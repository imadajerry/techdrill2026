// Test helpers: replace the MySQL pool with an in-memory fake, start the app on a random port.
const path = require('path');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret-test-secret';
process.env.NODE_ENV = 'test';

const dbPath = require.resolve(path.join(__dirname, '../config/db'));

// handlers: array of [regex, (sql, params) => rows | result | Error]
function installFakeDb(handler) {
  const calls = [];
  const run = (sql, params) => {
    calls.push({ sql, params });
    return handler(sql, params);
  };
  const fake = {
    calls,
    query(sql, params, cb) {
      if (typeof params === 'function') { cb = params; params = []; }
      try {
        const r = run(sql, params);
        if (r instanceof Error) return cb(r);
        cb(null, r);
      } catch (e) { cb(e); }
    },
    promise() {
      return {
        query: async (sql, params) => { const r = run(sql, params); if (r instanceof Error) throw r; return [r]; },
        getConnection: async () => ({
          beginTransaction: async () => calls.push({ sql: 'BEGIN' }),
          commit: async () => calls.push({ sql: 'COMMIT' }),
          rollback: async () => calls.push({ sql: 'ROLLBACK' }),
          release: () => {},
          query: async (sql, params) => { const r = run(sql, params); if (r instanceof Error) throw r; return [r]; },
        }),
      };
    },
  };
  require.cache[dbPath] = { id: dbPath, filename: dbPath, loaded: true, exports: fake };
  return fake;
}

async function startApp() {
  // fresh app each time so controllers pick up the current fake db
  for (const k of Object.keys(require.cache)) {
    if (k.includes(`${path.sep}backend${path.sep}`) && !k.includes('node_modules') && !k.endsWith('config/db.js') && !k.includes('tests')) delete require.cache[k];
  }
  const app = require('../app');
  const server = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, { body, token } = {}) => {
    const res = await fetch(base + url, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json = null;
    try { json = await res.json(); } catch { /* empty */ }
    return { status: res.status, body: json };
  };
  return { call, close: () => new Promise((r) => server.close(r)) };
}

const tokenFor = (role = 'customer', sub = '7') =>
  jwt.sign({ sub, email: 'a@b.co', name: 'A', role }, process.env.JWT_SECRET, { expiresIn: '1h' });

module.exports = { installFakeDb, startApp, tokenFor };
