'use strict';

/**
 * Wraps an async Express handler so any rejected promise (thrown error)
 * is forwarded to next(), where the central error-handling middleware
 * (TASK-006 / TASK-017: consistent error handling) takes over.
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
