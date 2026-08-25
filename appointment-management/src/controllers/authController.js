'use strict';

const catchAsync = require('../utils/catchAsync');
const authService = require('../services/authService');

const register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json({ success: true, data: result });
});

const login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json({ success: true, data: result });
});

const me = catchAsync(async (req, res) => {
  res.status(200).json({ success: true, data: req.user.toSafeJSON() });
});

module.exports = { register, login, me };
