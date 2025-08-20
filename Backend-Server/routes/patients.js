const express = require('express');
const router = express.Router();
const PatientController = require('../controllers/patientcontroller');
const authMiddleware = require('../middleware/auth');

// ✅ Ensure only patients can access these routes
const isPatient = (req, res, next) => {
  if (req.user && req.user.role === 'patient') {
    return next();
  }
  return res.status(403).json({ error: 'Access denied. Patients only.' });
};

// ==========================
// Patient Routes
// ==========================

// Profile
router.get('/profile', authMiddleware, isPatient, PatientController.getProfile);
router.put('/profile', authMiddleware, isPatient, PatientController.updateProfile);

// Appointments
router.get('/appointments', authMiddleware, isPatient, PatientController.getAppointments);

module.exports = router;
