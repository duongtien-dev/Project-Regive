const express = require('express');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ROLES } = require('../constants/enums');
const ctrl = require('../controllers/communityController');

const router = express.Router();

function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return next();
  return authenticate(req, res, next);
}

router.get('/', optionalAuth, ctrl.listValidators, validate, ctrl.listPosts);
router.get('/:id', optionalAuth, ctrl.idParam, validate, ctrl.getPostById);

router.post('/', authenticate, ctrl.createValidators, validate, ctrl.createPost);
router.patch('/:id', authenticate, ctrl.idParam, ctrl.updateValidators, validate, ctrl.updatePost);
router.delete('/:id', authenticate, ctrl.idParam, validate, ctrl.deletePost);

router.post('/:id/like', authenticate, ctrl.idParam, validate, ctrl.toggleLikePost);
router.post('/:id/report', authenticate, ctrl.reportValidators, validate, ctrl.reportPost);

router.patch(
  '/:id/moderate',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.EMPLOYEE),
  ctrl.moderateValidators,
  validate,
  ctrl.moderatePost
);

module.exports = router;
