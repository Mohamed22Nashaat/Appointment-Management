'use strict';

const catchAsync = require('../utils/catchAsync');
const appointmentService = require('../services/appointmentService');

const bookAppointment = catchAsync(async (req, res) => {
  const appointment = await appointmentService.bookAppointment(
    req.user.id,
    req.body.availabilityId,
  );
  res.status(201).json({ success: true, data: appointment });
});

const listMyAppointments = catchAsync(async (req, res) => {
  const result = await appointmentService.listMyAppointments(req.user.id, req.query);
  res.status(200).json({ success: true, ...result });
});

const cancelAppointment = catchAsync(async (req, res) => {
  const appointment = await appointmentService.cancelAppointment(req.user.id, req.params.id);
  res.status(200).json({ success: true, data: appointment });
});

module.exports = { bookAppointment, listMyAppointments, cancelAppointment };
