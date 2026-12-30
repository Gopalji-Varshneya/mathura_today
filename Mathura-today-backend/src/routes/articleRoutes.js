const express = require('express');
const articleController = require('../controllers/articleController');
const { authenticate, authorize } = require('../middleware/auth');
const validateUuid = require('../middleware/validateUuid');
const {
  articleActionSchema,
  articlePatchSchema,
  articleSchema,
  validate,
} = require('../validators/schemas');

const router = express.Router();

router.get('/', (req, res, next) => {
  if (!req.get('authorization')) return next();
  return authenticate(req, res, next);
}, articleController.list);

router.get('/:id', validateUuid('id'), (req, res, next) => {
  if (!req.get('authorization')) return next();
  return authenticate(req, res, next);
}, articleController.getById);

router.post('/', authenticate, authorize('reporter', 'editor', 'super_admin'), validate(articleSchema), articleController.create);
router.patch('/:id', authenticate, authorize('reporter', 'editor', 'super_admin'), validateUuid('id'), validate(articlePatchSchema), articleController.update);
router.post('/:id/actions', authenticate, authorize('editor', 'super_admin'), validateUuid('id'), validate(articleActionSchema), articleController.action);

module.exports = router;
