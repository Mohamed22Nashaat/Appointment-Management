'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Appointments', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      patientId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Users', key: 'id' },
        onDelete: 'CASCADE',
      },
      doctorId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Doctors', key: 'id' },
        onDelete: 'CASCADE',
      },
      availabilityId: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: 'Availabilities', key: 'id' },
        onDelete: 'CASCADE',
      },
      status: {
        type: Sequelize.ENUM('booked', 'cancelled'),
        allowNull: false,
        defaultValue: 'booked',
      },
      cancelledAt: { type: Sequelize.DATE, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('Appointments', ['patientId']);
    await queryInterface.addIndex('Appointments', ['doctorId']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Appointments');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Appointments_status";',
    );
  },
};
