'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Doctor extends Model {
    static associate(models) {
      Doctor.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user',
        onDelete: 'CASCADE',
      });

      Doctor.hasMany(models.Availability, {
        foreignKey: 'doctorId',
        as: 'availabilities',
        onDelete: 'CASCADE',
      });

      Doctor.hasMany(models.Appointment, {
        foreignKey: 'doctorId',
        as: 'appointments',
        onDelete: 'CASCADE',
      });
    }
  }

  Doctor.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
      },
      specialization: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      modelName: 'Doctor',
      tableName: 'Doctors',
    },
  );

  return Doctor;
};
