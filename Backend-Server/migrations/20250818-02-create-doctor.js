'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Doctors', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'Users', key: 'id' }, onDelete: 'CASCADE' },
      specialization: Sequelize.STRING,
      hospital: Sequelize.STRING,
      fee: { type: Sequelize.DECIMAL(10,2), defaultValue: 0 },
      availability: { type: Sequelize.JSON, allowNull: true },
      createdAt: Sequelize.DATE,
      updatedAt: Sequelize.DATE
    });
  },
  async down(queryInterface) { await queryInterface.dropTable('Doctors'); }
};
