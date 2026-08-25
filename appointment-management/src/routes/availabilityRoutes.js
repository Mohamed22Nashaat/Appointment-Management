'use strict';

const router = require('express').Router({ mergeParams: true });
const availabilityController = require('../controllers/availabilityController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const {
  createAvailabilityValidator,
  listAvailabilityValidator,
  availabilityIdParamValidator,
} = require('../validators/availabilityValidators');

// GET /api/doctors/:doctorId/availability - public: patients browse open slots
router.get('/', listAvailabilityValidator, validate, availabilityController.listAvailability);

// POST /api/doctors/:doctorId/availability - doctor (own profile) or admin
router.post(
  '/',
  authenticate,
  authorize('doctor', 'admin'),
  createAvailabilityValidator,
  validate,
  availabilityController.createAvailability,
);

// DELETE /api/doctors/:doctorId/availability/:id - doctor (own) or admin
router.delete(
  '/:id',
  authenticate,
  authorize('doctor', 'admin'),
  availabilityIdParamValidator,
  validate,
  availabilityController.deleteAvailability,
);

module.exports = router;
