const { Patient, Appointment, Doctor, User } = require('../models');
const { Op } = require('sequelize');

class PatientController {
  // Get patient profile
  static async getProfile(req, res) {
    try {
      const patientId = req.user.patientId;
      const patient = await Patient.findByPk(patientId, {
        include: [{ model: User, attributes: ['name', 'email', 'phone', 'role'] }]
      });

      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      res.json({ patient });
    } catch (error) {
      console.error('Error fetching patient profile:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Update patient profile
  static async updateProfile(req, res) {
    try {
      const patientId = req.user.patientId;
      const updates = req.body;

      const patient = await Patient.findByPk(patientId);
      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      await patient.update(updates);

      const updatedPatient = await Patient.findByPk(patientId, {
        include: [{ model: User, attributes: ['name', 'email', 'phone', 'role'] }]
      });

      res.json({ message: 'Profile updated successfully', patient: updatedPatient });
    } catch (error) {
      console.error('Error updating patient profile:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Get patient appointments
  static async getAppointments(req, res) {
    try {
      const patientId = req.user.patientId;
      const { status, upcoming } = req.query;

      const whereClause = { patient_id: patientId };
      if (status) whereClause.status = status;
      if (upcoming === 'true') {
        whereClause.appointment_date = { [Op.gte]: new Date() };
      }

      const appointments = await Appointment.findAll({
        where: whereClause,
        include: [
          {
            model: Doctor,
            include: [{ model: User, attributes: ['name', 'email', 'phone'] }]
          }
        ],
        order: [['appointment_date', 'ASC'], ['appointment_time', 'ASC']]
      });

      res.json({ appointments });
    } catch (error) {
      console.error('Error fetching patient appointments:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
}

module.exports = PatientController;
