'use strict';

const { body, param, query } = require('express-validator');

const bookAppointmentValidator = [
  body('availabilityId').isUUID().withMessage('a valid availabilityId is required'),
];

const appointmentIdParamValidator = [param('id').isUUID().withMessage('invalid appointment id')];

const listMyAppointmentsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1 }),
  query('status').optional().isIn(['booked', 'cancelled']),
];

module.exports = {
  bookAppointmentValidator,
  appointmentIdParamValidator,
  listMyAppointmentsValidator,
};
