'use strict';

const { body, param, query } = require('express-validator');

const createDoctorValidator = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('email').isEmail().withMessage('a valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('password must be at least 6 characters long'),
  body('specialization').trim().notEmpty().withMessage('specialization is required'),
  body('bio').optional().isString(),
];

const updateDoctorValidator = [
  param('id').isUUID().withMessage('invalid doctor id'),
  body('name').optional().trim().notEmpty(),
  body('specialization').optional().trim().notEmpty(),
  body('bio').optional().isString(),
  body('isActive').optional().isBoolean(),
];

const doctorIdParamValidator = [param('id').isUUID().withMessage('invalid doctor id')];

const listDoctorsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1 }),
  query('search').optional().isString().trim(),
];

module.exports = {
  createDoctorValidator,
  updateDoctorValidator,
  doctorIdParamValidator,
  listDoctorsValidator,
};
