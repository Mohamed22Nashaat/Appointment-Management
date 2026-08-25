'use strict';

const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const { sequelize, User, Doctor } = require('../models');
const ApiError = require('../utils/ApiError');
const { SALT_ROUNDS } = require('./authService');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const DOCTOR_INCLUDE = {
  model: User,
  as: 'user',
  attributes: ['id', 'name', 'email', 'role'],
};

/**
 * TASK-001/002: Admin creates a doctor. This provisions both the
 * underlying User account (role="doctor") and the Doctor profile
 * atomically, so a Doctor record can never exist without a login.
 */
async function createDoctor({ name, email, password, specialization, bio }) {
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    throw ApiError.conflict('A user with this email already exists');
  }

  return sequelize.transaction(async (t) => {
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create(
      { name, email, password: hashed, role: 'doctor' },
      { transaction: t },
    );
    const doctor = await Doctor.create(
      { userId: user.id, specialization, bio },
      { transaction: t },
    );

    doctor.user = user;
    return doctor;
  });
}

/**
 * TASK-004/005: paginated listing with optional search by doctor
 * name (on the linked User) or specialization.
 */
async function listDoctors({ page, limit, search }) {
  const pagination = getPagination({ page, limit });

  const where = {};
  const userWhere = {};

  if (search) {
    where[Op.or] = [{ specialization: { [Op.iLike]: `%${search}%` } }];
    userWhere.name = { [Op.iLike]: `%${search}%` };
  }

  // Search across either specialization OR the doctor's name.
  const include = [
    {
      ...DOCTOR_INCLUDE,
      where: search ? undefined : undefined,
    },
  ];

  let rows;
  let count;

  if (search) {
    // Combine both conditions with OR by querying twice on ids, then
    // fetching a de-duplicated, paginated result set.
    const bySpecialization = await Doctor.findAll({
      attributes: ['id'],
      where: { specialization: { [Op.iLike]: `%${search}%` } },
    });
    const byName = await Doctor.findAll({
      attributes: ['id'],
      include: [{ model: User, as: 'user', attributes: [], where: { name: { [Op.iLike]: `%${search}%` } } }],
    });
    const ids = [...new Set([...bySpecialization, ...byName].map((d) => d.id))];

    ({ rows, count } = await Doctor.findAndCountAll({
      where: { id: ids },
      include: [DOCTOR_INCLUDE],
      limit: pagination.limit,
      offset: pagination.offset,
      order: [['createdAt', 'DESC']],
      distinct: true,
    }));
  } else {
    ({ rows, count } = await Doctor.findAndCountAll({
      include: [DOCTOR_INCLUDE],
      limit: pagination.limit,
      offset: pagination.offset,
      order: [['createdAt', 'DESC']],
      distinct: true,
    }));
  }

  return {
    data: rows,
    meta: buildPaginationMeta({ page: pagination.page, limit: pagination.limit, total: count }),
  };
}

async function getDoctorById(id) {
  const doctor = await Doctor.findByPk(id, { include: [DOCTOR_INCLUDE] });
  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }
  return doctor;
}

async function updateDoctor(id, { specialization, bio, isActive, name }) {
  const doctor = await getDoctorById(id);

  if (specialization !== undefined) doctor.specialization = specialization;
  if (bio !== undefined) doctor.bio = bio;
  if (isActive !== undefined) doctor.isActive = isActive;
  await doctor.save();

  if (name !== undefined) {
    await User.update({ name }, { where: { id: doctor.userId } });
  }

  return getDoctorById(id);
}

async function deleteDoctor(id) {
  const doctor = await Doctor.findByPk(id);
  if (!doctor) {
    throw ApiError.notFound('Doctor not found');
  }
  // Deleting the linked User cascades to the Doctor profile (and its
  // availabilities/appointments) via the FK's onDelete: 'CASCADE'.
  await User.destroy({ where: { id: doctor.userId } });
}

module.exports = {
  createDoctor,
  listDoctors,
  getDoctorById,
  updateDoctor,
  deleteDoctor,
};
