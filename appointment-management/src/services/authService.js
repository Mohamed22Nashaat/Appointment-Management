'use strict';

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');

const SALT_ROUNDS = 10;

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });

/**
 * Self-service registration. Only creates "patient" accounts —
 * doctor and admin accounts are provisioned deliberately
 * (see doctorService.createDoctor / the seed script) so a random
 * visitor can't grant themselves elevated privileges.
 */
async function register({ name, email, password }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw ApiError.conflict('A user with this email already exists');
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, password: hashed, role: 'patient' });

  return { user: user.toSafeJSON(), token: signToken(user) };
}

async function login({ email, password }) {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const matches = await bcrypt.compare(password, user.password);
  if (!matches) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  return { user: user.toSafeJSON(), token: signToken(user) };
}

module.exports = { register, login, signToken, SALT_ROUNDS };
