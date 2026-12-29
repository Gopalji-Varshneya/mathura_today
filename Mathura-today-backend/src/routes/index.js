const express = require('express');
const { query } = require('../config/database');

const router = express.Router();

router.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'API is running',
    health: '/api/health',
  });
});

router.get('/health', async (_req, res, next) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});
router.use('/uploads', require('./uploadRoutes').router);
router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/articles', require('./articleRoutes'));
router.use('/categories', require('./categoryRoutes'));
router.use('/notifications', require('./notificationRoutes'));

module.exports = router;
