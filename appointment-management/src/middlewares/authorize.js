'use strict';

const ApiError = require('../utils/ApiError');

/**
 * Restricts a route to the given user role(s).
 * Usage: router.post('/doctors', authenticate, authorize('admin'), handler)
 */
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized());
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      ApiError.forbidden(
        `Role "${req.user.role}" is not allowed to perform this action`,
      ),
    );
  }

  next();
};

module.exports = authorize;
