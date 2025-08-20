const { User, Doctor, Patient, Appointment } = require('../models');
const bcrypt = require('bcrypt');

const seedData = async () => {
  try {
    // Clear existing data
    await Appointment.destroy({ where: {}, force: true });
    await Doctor.destroy({ where: {}, force: true });
    await Patient.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@doctorbooking.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890',
      is_verified: true
    });

    // Create sample doctors
    const doctorUsers = await User.bulkCreate([
      {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@hospital.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '+1234567891',
        is_verified: true
      },
      {
        name: 'Dr. Michael Chen',
        email: 'michael.chen@hospital.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '+1234567892',
        is_verified: true
      },
      {
        name: 'Dr. Emily Davis',
        email: 'emily.davis@hospital.com',
        password: 'doctor123',
        role: 'doctor',
        phone: '+1234567893',
        is_verified: true
      }
    ], { individualHooks: true });

    // Create doctor profiles
    const doctors = await Doctor.bulkCreate([
      {
        user_id: doctorUsers[0].user_id,
        specialization: 'Cardiology',
        hospital: 'City General Hospital',
        qualification: 'MD, FACC',
        experience_years: 10,
        consultation_fee: 150.00,
        location: 'New York, NY',
        bio: 'Experienced cardiologist specializing in heart disease prevention and treatment.',
        availability_start: '09:00:00',
        availability_end: '17:00:00',
        working_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        rating: 4.8
      },
      {
        user_id: doctorUsers[1].user_id,
        specialization: 'Dermatology',
        hospital: 'Metro Medical Center',
        qualification: 'MD, Board Certified Dermatologist',
        experience_years: 8,
        consultation_fee: 120.00,
        location: 'Los Angeles, CA',
        bio: 'Dermatologist with expertise in skin cancer detection and cosmetic procedures.',
        availability_start: '10:00:00',
        availability_end: '18:00:00',
        working_days: ['monday', 'tuesday', 'thursday', 'friday', 'saturday'],
        rating: 4.9
      },
      {
        user_id: doctorUsers[2].user_id,
        specialization: 'Pediatrics',
        hospital: 'Children\'s Medical Center',
        qualification: 'MD, Board Certified Pediatrician',
        experience_years: 12,
        consultation_fee: 100.00,
        location: 'Chicago, IL',
        bio: 'Pediatrician dedicated to providing comprehensive care for children of all ages.',
        availability_start: '08:00:00',
        availability_end: '16:00:00',
        working_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        rating: 4.7
      }
    ]);

    // Create sample patients
    const patientUsers = await User.bulkCreate([
      {
        name: 'John Smith',
        email: 'john.smith@email.com',
        password: 'patient123',
        role: 'patient',
        phone: '+1234567894',
        is_verified: true
      },
      {
        name: 'Jane Doe',
        email: 'jane.doe@email.com',
        password: 'patient123',
        role: 'patient',
        phone: '+1234567895',
        is_verified: true
      }
    ], { individualHooks: true });

    // Create patient profiles
    await Patient.bulkCreate([
      {
        user_id: patientUsers[0].user_id,
        date_of_birth: '1985-05-15',
        gender: 'male',
        blood_type: 'A+',
        address: '123 Main St, New York, NY 10001',
        emergency_contact: 'Mary Smith',
        emergency_phone: '+1234567896'
      },
      {
        user_id: patientUsers[1].user_id,
        date_of_birth: '1990-08-22',
        gender: 'female',
        blood_type: 'O-',
        address: '456 Oak Ave, Los Angeles, CA 90210',
        emergency_contact: 'Bob Doe',
        emergency_phone: '+1234567897'
      }
    ]);

    console.log('Sample data seeded successfully!');
    
    console.log('\n=== Login Credentials ===');
    console.log('Admin: admin@doctorbooking.com / admin123');
    console.log('Doctor 1: sarah.johnson@hospital.com / doctor123');
    console.log('Doctor 2: michael.chen@hospital.com / doctor123');
    console.log('Doctor 3: emily.davis@hospital.com / doctor123');
    console.log('Patient 1: john.smith@email.com / patient123');
    console.log('Patient 2: jane.doe@email.com / patient123');
    
  } catch (error) {
    console.error('Error seeding data:', error);
  }
};

// Run seeder if called directly
if (require.main === module) {
  const { sequelize } = require('../models');
  sequelize.authenticate()
    .then(() => sequelize.sync({ force: true }))
    .then(() => seedData())
    .then(() => process.exit(0))
    .catch(error => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

module.exports = seedData;