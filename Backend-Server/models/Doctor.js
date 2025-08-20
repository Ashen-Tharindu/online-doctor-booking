const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Doctor = sequelize.define('Doctor', {
  doctor_id: {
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
  specialization: {
    type: DataTypes.STRING,
    allowNull: false
  },
  hospital: {
    type: DataTypes.STRING,
    allowNull: false
  },
  qualification: {
    type: DataTypes.TEXT
  },
  experience_years: {
    type: DataTypes.INTEGER,
    validate: {
      min: 0
    }
  },
  consultation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    }
  },
  location: {
    type: DataTypes.STRING
  },
  bio: {
    type: DataTypes.TEXT
  },
  profile_image: {
    type: DataTypes.STRING
  },
  availability_start: {
    type: DataTypes.TIME,
    defaultValue: '09:00:00'
  },
  availability_end: {
    type: DataTypes.TIME,
    defaultValue: '17:00:00'
  },
  working_days: {
    type: DataTypes.JSON,
    defaultValue: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
  },
  is_available: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  rating: {
    type: DataTypes.DECIMAL(2, 1),
    defaultValue: 0.0,
    validate: {
      min: 0,
      max: 5
    }
  }
});

module.exports = Doctor;