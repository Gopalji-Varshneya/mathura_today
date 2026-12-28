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
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

async function sendEmail(message) {
  const fromAddress = process.env.SMTP_USER;
  const info = await getEmailTransport().sendMail({
    from: `"Mathura Today Newsroom" <${fromAddress}>`,
    replyTo: fromAddress,
    headers: {
      'X-Auto-Response-Suppress': 'All',
    },
    ...message,
  });
  if (Array.isArray(info.rejected) && info.rejected.length > 0) {
    throw new AppError(502, 'Email recipient was rejected by the mail server.', 'EMAIL_DELIVERY_FAILED');
  }
  console.log(`Email accepted for ${message.to}: ${info.response}`);
  return info;
}

async function sendRegistrationOtp(email, otp) {
  await sendEmail({
    to: email,
    subject: 'Mathura Today - Email Verification Code',
    text: [
      'Hello,',
      '',
      'You requested an email verification code to register on Mathura Today.',
      '',
      `Verification Code: ${otp}`,
      'Valid for: 10 minutes',
      '',
      'If you did not initiate this request, you can safely ignore this message.',
      '',
      'Regards,',
      'Mathura Today Newsroom',
    ].join('\n'),
    html: `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#f5f5f4;font-family:Arial,Helvetica,sans-serif;color:#252525;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #e5e2da;border-radius:8px;overflow:hidden;">
      <tr>
        <td style="background:#c62828;padding:16px 24px;color:#ffffff;font-size:18px;font-weight:700;">
          Mathura Today
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 12px;font-size:15px;line-height:1.5;">Hello,</p>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4a4a4a;">
            Use the verification code below to complete your registration on Mathura Today. This code is valid for 10 minutes.
          </p>
          <div style="margin:16px 0;padding:14px 18px;background:#fafaf8;border:1px solid #e5e2da;border-radius:6px;text-align:center;font-size:24px;font-weight:700;letter-spacing:4px;color:#c62828;">
            ${otp}
          </div>
          <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:#6b6b6b;">
            If you did not request this verification code, please ignore this email.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`,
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
