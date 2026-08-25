'use strict';

const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // A User with role "doctor" owns exactly one Doctor profile.
      User.hasOne(models.Doctor, {
        foreignKey: 'userId',
        as: 'doctorProfile',
        onDelete: 'CASCADE',
      });

      // A User with role "patient" can have many Appointments.
      User.hasMany(models.Appointment, {
        foreignKey: 'patientId',
        as: 'appointments',
        onDelete: 'CASCADE',
      });
    }

    toSafeJSON() {
      const { password, ...safe } = this.toJSON();
      return safe;
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      role: {
        type: DataTypes.ENUM('admin', 'doctor', 'patient'),
        allowNull: false,
        defaultValue: 'patient',
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'Users',
    },
  );

  return User;
};
