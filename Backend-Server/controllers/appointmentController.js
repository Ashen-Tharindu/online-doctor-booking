const { Appointment, Doctor, Patient, User, Payment } = require('../models');
const { Op } = require('sequelize');
const emailService = require('../utils/emailService');

class AppointmentController {
  // Create new appointment
  static async createAppointment(req, res) {
    try {
      const { 
        doctor_id, 
        appointment_date, 
        appointment_time, 
        consultation_type, 
        symptoms 
      } = req.body;
      
      const patient_id = req.user.patientId;

      // Check if doctor is available at the requested time
      const existingAppointment = await Appointment.findOne({
        where: {
          doctor_id,
          appointment_date,
          appointment_time,
          status: { [Op.in]: ['pending', 'confirmed'] }
        }
      });

      if (existingAppointment) {
        return res.status(400).json({ 
          error: 'Doctor is not available at the requested time' 
        });
      }

      // Get doctor info for fee calculation
      const doctor = await Doctor.findByPk(doctor_id, {
        include: [{ model: User, attributes: ['name', 'email'] }]
      });

      if (!doctor) {
        return res.status(404).json({ error: 'Doctor not found' });
      }

      // Create appointment
      const appointment = await Appointment.create({
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        consultation_type,
        symptoms,
        status: 'pending'
      });

      // Create payment record
      await Payment.create({
        appointment_id: appointment.appointment_id,
        amount: doctor.consultation_fee,
        payment_method: 'pending',
        status: 'pending'
      });

      // Send confirmation email
      const patient = await Patient.findByPk(patient_id, {
        include: [{ model: User, attributes: ['name', 'email'] }]
      });

      await emailService.sendAppointmentConfirmation(
        patient.User.email,
        {
          patientName: patient.User.name,
          doctorName: doctor.User.name,
          date: appointment_date,
          time: appointment_time
        }
      );

      res.status(201).json({
        message: 'Appointment booked successfully',
        appointment
      });
    } catch (error) {
      console.error('Error creating appointment:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Get appointments for current user
  static async getUserAppointments(req, res) {
    try {
      const { role } = req.user;
      const { status, upcoming } = req.query;
      
      let whereClause = {};
      let includeClause = [];

      if (role === 'patient') {
        whereClause.patient_id = req.user.patientId;
        includeClause.push({
          model: Doctor,
          include: [{ model: User, attributes: ['name', 'email'] }]
        });
      } else if (role === 'doctor') {
        whereClause.doctor_id = req.user.doctorId;
        includeClause.push({
          model: Patient,
          include: [{ model: User, attributes: ['name', 'email', 'phone'] }]
        });
      }

      if (status) {
        whereClause.status = status;
      }

      if (upcoming === 'true') {
        whereClause.appointment_date = {
          [Op.gte]: new Date()
        };
      }

      const appointments = await Appointment.findAll({
        where: whereClause,
        include: includeClause,
        order: [['appointment_date', 'ASC'], ['appointment_time', 'ASC']]
      });

      res.json({ appointments });
    } catch (error) {
      console.error('Error fetching appointments:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Update appointment status
  static async updateAppointmentStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, notes, prescription } = req.body;

      const appointment = await Appointment.findByPk(id);
      if (!appointment) {
        return res.status(404).json({ error: 'Appointment not found' });
      }

      // Verify permission (doctor can update their appointments, patient can cancel)
      if (req.user.role === 'doctor' && appointment.doctor_id !== req.user.doctorId) {
        return res.status(403).json({ error: 'Not authorized' });
      }
      if (req.user.role === 'patient' && appointment.patient_id !== req.user.patientId) {
        return res.status(403).json({ error: 'Not authorized' });
      }

      const updateData = { status };
      if (notes) updateData.notes = notes;
      if (prescription) updateData.prescription = prescription;

      await appointment.update(updateData);

      res.json({ 
        message: 'Appointment updated successfully',
        appointment 
      });
    } catch (error) {
      console.error('Error updating appointment:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Cancel appointment
  static async cancelAppointment(req, res) {
    try {
      const { id } = req.params;

      const appointment = await Appointment.findByPk(id);
      if (!appointment) {
        return res.status(404).json({ error: 'Appointment not found' });
      }

      // Check if appointment can be cancelled (at least 24 hours in advance)
      const appointmentDateTime = new Date(`${appointment.appointment_date} ${appointment.appointment_time}`);
      const now = new Date();
      const timeDiff = appointmentDateTime.getTime() - now.getTime();
      const hoursDiff = timeDiff / (1000 * 3600);

      if (hoursDiff < 24) {
        return res.status(400).json({ 
          error: 'Appointments can only be cancelled at least 24 hours in advance' 
        });
      }

      await appointment.update({ status: 'cancelled' });

      // Send cancellation email
      await emailService.sendAppointmentCancellation(appointment);

      res.json({ 
        message: 'Appointment cancelled successfully',
        appointment 
      });
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }

  // Get available time slots for a doctor
  static async getAvailableSlots(req, res) {
    try {
      const { doctorId, date } = req.query;

      const doctor = await Doctor.findByPk(doctorId);
      if (!doctor) {
        return res.status(404).json({ error: 'Doctor not found' });
      }

      // Get existing appointments for the date
      const existingAppointments = await Appointment.findAll({
        where: {
          doctor_id: doctorId,
          appointment_date: date,
          status: { [Op.in]: ['pending', 'confirmed'] }
        },
        attributes: ['appointment_time']
      });

      const bookedTimes = existingAppointments.map(apt => apt.appointment_time);

      // Generate available slots (30-minute intervals)
      const availableSlots = [];
      const startTime = new Date(`1970-01-01T${doctor.availability_start}`);
      const endTime = new Date(`1970-01-01T${doctor.availability_end}`);

      let currentTime = new Date(startTime);
      while (currentTime < endTime) {
        const timeStr = currentTime.toTimeString().slice(0, 5) + ':00';
        if (!bookedTimes.includes(timeStr)) {
          availableSlots.push(timeStr);
        }
        currentTime.setMinutes(currentTime.getMinutes() + 30);
      }

      res.json({ availableSlots });
    } catch (error) {
      console.error('Error fetching available slots:', error);
      res.status(500).json({ error: 'Server error' });
    }
  }
}

module.exports = AppointmentController;