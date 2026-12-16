const crypto = require('crypto');

const TOKEN_LIFETIME_SECONDS = 7 * 24 * 60 * 60;
const base64url = (value) => Buffer.from(value).toString('base64url');

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
  return secret;
}

function createToken(user) {
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64url(JSON.stringify({
    sub: String(user.id), username: user.username,
    iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + TOKEN_LIFETIME_SECONDS,
  }));
  const content = `${header}.${payload}`;
  const signature = crypto.createHmac('sha256', getSecret()).update(content).digest('base64url');
  return `${content}.${signature}`;
}

function verifyToken(token) {
  const [header, payload, signature, extra] = String(token).split('.');
  if (!header || !payload || !signature || extra) throw new Error('Invalid token');
  const content = `${header}.${payload}`;
  const expected = crypto.createHmac('sha256', getSecret()).update(content).digest();
  const actual = Buffer.from(signature, 'base64url');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error('Invalid signature');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  if (claims.exp <= Math.floor(Date.now() / 1000) || !claims.sub) throw new Error('Expired token');
  return claims;
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Войдите в аккаунт.' });
  try { req.auth = verifyToken(token); next(); }
  catch { res.status(401).json({ error: 'Сессия истекла. Войдите снова.' }); }
}

module.exports = { createToken, verifyToken, requireAuth, getSecret };
