'use strict';

jest.mock('../../models', () => ({
  Availability: { findAll: jest.fn(), create: jest.fn() },
  Doctor: { findByPk: jest.fn() },
}));

const { Availability, Doctor } = require('../../models');
const availabilityService = require('../availabilityService');

function futureDateStr(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

describe('availabilityService.createAvailability', () => {
  const doctorId = 'doctor-1';

  beforeEach(() => {
    jest.clearAllMocks();
    Doctor.findByPk.mockResolvedValue({ id: doctorId });
    Availability.findAll.mockResolvedValue([]);
    Availability.create.mockImplementation((data) => Promise.resolve({ id: 'slot-1', ...data }));
  });

  it('throws 404 when the doctor does not exist', async () => {
    Doctor.findByPk.mockResolvedValue(null);

    await expect(
      availabilityService.createAvailability(doctorId, {
        date: futureDateStr(1),
        startTime: '09:00',
        endTime: '09:30',
      }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it('rejects a date in the past', async () => {
    await expect(
      availabilityService.createAvailability(doctorId, {
        date: '2000-01-01',
        startTime: '09:00',
        endTime: '09:30',
      }),
    ).rejects.toMatchObject({ statusCode: 400, message: expect.stringContaining('past') });
  });

  it('rejects when startTime is not before endTime', async () => {
    await expect(
      availabilityService.createAvailability(doctorId, {
        date: futureDateStr(1),
        startTime: '10:00',
        endTime: '09:00',
      }),
    ).rejects.toMatchObject({ statusCode: 400, message: expect.stringContaining('startTime') });
  });

  it('rejects a slot that overlaps an existing slot on the same day', async () => {
    Availability.findAll.mockResolvedValue([
      { startTime: '09:00:00', endTime: '10:00:00' },
    ]);

    await expect(
      availabilityService.createAvailability(doctorId, {
        date: futureDateStr(1),
        startTime: '09:30',
        endTime: '10:30',
      }),
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it('allows two back-to-back (non-overlapping) slots', async () => {
    Availability.findAll.mockResolvedValue([
      { startTime: '09:00:00', endTime: '09:30:00' },
    ]);

    const slot = await availabilityService.createAvailability(doctorId, {
      date: futureDateStr(1),
      startTime: '09:30',
      endTime: '10:00',
    });

    expect(slot.id).toBe('slot-1');
    expect(Availability.create).toHaveBeenCalledWith(
      expect.objectContaining({ doctorId, status: 'available' }),
    );
  });

  it('creates the slot when everything is valid and there is no overlap', async () => {
    const slot = await availabilityService.createAvailability(doctorId, {
      date: futureDateStr(2),
      startTime: '11:00',
      endTime: '11:30',
    });

    expect(slot).toEqual(
      expect.objectContaining({ doctorId, startTime: '11:00', endTime: '11:30' }),
    );
  });
});

describe('availabilityService.deleteAvailability', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Availability.findOne = jest.fn();
  });

  it('throws 404 when the slot does not belong to the doctor / does not exist', async () => {
    Availability.findOne.mockResolvedValue(null);
    await expect(availabilityService.deleteAvailability('doc-1', 'slot-x')).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('throws 409 when trying to delete an already-booked slot', async () => {
    Availability.findOne.mockResolvedValue({ status: 'booked', destroy: jest.fn() });
    await expect(availabilityService.deleteAvailability('doc-1', 'slot-x')).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  it('destroys the slot when it is available', async () => {
    const destroy = jest.fn().mockResolvedValue();
    Availability.findOne.mockResolvedValue({ status: 'available', destroy });
    await availabilityService.deleteAvailability('doc-1', 'slot-x');
    expect(destroy).toHaveBeenCalled();
  });
});
