// Single source for the JWT secret. A hard-coded fallback secret would let
// anyone forge tokens, so it is only tolerated outside production.
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set (16+ characters) in production.');
  }
  if (!getJwtSecret.warned) {
    getJwtSecret.warned = true;
    console.warn('[SECURITY] JWT_SECRET is missing or short; using an insecure development secret.');
  }
  return secret || 'dev-only-insecure-secret';
}

module.exports = { getJwtSecret };
