const express = require('express');
const notificationController = require('../controllers/notificationController');
const { authenticate } = require('../middleware/auth');
const validateUuid = require('../middleware/validateUuid');

const router = express.Router();
router.use(authenticate);
router.get('/', notificationController.list);
router.patch('/read-all', notificationController.markAllRead);
router.patch('/:id/read', validateUuid('id'), notificationController.markRead);

module.exports = router;
