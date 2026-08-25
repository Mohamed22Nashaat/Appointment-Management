'use strict';

const router = require('express').Router();
const doctorController = require('../controllers/doctorController');
const availabilityRoutes = require('./availabilityRoutes');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const {
  createDoctorValidator,
  updateDoctorValidator,
  doctorIdParamValidator,
  listDoctorsValidator,
} = require('../validators/doctorValidators');

// US-001: admin manages doctors
router.post(
  '/',
  authenticate,
  authorize('admin'),
  createDoctorValidator,
  validate,
  doctorController.createDoctor,
);

// Public listing/search so patients can browse doctors before booking
router.get('/', listDoctorsValidator, validate, doctorController.listDoctors);
router.get('/:id', doctorIdParamValidator, validate, doctorController.getDoctor);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  updateDoctorValidator,
  validate,
  doctorController.updateDoctor,
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  doctorIdParamValidator,
  validate,
  doctorController.deleteDoctor,
);

// US-002: nested availability management, e.g. POST /doctors/:doctorId/availability
router.use('/:doctorId/availability', availabilityRoutes);

module.exports = router;
