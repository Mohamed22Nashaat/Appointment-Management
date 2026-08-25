'use strict';

const { body } = require('express-validator');

const registerValidator = [
  body('name').trim().notEmpty().withMessage('name is required'),
  body('email').isEmail().withMessage('a valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('password must be at least 6 characters long'),
];

const loginValidator = [
  body('email').isEmail().withMessage('a valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('password is required'),
];

module.exports = { registerValidator, loginValidator };
