'use strict';

const { Op } = require('sequelize');
const { Availability, Doctor } = require('../models');
const ApiError = require('../utils/ApiError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

function toMinutes(hhmmss) {
  const [h, m] = hhmmss.split(':').map(Number);
  return h * 60 + m;
}

function isPastDate(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(`${dateStr}T00:00:00`);
  return date < today;
}

/**
 * TASK-009/010: reject invalid dates (past dates, end <= start) and
 * reject slots that overlap an existing slot for the same doctor/day.
 */
async function assertValidNewSlot({ doctorId, date, startTime, endTime }, transaction) {
  if (isPastDate(date)) {
    throw ApiError.badRequest('Availability date cannot be in the past');
  }

  if (toMinutes(startTime) >= toMinutes(endTime)) {
    throw ApiError.badRequest('startTime must be earlier than endTime');
  }

  const sameDaySlots = await Availability.findAll({
    where: { doctorId, date },
    transaction,
  });

  const newStart = toMinutes(startTime);
  const newEnd = toMinutes(endTime);

  const overlaps = sameDaySlots.some((slot) => {
    const existingStart = toMinutes(slot.startTime);
    const existingEnd = toMinutes(slot.endTime);
    return newStart < existingEnd && existingStart < newEnd;
  });

  if (overlaps) {
    throw ApiError.conflict('This slot overlaps with an existing availability slot');
  }
}

/**
 * TASK-007/008: doctor (or admin on their behalf) creates a slot.
 */
async function createAvailability(doctorId, { date, startTime, endTime }) {
  const doctor = await Doctor.findByPk(doctorId);
  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }

  await assertValidNewSlot({ doctorId, date, startTime, endTime });

  return Availability.create({ doctorId, date, startTime, endTime, status: 'available' });
}

/**
 * TASK-011: list slots for a doctor. By default only "available" slots
 * are returned (what a patient wants to see); pass includeBooked=true
 * to also see booked ones (useful for the doctor's own dashboard).
 */
async function listAvailability(doctorId, { page, limit, from, to, includeBooked }) {
  const doctor = await Doctor.findByPk(doctorId);
  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }

  const pagination = getPagination({ page, limit }, { defaultLimit: 20 });

  const where = { doctorId };
  if (!includeBooked) {
    where.status = 'available';
  }
  if (from || to) {
    where.date = {};
    if (from) where.date[Op.gte] = from;
    if (to) where.date[Op.lte] = to;
  }

  const { rows, count } = await Availability.findAndCountAll({
    where,
    limit: pagination.limit,
    offset: pagination.offset,
    order: [
      ['date', 'ASC'],
      ['startTime', 'ASC'],
    ],
  });

  return {
    data: rows,
    meta: buildPaginationMeta({ page: pagination.page, limit: pagination.limit, total: count }),
  };
}

async function deleteAvailability(doctorId, availabilityId) {
  const slot = await Availability.findOne({ where: { id: availabilityId, doctorId } });
  if (!slot) {
    throw ApiError.notFound('Availability slot not found');
  }
  if (slot.status === 'booked') {
    throw ApiError.conflict('Cannot delete a slot that is already booked');
  }
  await slot.destroy();
}

module.exports = {
  createAvailability,
  listAvailability,
  deleteAvailability,
  assertValidNewSlot,
};
