'use strict';

const catchAsync = require('../utils/catchAsync');
const availabilityService = require('../services/availabilityService');
const { Doctor } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * A doctor may only manage their own slots; an admin may manage any.
 */
async function assertOwnsOrIsAdmin(req) {
  if (req.user.role === 'admin') return;

  const doctor = await Doctor.findByPk(req.params.doctorId);
  if (!doctor || doctor.userId !== req.user.id) {
    throw ApiError.forbidden('You can only manage your own availability');
  }
}

const createAvailability = catchAsync(async (req, res) => {
  await assertOwnsOrIsAdmin(req);
  const slot = await availabilityService.createAvailability(req.params.doctorId, req.body);
  res.status(201).json({ success: true, data: slot });
});

const listAvailability = catchAsync(async (req, res) => {
  const result = await availabilityService.listAvailability(req.params.doctorId, req.query);
  res.status(200).json({ success: true, ...result });
});

const deleteAvailability = catchAsync(async (req, res) => {
  await assertOwnsOrIsAdmin(req);
  await availabilityService.deleteAvailability(req.params.doctorId, req.params.id);
  res.status(204).send();
});

module.exports = { createAvailability, listAvailability, deleteAvailability };
