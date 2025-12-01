// ============================================
// Email Utility (using Nodemailer)
// ============================================

import nodemailer from "nodemailer";

// Create transporter based on environment
const createTransporter = () => {
  // For production, use SMTP service like Gmail, SendGrid, etc.
  if (process.env.EMAIL_HOST) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }

  // For Gmail
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
  }

  // Return null if no email config
  return null;
};

export const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = createTransporter();

  if (!transporter) {
    throw new Error("Email service not configured");
  }

  const mailOptions = {
    from:
      process.env.EMAIL_FROM ||
      process.env.GMAIL_USER ||
      "noreply@portfolio.com",
    to,
    subject,
    text,
    html,
  };

  const info = await transporter.sendMail(mailOptions);
  return info;
};

export default { sendEmail };
