'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Appointment extends Model {
    static associate(models) {
      Appointment.belongsTo(models.User, {
        foreignKey: 'patientId',
        as: 'patient',
        onDelete: 'CASCADE',
      });

      Appointment.belongsTo(models.Doctor, {
        foreignKey: 'doctorId',
        as: 'doctor',
        onDelete: 'CASCADE',
      });

      Appointment.belongsTo(models.Availability, {
        foreignKey: 'availabilityId',
        as: 'slot',
        onDelete: 'CASCADE',
      });
    }
  }

  Appointment.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      patientId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      doctorId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      availabilityId: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true, // one appointment per slot -> prevents double booking at the DB level
      },
      status: {
        type: DataTypes.ENUM('booked', 'cancelled'),
        allowNull: false,
        defaultValue: 'booked',
      },
      cancelledAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Appointment',
      tableName: 'Appointments',
    },
  );

  return Appointment;
};
