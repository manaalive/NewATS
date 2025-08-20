const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Configure transporter with Gmail SMTP
  // Validate SMTP credentials
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new Error('SMTP credentials not configured in environment variables');
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD
    },
    tls: {
      rejectUnauthorized: false // For testing only
    }
  });

  // Verify SMTP connection with error handling
  try {
    await transporter.verify();
    console.log('SMTP connection verified');
  } catch (error) {
    console.error('SMTP verification failed:', error);
    throw new Error('Failed to connect to email server');
  }

  const mailOptions = {
    from: '"ATS System" <mhds.smtp.vn@gmail.com>',
    to: options.email,
    subject: options.subject,
    html: options.html || options.message
  };

  try {
    console.log('Attempting to send email:', {
      to: mailOptions.to,
      subject: mailOptions.subject,
      time: new Date().toISOString()
    });
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      time: new Date().toISOString()
    });
    return info;
  } catch (error) {
    console.error('Email send failed:', {
      error: error.message,
      stack: error.stack,
      smtpConfig: {
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        user: process.env.SMTP_USER
      },
      time: new Date().toISOString()
    });
    throw error;
  }
};

module.exports = sendEmail;
