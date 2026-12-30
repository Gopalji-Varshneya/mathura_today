const express = require('express');
const userController = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const validateUuid = require('../middleware/validateUuid');
const { userStatusSchema, validate } = require('../validators/schemas');

const router = express.Router();
router.get('/:id/avatar', validateUuid('id'), userController.getAvatar);

router.use(authenticate, authorize('super_admin'));
router.get('/', userController.list);
router.patch('/:id/status', validateUuid('id'), validate(userStatusSchema), userController.updateStatus);

module.exports = router;
