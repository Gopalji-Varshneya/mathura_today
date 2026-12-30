function getMediaBaseUrl(req) {
  if (process.env.PUBLIC_API_URL) {
    return process.env.PUBLIC_API_URL.replace(/\/+$/, '');
  }
  const host = req.get('host');
  return host ? `${req.protocol}://${host}` : '';
}

module.exports = { getMediaBaseUrl };
