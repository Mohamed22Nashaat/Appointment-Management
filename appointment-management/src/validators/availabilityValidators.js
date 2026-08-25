'use strict';

const { body, param, query } = require('express-validator');

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;

const doctorIdParamValidator = [param('doctorId').isUUID().withMessage('invalid doctor id')];

const createAvailabilityValidator = [
  param('doctorId').isUUID().withMessage('invalid doctor id'),
  body('date').isISO8601().withMessage('date must be a valid date (YYYY-MM-DD)'),
  body('startTime').matches(TIME_REGEX).withMessage('startTime must be in HH:mm format'),
  body('endTime').matches(TIME_REGEX).withMessage('endTime must be in HH:mm format'),
];

const listAvailabilityValidator = [
  param('doctorId').isUUID().withMessage('invalid doctor id'),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1 }),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
  query('includeBooked').optional().isBoolean(),
];

const availabilityIdParamValidator = [
  param('doctorId').isUUID().withMessage('invalid doctor id'),
  param('id').isUUID().withMessage('invalid availability id'),
];

module.exports = {
  doctorIdParamValidator,
  createAvailabilityValidator,
  listAvailabilityValidator,
  availabilityIdParamValidator,
};
