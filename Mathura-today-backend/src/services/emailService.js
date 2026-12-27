const nodemailer = require('nodemailer');
const { AppError } = require('../middleware/errorHandler');

let transporter;

function getEmailTransport() {
  const { SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    throw new AppError(503, 'Email delivery is not configured. Contact the site administrator.', 'EMAIL_NOT_CONFIGURED');
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

function sendEmail(message) {
  return getEmailTransport().sendMail({ from: process.env.SMTP_USER, ...message });
}

async function sendRegistrationOtp(email, otp) {
  await sendEmail({
    to: email,
    subject: 'Your Mathura Today verification code',
    text: `Your Mathura Today registration code is ${otp}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
    html: `<p>Your Mathura Today registration code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px">${otp}</p><p>This code expires in 10 minutes.</p><p>If you did not request this code, you can ignore this email.</p>`,
  });
}

async function sendRoleAcceptedEmail(user) {
  const role = user.role === 'editor' ? 'Editor' : 'Reporter';
  const article = role === 'Editor' ? 'an' : 'a';
  await sendEmail({
    to: user.email,
    subject: `Your Mathura Today ${role} application was accepted`,
    text: `Hello ${user.fullName},\n\nYou have been accepted as ${article} ${role} at Mathura Today. You can now log in with your registered email and password.\n\nMathura Today`,
    html: `<p>Hello ${user.fullName},</p><p>You have been accepted as ${article} <strong>${role}</strong> at Mathura Today.</p><p>You can now log in with your registered email and password.</p><p>Mathura Today</p>`,
  });
}

module.exports = { sendRegistrationOtp, sendRoleAcceptedEmail };
