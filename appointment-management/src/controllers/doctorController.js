'use strict';

const catchAsync = require('../utils/catchAsync');
const doctorService = require('../services/doctorService');

const createDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.createDoctor(req.body);
  res.status(201).json({ success: true, data: doctor });
});

const listDoctors = catchAsync(async (req, res) => {
  const result = await doctorService.listDoctors(req.query);
  res.status(200).json({ success: true, ...result });
});

const getDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.getDoctorById(req.params.id);
  res.status(200).json({ success: true, data: doctor });
});

const updateDoctor = catchAsync(async (req, res) => {
  const doctor = await doctorService.updateDoctor(req.params.id, req.body);
  res.status(200).json({ success: true, data: doctor });
});

const deleteDoctor = catchAsync(async (req, res) => {
  await doctorService.deleteDoctor(req.params.id);
  res.status(204).send();
});

module.exports = { createDoctor, listDoctors, getDoctor, updateDoctor, deleteDoctor };
