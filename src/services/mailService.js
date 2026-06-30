const nodemailer = require("nodemailer");
const { MAIL_FROM, SMTP_HOST, SMTP_PASS, SMTP_PORT, SMTP_USER } = require("../config/env");

function hasSmtpConfig() {
  return Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);
}

async function sendVerificationCode(email, code) {
  if (!hasSmtpConfig()) {
    const error = new Error("Email sending is not configured. Add SMTP settings to .env.");
    error.code = "SMTP_NOT_CONFIGURED";
    throw error;
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: MAIL_FROM,
    to: email,
    subject: "Your BlogSpace verification code",
    text: `Your BlogSpace verification code is: ${code}. It expires in 10 minutes.`,
    html: `<p>Your BlogSpace verification code is:</p><h2>${code}</h2><p>It expires in 10 minutes.</p>`
  });

  return { sent: true };
}

module.exports = { sendVerificationCode };
