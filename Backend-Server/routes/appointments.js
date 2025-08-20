const express = require('express');
const { body } = require('express-validator');
const AppointmentController = require('../controllers/appointmentController');
const { authMiddleware, patientAuth } = require('../middleware/auth'); // destructure correctly

const router = express.Router();

// Appointment validation
const appointmentValidation = [
  body('doctor_id').isInt().withMessage('Doctor ID is required'),
  body('appointment_date').isDate().withMessage('Valid appointment date is required'),
  body('appointment_time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
    .withMessage('Valid time format required'),
  body('consultation_type')
    .isIn(['online', 'in-person'])
    .withMessage('Invalid consultation type')
];

// Routes
router.post('/', authMiddleware, patientAuth, appointmentValidation, AppointmentController.createAppointment);
router.get('/my', authMiddleware, patientAuth, AppointmentController.getUserAppointments);
router.put('/:id/status', authMiddleware, AppointmentController.updateAppointmentStatus);
router.delete('/:id', authMiddleware, AppointmentController.cancelAppointment);
router.get('/available-slots', AppointmentController.getAvailableSlots);

module.exports = router;
