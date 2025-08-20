// server/routes/admin.js
const router = require('express').Router();
const { adminAuth } = require('../middleware/auth');
const controller = require('../controllers/adminController');

router.use(adminAuth);

// KPIs
router.get('/overview', controller.getOverview);

// Users
router.get('/users', controller.listUsers);
router.patch('/users/:userId/role', controller.updateUserRole);

// Doctors
router.get('/doctors', controller.listDoctors);
router.patch('/doctors/:doctorId/verify', controller.verifyDoctor);
router.patch('/doctors/:doctorId/revoke', controller.revokeDoctor);

// Appointments
router.get('/appointments', controller.listAppointments);

module.exports = router;
