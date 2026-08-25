'use strict';

const router = require('express').Router();
const appointmentController = require('../controllers/appointmentController');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const {
  bookAppointmentValidator,
  appointmentIdParamValidator,
  listMyAppointmentsValidator,
} = require('../validators/appointmentValidators');

router.use(authenticate);

// US-003: patient books an available slot
router.post(
  '/',
  authorize('patient'),
  bookAppointmentValidator,
  validate,
  appointmentController.bookAppointment,
);

// Patient's own appointment history
router.get(
  '/me',
  authorize('patient'),
  listMyAppointmentsValidator,
  validate,
  appointmentController.listMyAppointments,
);

// US-004: patient cancels their own appointment
router.delete(
  '/:id',
  authorize('patient'),
  appointmentIdParamValidator,
  validate,
  appointmentController.cancelAppointment,
);

module.exports = router;
