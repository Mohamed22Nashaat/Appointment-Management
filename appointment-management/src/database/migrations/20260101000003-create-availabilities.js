'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Availabilities', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      doctorId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'Doctors', key: 'id' },
        onDelete: 'CASCADE',
      },
      date: { type: Sequelize.DATEONLY, allowNull: false },
      startTime: { type: Sequelize.TIME, allowNull: false },
      endTime: { type: Sequelize.TIME, allowNull: false },
      status: {
        type: Sequelize.ENUM('available', 'booked'),
        allowNull: false,
        defaultValue: 'available',
      },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('Availabilities', ['doctorId', 'date']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Availabilities');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_Availabilities_status";',
    );
  },
};
