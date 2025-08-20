const { Doctor, User, Appointment, Patient } = require('../models');
const { Op } = require('sequelize');

class DoctorController {
  // Get all doctors with search and filter
  static async getAllDoctors(req, res) {
    try {
      const { 
        specialization, 
        hospital, 
        location, 
        page = 1, 
        limit = 10,
        search 
      } = req.query;

      const offset = (page - 1) * limit;
      const whereClause = { is_available: true };
      const userWhereClause = {};

      // Apply filters
      if (specialization) {
        whereClause.specialization = { [Op.like]: `%${specialization}%` };
      }
      if (hospital) {
        whereClause.hospital = { [Op.like]: `%${hospital}%` };
      }
      if (location) {
        whereClause.location = { [Op.like]: `%${location}%` };
      }
      if (search) {
        userWhereClause.name = { [Op.like]: `%${search}%` };
      }

      const doctors = await Doctor.findAndCountAll({
        where: whereClause,
        include: [{
          model: User,
          attributes: ['name', 'email', 'phone'],
          where: userWhereClause
        }],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['rating', 'DESC']]
      });

      res.json({
        doctors: doctors.rows,
        total: doctors.count,
        totalPages: Math.ceil(doctors.count / limit),
        currentPage: parseInt(page)
      });
    } catch (error) {
      console.error('Error fetching doctors:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Get doctor by ID
  static async getDoctorById(req, res) {
    try {
      const { id } = req.params;
      
      const doctor = await Doctor.findByPk(id, {
        include: [{
          model: User,
          attributes: ['name', 'email', 'phone']
        }]
      });

      if (!doctor) {
        return res.status(404).json({ error: 'Doctor not found' });
      }

      res.json({ doctor });
    } catch (error) {
      console.error('Error fetching doctor:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Update doctor profile
  static async updateProfile(req, res) {
    try {
      const doctorId = req.user.doctorId;
      const updates = req.body;

      const doctor = await Doctor.findByPk(doctorId);
      if (!doctor) {
        return res.status(404).json({ error: 'Doctor profile not found' });
      }

      await doctor.update(updates);
      
      const updatedDoctor = await Doctor.findByPk(doctorId, {
        include: [{
          model: User,
          attributes: ['name', 'email', 'phone']
        }]
      });

      res.json({ 
        message: 'Profile updated successfully',
        doctor: updatedDoctor 
      });
    } catch (error) {
      console.error('Error updating doctor profile:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Get doctor's appointments
  static async getAppointments(req, res) {
    try {
      const doctorId = req.user.doctorId;
      const { status, date } = req.query;

      const whereClause = { doctor_id: doctorId };
      if (status) whereClause.status = status;
      if (date) {
        whereClause.appointment_date = {
          [Op.between]: [
            new Date(date + ' 00:00:00'),
            new Date(date + ' 23:59:59')
          ]
        };
      }

      const appointments = await Appointment.findAll({
        where: whereClause,
        include: [{
          model: Patient,
          include: [{
            model: User,
            attributes: ['name', 'email', 'phone']
          }]
        }],
        order: [['appointment_date', 'ASC'], ['appointment_time', 'ASC']]
      });

      res.json({ appointments });
    } catch (error) {
      console.error('Error fetching appointments:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Update availability
  static async updateAvailability(req, res) {
    try {
      const doctorId = req.user.doctorId;
      const { 
        availability_start, 
        availability_end, 
        working_days, 
        is_available 
      } = req.body;

      const doctor = await Doctor.findByPk(doctorId);
      if (!doctor) {
        return res.status(404).json({ error: 'Doctor not found' });
      }

      await doctor.update({
        availability_start,
        availability_end,
        working_days,
        is_available
      });

      res.json({ 
        message: 'Availability updated successfully',
        doctor 
      });
    } catch (error) {
      console.error('Error updating availability:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
}

module.exports = DoctorController;