'use strict';

const { sequelize, Availability, Appointment, Doctor, User } = require('../models');
const ApiError = require('../utils/ApiError');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const APPOINTMENT_INCLUDE = [
  { model: Availability, as: 'slot' },
  {
    model: Doctor,
    as: 'doctor',
    include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
  },
  { model: User, as: 'patient', attributes: ['id', 'name', 'email'] },
];

/**
 * TASK-013/014/015/016: book a slot.
 *
 * The whole read-check-write sequence runs inside a single DB
 * transaction, and the availability row is locked with
 * `FOR UPDATE` (pessimistic locking). If two patients hit this
 * endpoint for the same slot at the same time, the second
 * transaction blocks until the first commits, then re-reads the
 * now-"booked" status and gets a 409 — so double booking is
 * impossible even under concurrent requests. The Appointment table's
 * unique constraint on availabilityId is a second line of defense.
 */
async function bookAppointment(patientId, availabilityId) {
  return sequelize.transaction(async (t) => {
    const slot = await Availability.findByPk(availabilityId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!slot) {
      throw ApiError.notFound('Availability slot not found');
    }

    if (slot.status !== 'available') {
      throw ApiError.conflict('This slot is no longer available');
    }

    const slotDateTime = new Date(`${slot.date}T${slot.startTime}`);
    if (slotDateTime < new Date()) {
      throw ApiError.badRequest('Cannot book a slot in the past');
    }

    const appointment = await Appointment.create(
      {
        patientId,
        doctorId: slot.doctorId,
        availabilityId: slot.id,
        status: 'booked',
      },
      { transaction: t },
    );

    slot.status = 'booked';
    await slot.save({ transaction: t });

    return Appointment.findByPk(appointment.id, {
      include: APPOINTMENT_INCLUDE,
      transaction: t,
    });
  });
}

async function listMyAppointments(patientId, { page, limit, status }) {
  const pagination = getPagination({ page, limit });

  const where = { patientId };
  if (status) where.status = status;

  const { rows, count } = await Appointment.findAndCountAll({
    where,
    include: APPOINTMENT_INCLUDE,
    limit: pagination.limit,
    offset: pagination.offset,
    order: [['createdAt', 'DESC']],
  });

  return {
    data: rows,
    meta: buildPaginationMeta({ page: pagination.page, limit: pagination.limit, total: count }),
  };
}

/**
 * TASK-018/019/020/021: cancel an appointment.
 * - Ownership: only the patient who booked it may cancel it.
 * - Cancellation rule: must be at least CANCELLATION_MIN_HOURS_BEFORE
 *   hours ahead of the appointment's start time.
 * - Status update: appointment -> cancelled, slot -> available again.
 */
async function cancelAppointment(patientId, appointmentId) {
  return sequelize.transaction(async (t) => {
    // Postgres rejects `FOR UPDATE` on a query with an outer join, so the
    // Appointment and its Availability slot are locked in two separate
    // (still transactional) reads rather than one eager-loaded query.
    const appointment = await Appointment.findByPk(appointmentId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!appointment) {
      throw ApiError.notFound('Appointment not found');
    }

    if (appointment.patientId !== patientId) {
      throw ApiError.forbidden('You can only cancel your own appointments');
    }

    if (appointment.status === 'cancelled') {
      throw ApiError.conflict('This appointment is already cancelled');
    }

    const slot = await Availability.findByPk(appointment.availabilityId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    const minHours = Number(process.env.CANCELLATION_MIN_HOURS_BEFORE || 2);
    const startsAt = new Date(`${slot.date}T${slot.startTime}`);
    const hoursUntilStart = (startsAt.getTime() - Date.now()) / (1000 * 60 * 60);

    if (hoursUntilStart < minHours) {
      throw ApiError.badRequest(
        `Appointments can only be cancelled at least ${minHours} hour(s) before the start time`,
      );
    }

    appointment.status = 'cancelled';
    appointment.cancelledAt = new Date();
    await appointment.save({ transaction: t });

    slot.status = 'available';
    await slot.save({ transaction: t });

    return Appointment.findByPk(appointment.id, {
      include: APPOINTMENT_INCLUDE,
      transaction: t,
    });
  });
}

module.exports = { bookAppointment, listMyAppointments, cancelAppointment };
