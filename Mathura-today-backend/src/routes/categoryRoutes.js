const express = require('express');
const categoryController = require('../controllers/categoryController');
const { authenticate, authorize } = require('../middleware/auth');
const { categorySchema, validate } = require('../validators/schemas');

const router = express.Router();
router.get('/', categoryController.list);
router.post('/', authenticate, authorize('super_admin'), validate(categorySchema), categoryController.create);

module.exports = router;
