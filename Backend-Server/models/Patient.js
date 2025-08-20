const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Patient = sequelize.define('Patient', {
  patient_id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'user_id'
    }
  },
  date_of_birth: {
    type: DataTypes.DATE
  },
  gender: {
    type: DataTypes.ENUM('male', 'female', 'other')
  },
  blood_type: {
    type: DataTypes.STRING
  },
  allergies: {
    type: DataTypes.TEXT
  },
  medical_history: {
    type: DataTypes.TEXT
  },
  emergency_contact: {
    type: DataTypes.STRING
  },
  emergency_phone: {
    type: DataTypes.STRING
  },
  address: {
    type: DataTypes.TEXT
  }
});

module.exports = Patient;