'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Availability extends Model {
    static associate(models) {
      Availability.belongsTo(models.Doctor, {
        foreignKey: 'doctorId',
        as: 'doctor',
        onDelete: 'CASCADE',
      });

      Availability.hasOne(models.Appointment, {
        foreignKey: 'availabilityId',
        as: 'appointment',
      });
    }
  }

  Availability.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      doctorId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      date: {
        // Calendar date the slot belongs to (YYYY-MM-DD).
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      startTime: {
        // Time of day the slot starts (HH:mm:ss).
        type: DataTypes.TIME,
        allowNull: false,
      },
      endTime: {
        type: DataTypes.TIME,
        allowNull: false,
      },
      status: {
        // available -> can be booked
        // booked    -> currently reserved by a patient
        type: DataTypes.ENUM('available', 'booked'),
        allowNull: false,
        defaultValue: 'available',
      },
    },
    {
      sequelize,
      modelName: 'Availability',
      tableName: 'Availabilities',
      indexes: [{ fields: ['doctorId', 'date'] }],
    },
  );

  return Availability;
};
