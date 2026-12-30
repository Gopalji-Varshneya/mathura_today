const crypto = require('node:crypto');

function getMediaSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return null;
  return secret;
}

function signMediaAccess(scope, id, ttlSeconds = 43200) {
  const secret = getMediaSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${scope}:${id}:${exp}`)
    .digest('hex');
  return { exp: String(exp), sig };
}

function verifyMediaAccess(scope, id, exp, sig) {
  const secret = getMediaSecret();
  if (!secret || !exp || !sig) return false;
  const expNum = Number.parseInt(String(exp), 10);
  if (!Number.isInteger(expNum) || expNum <= Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${scope}:${id}:${expNum}`)
    .digest('hex');
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(String(sig), 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function buildSignedMediaUrl(mediaBaseUrl, path, scope, id, ttlSeconds = 43200) {
  if (!mediaBaseUrl) return '';
  const signed = signMediaAccess(scope, id, ttlSeconds);
  if (!signed) return '';
  const params = new URLSearchParams({ exp: signed.exp, sig: signed.sig });
  return `${mediaBaseUrl}${path}?${params.toString()}`;
}

module.exports = { signMediaAccess, verifyMediaAccess, buildSignedMediaUrl };
