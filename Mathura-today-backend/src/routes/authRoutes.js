const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { loginSchema, registrationSchema, emailOtpSchema, validate } = require('../validators/schemas');

const router = express.Router();

router.post('/login', validate(loginSchema), authController.login);
router.post('/register/email-otp', validate(emailOtpSchema), authController.sendRegistrationOtp);
router.post('/register/reporter', validate(registrationSchema), authController.register('reporter'));
router.post('/register/editor', validate(registrationSchema), authController.register('editor'));
router.get('/me', authenticate, authController.me);
router.post('/logout', authenticate, (_req, res) => res.status(204).end());

module.exports = router;
