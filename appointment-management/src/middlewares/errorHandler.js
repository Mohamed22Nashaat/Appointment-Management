'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Single place where every error in the app ends up (TASK-006, TASK-017).
 * Converts known ApiErrors and Sequelize errors into a consistent JSON
 * shape; anything unexpected becomes a generic 500 so internals never leak.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ApiError)) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeUniqueConstraintError') {
      const details = error.errors?.map((e) => ({ field: e.path, message: e.message }));
      error = ApiError.badRequest('Validation failed', details);
    } else if (error.name === 'SequelizeForeignKeyConstraintError') {
      error = ApiError.badRequest('Invalid reference to a related resource');
    } else {
      error = new ApiError(500, 'Internal server error');
    }
  }

  const response = {
    success: false,
    message: error.message,
  };

  if (error.details) {
    response.errors = error.details;
  }

  if (process.env.NODE_ENV === 'development' && !(err instanceof ApiError)) {
    response.stack = err.stack;
  }

  res.status(error.statusCode || 500).json(response);
};

module.exports = errorHandler;
