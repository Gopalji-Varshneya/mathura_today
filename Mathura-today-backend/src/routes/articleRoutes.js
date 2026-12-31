const express = require('express');
const articleController = require('../controllers/articleController');
const { authenticate, authorize } = require('../middleware/auth');
const validateUuid = require('../middleware/validateUuid');
const {
  articleActionSchema,
  articlePatchSchema,
  articleSchema,
  showcaseUpdateSchema,
  validate,
} = require('../validators/schemas');

const router = express.Router();

router.get('/', (req, res, next) => {
  if (!req.get('authorization')) return next();
  return authenticate(req, res, next);
}, articleController.list);

router.get('/archive', authenticate, authorize('super_admin'), articleController.list);

router.get('/:id/image', validateUuid('id'), articleController.getFeaturedImage);
router.get('/:id/video', validateUuid('id'), articleController.getVideo);
router.get('/:id', validateUuid('id'), (req, res, next) => {
  if (!req.get('authorization')) return next();
  return authenticate(req, res, next);
}, articleController.getById);

router.post('/:id/view', validateUuid('id'), articleController.trackView);

router.post('/', authenticate, authorize('reporter', 'editor', 'super_admin'), validate(articleSchema), articleController.create);
router.patch('/:id', authenticate, authorize('reporter', 'editor', 'super_admin'), validateUuid('id'), validate(articlePatchSchema), articleController.update);
router.delete('/:id', authenticate, authorize('super_admin'), validateUuid('id'), articleController.remove);
router.post('/:id/restore', authenticate, authorize('super_admin'), validateUuid('id'), articleController.restore);
router.post('/:id/actions', authenticate, authorize('editor', 'super_admin'), validateUuid('id'), validate(articleActionSchema), articleController.action);
router.patch('/:id/showcase', authenticate, authorize('super_admin'), validateUuid('id'), validate(showcaseUpdateSchema), articleController.updateShowcase);

module.exports = router;
