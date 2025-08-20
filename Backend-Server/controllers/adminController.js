// server/controllers/adminController.js
const { User, Doctor, Patient, Appointment, sequelize } = require('../models');
const { Op } = require('sequelize');

const getOverview = async (req, res) => {
  try {
    const [totals, byStatus] = await Promise.all([
      Promise.all([
        User.count(),
        Doctor.count(),
        Patient.count(),
        Appointment.count()
      ]),
      Appointment.findAll({
        attributes: ['status', [sequelize.fn('COUNT', sequelize.col('status')), 'count']],
        group: ['status']
      })
    ]);

    const [users, doctors, patients, appointments] = totals;
    const statusMap = byStatus.reduce((acc, r) => {
      acc[r.status] = Number(r.get('count'));
      return acc;
    }, {});

    res.json({
      data: {
        cards: { users, doctors, patients, appointments },
        statusBreakdown: statusMap
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to load overview' });
  }
};

const listUsers = async (req, res) => {
  try {
    const { q = '', role, page = 1, limit = 10 } = req.query;
    const where = {};
    if (q) where[Op.or] = [
      { name: { [Op.like]: `%${q}%` } },
      { email: { [Op.like]: `%${q}%` } }
    ];
    if (role) where.role = role;

    const { rows, count } = await User.findAndCountAll({
      where,
      offset: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
      order: [['createdAt', 'DESC']]
    });

    res.json({ data: rows, page: Number(page), totalPages: Math.ceil(count / Number(limit)), total: count });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

const listDoctors = async (req, res) => {
  try {
    const { q = '', verified, page = 1, limit = 10 } = req.query;
    const where = {};
    if (verified === 'true') where.is_verified = true;
    if (verified === 'false') where.is_verified = false;

    const include = [{
      model: User,
      attributes: ['user_id', 'name', 'email', 'phone', 'role'],
      where: q ? {
        [Op.or]: [
          { name: { [Op.like]: `%${q}%` } },
          { email: { [Op.like]: `%${q}%` } }
        ]
      } : undefined
    }];

    const { rows, count } = await Doctor.findAndCountAll({
      where,
      include,
      offset: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
      order: [['createdAt', 'DESC']]
    });

    res.json({ data: rows, page: Number(page), totalPages: Math.ceil(count / Number(limit)), total: count });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
};

const verifyDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const doctor = await Doctor.findByPk(doctorId, { include: [User] });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    doctor.is_verified = true;
    await doctor.save();

    // optionally bump linked user to doctor role (if needed)
    if (doctor.User && doctor.User.role !== 'doctor') {
      doctor.User.role = 'doctor';
      await doctor.User.save();
    }

    res.json({ message: 'Doctor verified', doctor });
  } catch (e) {
    res.status(500).json({ error: 'Failed to verify doctor' });
  }
};

const revokeDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const doctor = await Doctor.findByPk(doctorId, { include: [User] });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    doctor.is_verified = false;
    await doctor.save();
    res.json({ message: 'Doctor verification revoked', doctor });
  } catch (e) {
    res.status(500).json({ error: 'Failed to revoke verification' });
  }
};

const listAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const where = {};
    if (status) where.status = status;

    const { rows, count } = await Appointment.findAndCountAll({
      where,
      include: [
        { model: Doctor, include: [{ model: User, attributes: ['name', 'email'] }] },
        { model: Patient, include: [{ model: User, attributes: ['name', 'email'] }] }
      ],
      offset: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
      order: [['appointment_date', 'DESC'], ['appointment_time', 'DESC']]
    });

    res.json({ data: rows, page: Number(page), totalPages: Math.ceil(count / Number(limit)), total: count });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;
    if (!['patient', 'doctor', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.role = role;
    await user.save();
    res.json({ message: 'Role updated', user });
  } catch (e) {
    res.status(500).json({ error: 'Failed to update role' });
  }
};

module.exports = {
  getOverview,
  listUsers,
  listDoctors,
  verifyDoctor,
  revokeDoctor,
  listAppointments,
  updateUserRole
};
