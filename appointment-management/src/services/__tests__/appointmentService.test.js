'use strict';

jest.mock('../../models', () => {
  const sequelize = {
    transaction: jest.fn((cb) => cb({ LOCK: { UPDATE: 'UPDATE' } })),
  };
  return {
    sequelize,
    Availability: { findByPk: jest.fn() },
    Appointment: { create: jest.fn(), findByPk: jest.fn(), findAndCountAll: jest.fn() },
    Doctor: {},
    User: {},
  };
});

const { sequelize, Availability, Appointment } = require('../../models');
const appointmentService = require('../appointmentService');

function futureSlot(overrides = {}) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return {
    id: 'slot-1',
    doctorId: 'doc-1',
    date: d.toISOString().slice(0, 10),
    startTime: '09:00:00',
    status: 'available',
    save: jest.fn().mockResolvedValue(),
    ...overrides,
  };
}

describe('appointmentService.bookAppointment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sequelize.transaction.mockImplementation((cb) => cb({ LOCK: { UPDATE: 'UPDATE' } }));
  });

  it('throws 404 when the slot does not exist', async () => {
    Availability.findByPk.mockResolvedValue(null);
    await expect(appointmentService.bookAppointment('patient-1', 'missing')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('throws 409 when the slot is already booked (prevents double booking)', async () => {
    Availability.findByPk.mockResolvedValue(futureSlot({ status: 'booked' }));
    await expect(appointmentService.bookAppointment('patient-1', 'slot-1')).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(Appointment.create).not.toHaveBeenCalled();
  });

  it('throws 400 when trying to book a slot that starts in the past', async () => {
    const pastSlot = futureSlot({
      date: '2000-01-01',
      startTime: '09:00:00',
    });
    Availability.findByPk.mockResolvedValue(pastSlot);
    await expect(appointmentService.bookAppointment('patient-1', 'slot-1')).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('books the slot, flips its status to booked, and persists inside the same transaction', async () => {
    const slot = futureSlot();
    Availability.findByPk.mockResolvedValue(slot);
    Appointment.create.mockResolvedValue({ id: 'appt-1' });
    Appointment.findByPk.mockResolvedValue({ id: 'appt-1', status: 'booked' });

    const result = await appointmentService.bookAppointment('patient-1', 'slot-1');

    expect(Availability.findByPk).toHaveBeenCalledWith(
      'slot-1',
      expect.objectContaining({ lock: 'UPDATE' }),
    );
    expect(Appointment.create).toHaveBeenCalledWith(
      expect.objectContaining({ patientId: 'patient-1', doctorId: 'doc-1', availabilityId: 'slot-1' }),
      expect.any(Object),
    );
    expect(slot.status).toBe('booked');
    expect(slot.save).toHaveBeenCalled();
    expect(result).toEqual({ id: 'appt-1', status: 'booked' });
  });
});

describe('appointmentService.cancelAppointment', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sequelize.transaction.mockImplementation((cb) => cb({ LOCK: { UPDATE: 'UPDATE' } }));
  });

  function futureAppointment(overrides = {}) {
    return {
      id: 'appt-1',
      patientId: 'patient-1',
      availabilityId: 'slot-1',
      status: 'booked',
      save: jest.fn().mockResolvedValue(),
      ...overrides,
    };
  }

  it('throws 404 when the appointment does not exist', async () => {
    Appointment.findByPk.mockResolvedValue(null);
    await expect(appointmentService.cancelAppointment('patient-1', 'missing')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('throws 403 when a different patient tries to cancel it (ownership check)', async () => {
    Appointment.findByPk.mockResolvedValue(futureAppointment({ patientId: 'someone-else' }));
    await expect(appointmentService.cancelAppointment('patient-1', 'appt-1')).rejects.toMatchObject({
      statusCode: 403,
    });
  });

  it('throws 409 when the appointment is already cancelled', async () => {
    Appointment.findByPk.mockResolvedValue(futureAppointment({ status: 'cancelled' }));
    await expect(appointmentService.cancelAppointment('patient-1', 'appt-1')).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('throws 400 when cancelling inside the minimum cancellation window', async () => {
    process.env.CANCELLATION_MIN_HOURS_BEFORE = '2';
    Appointment.findByPk.mockResolvedValue(futureAppointment());

    // Slot starts in 30 minutes: inside the 2-hour cancellation window.
    const soon = new Date(Date.now() + 30 * 60 * 1000);
    Availability.findByPk.mockResolvedValue({
      date: soon.toISOString().slice(0, 10),
      startTime: soon.toTimeString().slice(0, 8),
      save: jest.fn(),
    });

    await expect(appointmentService.cancelAppointment('patient-1', 'appt-1')).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it('cancels the appointment and frees the slot when the rules are satisfied', async () => {
    process.env.CANCELLATION_MIN_HOURS_BEFORE = '2';
    const appointment = futureAppointment();
    Appointment.findByPk.mockResolvedValueOnce(appointment).mockResolvedValueOnce({
      id: 'appt-1',
      status: 'cancelled',
    });

    // Slot starts in 3 days: well outside the 2-hour window.
    const later = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const slot = {
      date: later.toISOString().slice(0, 10),
      startTime: '09:00:00',
      status: 'booked',
      save: jest.fn().mockResolvedValue(),
    };
    Availability.findByPk.mockResolvedValue(slot);

    const result = await appointmentService.cancelAppointment('patient-1', 'appt-1');

    expect(appointment.status).toBe('cancelled');
    expect(appointment.save).toHaveBeenCalled();
    expect(slot.status).toBe('available');
    expect(slot.save).toHaveBeenCalled();
    expect(result).toEqual({ id: 'appt-1', status: 'cancelled' });
  });
});
