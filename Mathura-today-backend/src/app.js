const cors = require('cors');
const express = require('express');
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
app.use(morgan('dev'));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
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
