'use strict';

const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const hash = (pwd) => bcrypt.hashSync(pwd, 10);

    const adminId = uuidv4();
    const doctorUserId = uuidv4();
    const doctorId = uuidv4();
    const patientId = uuidv4();
    const slotId = uuidv4();

    await queryInterface.bulkInsert('Users', [
      {
        id: adminId,
        name: 'System Admin',
        email: 'admin@clinic.test',
        password: hash('Admin@123'),
        role: 'admin',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: doctorUserId,
        name: 'Dr. Sara Ahmed',
        email: 'sara.ahmed@clinic.test',
        password: hash('Doctor@123'),
        role: 'doctor',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: patientId,
        name: 'John Patient',
        email: 'john.patient@clinic.test',
        password: hash('Patient@123'),
        role: 'patient',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    await queryInterface.bulkInsert('Doctors', [
      {
        id: doctorId,
        userId: doctorUserId,
        specialization: 'Cardiology',
        bio: 'Senior cardiologist with 10 years of experience.',
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ]);

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().slice(0, 10);

    await queryInterface.bulkInsert('Availabilities', [
      {
        id: slotId,
        doctorId,
        date: dateStr,
        startTime: '09:00:00',
        endTime: '09:30:00',
        status: 'available',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: uuidv4(),
        doctorId,
        date: dateStr,
        startTime: '09:30:00',
        endTime: '10:00:00',
        status: 'available',
        createdAt: now,
        updatedAt: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Appointments', null, {});
    await queryInterface.bulkDelete('Availabilities', null, {});
    await queryInterface.bulkDelete('Doctors', null, {});
    await queryInterface.bulkDelete('Users', null, {});
  },
};
