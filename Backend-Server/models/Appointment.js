const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Appointment = sequelize.define('Appointment', {
  appointment_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Patients',
      key: 'patient_id'
    }
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Doctors',
      key: 'doctor_id'
    }
  },
  appointment_date: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isDate: true,
      isAfter: new Date().toISOString().split('T')[0]
    }
  },
  appointment_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  consultation_type: {
    type: DataTypes.ENUM('online', 'in-person'),
    defaultValue: 'in-person'
  },
  symptoms: {
    type: DataTypes.TEXT
  },
  notes: {
    type: DataTypes.TEXT
  },
  prescription: {
    type: DataTypes.TEXT
  },
  is_paid: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
});

module.exports = Appointment;