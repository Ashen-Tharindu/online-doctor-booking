const jwt = require('jsonwebtoken');
const { User, Doctor, Patient } = require('../models');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findByPk(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid token.' });
    }

    req.user = {
      userId: user.user_id,
      role: user.role
    };

    // Add role-specific IDs
    if (user.role === 'doctor') {
      const doctor = await Doctor.findOne({ where: { user_id: user.user_id } });
      req.user.doctorId = doctor?.doctor_id;
    } else if (user.role === 'patient') {
      const patient = await Patient.findOne({ where: { user_id: user.user_id } });
      req.user.patientId = patient?.patient_id;
    }

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

const doctorAuth = (req, res, next) => {
  if (req.user.role !== 'doctor') {
    return res.status(403).json({ error: 'Access denied. Doctor access required.' });
  }
  next();
};

const patientAuth = (req, res, next) => {
  if (req.user.role !== 'patient') {
    return res.status(403).json({ error: 'Access denied. Patient access required.' });
  }
  next();
};

const adminAuth = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Admin access required.' });
  }
  next();
};

module.exports = { authMiddleware, doctorAuth, patientAuth, adminAuth };