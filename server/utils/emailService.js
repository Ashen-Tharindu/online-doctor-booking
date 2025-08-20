const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async sendAppointmentConfirmation(email, appointmentData) {
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@doctorbooking.com',
      to: email,
      subject: 'Appointment Confirmation',
      html: `
        <h2>Appointment Confirmed</h2>
        <p>Dear ${appointmentData.patientName},</p>
        <p>Your appointment has been confirmed with the following details:</p>
        <ul>
          <li><strong>Doctor:</strong> ${appointmentData.doctorName}</li>
          <li><strong>Date:</strong> ${appointmentData.date}</li>
          <li><strong>Time:</strong> ${appointmentData.time}</li>
        </ul>
        <p>Please arrive 15 minutes early for your appointment.</p>
        <p>Thank you for choosing our service!</p>
      `
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log('Confirmation email sent successfully');
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }

  async sendAppointmentCancellation(appointment) {
    console.log('Cancellation email would be sent for appointment:', appointment.appointment_id);
  }

  async sendAppointmentReminder(appointment) {
    console.log('Reminder email would be sent for appointment:', appointment.appointment_id);
  }
}

module.exports = new EmailService();
