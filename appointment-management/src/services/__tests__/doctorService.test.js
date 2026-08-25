'use strict';

jest.mock('../../models', () => {
  const sequelize = { transaction: jest.fn((cb) => cb({})) };
  return {
    sequelize,
    User: { findOne: jest.fn(), create: jest.fn(), update: jest.fn(), destroy: jest.fn() },
    Doctor: {
      findByPk: jest.fn(),
      findAndCountAll: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
    },
  };
});

jest.mock('bcrypt', () => ({ hash: jest.fn().mockResolvedValue('hashed-password') }));

const { sequelize, User, Doctor } = require('../../models');
const doctorService = require('../doctorService');

describe('doctorService.createDoctor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sequelize.transaction.mockImplementation((cb) => cb({}));
  });

  it('throws 409 when the email is already in use', async () => {
    User.findOne.mockResolvedValue({ id: 'existing' });

    await expect(
      doctorService.createDoctor({
        name: 'Dr. X',
        email: 'x@test.com',
        password: 'secret123',
        specialization: 'ENT',
      }),
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(User.create).not.toHaveBeenCalled();
  });

  it('creates both the User (role=doctor) and the Doctor profile', async () => {
    User.findOne.mockResolvedValue(null);
    User.create.mockResolvedValue({ id: 'user-1', name: 'Dr. X', email: 'x@test.com', role: 'doctor' });
    Doctor.create.mockResolvedValue({ id: 'doc-1', userId: 'user-1', specialization: 'ENT' });

    const doctor = await doctorService.createDoctor({
      name: 'Dr. X',
      email: 'x@test.com',
      password: 'secret123',
      specialization: 'ENT',
    });

    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'x@test.com', role: 'doctor', password: 'hashed-password' }),
      expect.any(Object),
    );
    expect(Doctor.create).toHaveBeenCalledWith(
      expect.objectContaining({ userId: 'user-1', specialization: 'ENT' }),
      expect.any(Object),
    );
    expect(doctor.id).toBe('doc-1');
  });
});

describe('doctorService.getDoctorById / updateDoctor / deleteDoctor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('throws 404 when the doctor does not exist', async () => {
    Doctor.findByPk.mockResolvedValue(null);
    await expect(doctorService.getDoctorById('missing')).rejects.toMatchObject({ statusCode: 404 });
  });

  it('updates mutable doctor fields', async () => {
    const save = jest.fn().mockResolvedValue();
    Doctor.findByPk.mockResolvedValue({
      id: 'doc-1',
      userId: 'user-1',
      specialization: 'Old',
      bio: 'old bio',
      isActive: true,
      save,
    });

    await doctorService.updateDoctor('doc-1', { specialization: 'New', isActive: false });

    expect(save).toHaveBeenCalled();
  });

  it('deletes the underlying user, cascading to the doctor profile', async () => {
    Doctor.findByPk.mockResolvedValue({ id: 'doc-1', userId: 'user-1' });
    await doctorService.deleteDoctor('doc-1');
    expect(User.destroy).toHaveBeenCalledWith({ where: { id: 'user-1' } });
  });

  it('throws 404 when deleting a doctor that does not exist', async () => {
    Doctor.findByPk.mockResolvedValue(null);
    await expect(doctorService.deleteDoctor('missing')).rejects.toMatchObject({ statusCode: 404 });
  });
});
