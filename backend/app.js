const express = require('express');
const cors = require('cors');
const { fail } = require('./utils/responseHelper');

const app = express();
app.disable('x-powered-by');

const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:4173')
  .split(',').map((s) => s.trim()).filter(Boolean);

// Basic security headers
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  });
  next();
});

app.use(express.json({ limit: '100kb' }));
app.use(cors({ origin: allowedOrigins, credentials: true }));

app.get('/api/health', (req, res) => res.json({ success: true, data: { status: 'ok' }, message: 'OK' }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api', require('./routes/productRoutes'));
app.use('/api', require('./routes/cartRoutes'));
app.use('/api', require('./routes/orderRoutes'));
app.use('/api', require('./routes/adminRoutes'));
app.use('/api', require('./routes/favouriteRoutes'));
app.use('/api', require('./routes/chatRoutes'));
app.use('/api', require('./routes/smartRecommendation'));

app.use((req, res) => fail(res, 'Route not found.', 404));

// Central error handler (malformed JSON, unexpected throws) - never leak internals.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 'Invalid JSON body.', 400);
  if (err.type === 'entity.too.large') return fail(res, 'Request body too large.', 413);
  console.error('Unhandled error:', err);
  return fail(res, 'Internal server error.', 500);
});

module.exports = app;
