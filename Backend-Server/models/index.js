const sequelize = require('../config/database');
const User = require('./User');
const Doctor = require('./Doctor');
const Patient = require('./Patient');
const Appointment = require('./Appointment');
const Payment = require('./Payment');

// Define Associations
User.hasOne(Doctor, { foreignKey: 'user_id', onDelete: 'CASCADE' });
User.hasOne(Patient, { foreignKey: 'user_id', onDelete: 'CASCADE' });

Doctor.belongsTo(User, { foreignKey: 'user_id' });
Patient.belongsTo(User, { foreignKey: 'user_id' });

Doctor.hasMany(Appointment, { foreignKey: 'doctor_id', onDelete: 'CASCADE' });
Patient.hasMany(Appointment, { foreignKey: 'patient_id', onDelete: 'CASCADE' });

Appointment.belongsTo(Doctor, { foreignKey: 'doctor_id' });
Appointment.belongsTo(Patient, { foreignKey: 'patient_id' });

Appointment.hasOne(Payment, { foreignKey: 'appointment_id', onDelete: 'CASCADE' });
Payment.belongsTo(Appointment, { foreignKey: 'appointment_id' });

module.exports = {
  sequelize,
  User,
  Doctor,
  Patient,
  Appointment,
  Payment
};