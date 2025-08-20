'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Appointments', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      patient_id: { type: Sequelize.INTEGER, references: { model: 'Patients', key: 'id' }, onDelete: 'SET NULL' },
      doctor_id: { type: Sequelize.INTEGER, references: { model: 'Doctors', key: 'id' }, onDelete: 'SET NULL' },
      date: Sequelize.DATEONLY,
      time: Sequelize.STRING,
      status: { type: Sequelize.ENUM('PENDING','CONFIRMED','CANCELLED','COMPLETED'), defaultValue: 'PENDING' },
      createdAt: Sequelize.DATE,
      updatedAt: Sequelize.DATE
    });
    await queryInterface.createTable('Payments', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      appointment_id: { type: Sequelize.INTEGER, references: { model: 'Appointments', key: 'id' }, onDelete: 'CASCADE' },
      amount: { type: Sequelize.DECIMAL(10,2), defaultValue: 0 },
      status: { type: Sequelize.ENUM('PENDING','PAID','FAILED'), defaultValue: 'PENDING' },
      createdAt: Sequelize.DATE,
      updatedAt: Sequelize.DATE
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('Payments');
    await queryInterface.dropTable('Appointments');
  }
};
