'use strict';

const router = require('express').Router();
const authController = require('../controllers/authController');
const authenticate = require('../middlewares/authenticate');
const validate = require('../middlewares/validate');
const { registerValidator, loginValidator } = require('../validators/authValidators');

// POST /api/auth/register - self-service patient signup
router.post('/register', registerValidator, validate, authController.register);

// POST /api/auth/login - any role
router.post('/login', loginValidator, validate, authController.login);

// GET /api/auth/me - current user profile
router.get('/me', authenticate, authController.me);

module.exports = router;
