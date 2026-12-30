const cors = require('cors');
const express = require('express');
const zlib = require('node:zlib');
const { rateLimit } = require('express-rate-limit');
const helmet = require('helmet');
const morgan = require('morgan');
const apiRoutes = require('./routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { query } = require('./config/database');

const app = express();

// Trust one reverse-proxy hop (e.g. Coolify / Vercel) so req.ip reflects the client IP for rate limiting without allowing arbitrary IP spoofing.
app.set('trust proxy', 1);

app.use(helmet());
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : true;
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '12mb' }));
app.use((req, res, next) => {
  const acceptsGzip = /\bgzip\b/i.test(req.get('accept-encoding') || '');
  if (!acceptsGzip) return next();
  const originalJson = res.json.bind(res);
  res.json = (payload) => {
    const raw = JSON.stringify(payload);
    if (!raw || raw.length < 1024) {
      return originalJson(payload);
    }
    return zlib.gzip(Buffer.from(raw, 'utf8'), (err, compressed) => {
      if (err) return originalJson(payload);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(compressed.length));
      return res.end(compressed);
    });
  };
  return next();
});
app.use(morgan('dev'));
// Public media, before the rate limiter; the header lets the website's domain display it
app.use('/uploads', express.static(require('./routes/uploadRoutes').UPLOAD_DIR, {
  maxAge: '7d',
  setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin'),
}));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600, // newsroom use; add a stricter limiter on login/OTP
}));

app.get('/', (_req, res) => {
  res.json({
    name: 'Mathura Today API',
    status: 'running',
    health: '/health',
    api: '/api',
  });
});

app.get('/health', async (_req, res, next) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.use('/api', apiRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
