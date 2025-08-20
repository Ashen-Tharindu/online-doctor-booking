const express = require('express');
const DoctorController = require('../controllers/doctorController');
const { authMiddleware, doctorAuth } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', DoctorController.getAllDoctors);
router.get('/:id', DoctorController.getDoctorById);

// Protected routes (doctors only)
router.put('/profile', authMiddleware, doctorAuth, DoctorController.updateProfile);
router.get('/my/appointments', authMiddleware, doctorAuth, DoctorController.getAppointments);
router.put('/availability', authMiddleware, doctorAuth, DoctorController.updateAvailability);

module.exports = router;