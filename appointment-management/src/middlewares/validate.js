'use strict';

const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Runs after an array of express-validator checks and turns any
 * validation failures into a single, consistent 400 ApiError
 * (TASK-003 / TASK-009 / TASK-010: validation tasks funnel through here).
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return next(ApiError.badRequest('Validation failed', details));
  }
  next();
};

module.exports = validate;
