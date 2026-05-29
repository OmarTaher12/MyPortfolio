const nodemailer = require("nodemailer");
const { buildContactEmailHtml } = require("../utils/emailTemplate");

let transporter;

const getTransporter = () => {
  if (transporter) return transporter;

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter;
};

const sendContactNotification = async (contact) => {
  const transport = getTransporter();
  const notifyTo = process.env.EMAIL_TO || process.env.EMAIL_USER;

  if (!transport || !notifyTo) {
    console.warn("Email not configured — skipping notification");
    return { sent: false, reason: "Email not configured" };
  }

  const info = await transport.sendMail({
    from: `"Portfolio" <${process.env.EMAIL_USER}>`,
    to: notifyTo,
    replyTo: contact.email,
    subject: `New inquiry from ${contact.name} — ${contact.service || "Portfolio"}`,
    html: buildContactEmailHtml(contact),
    text: `
New portfolio inquiry
Name: ${contact.name}
Email: ${contact.email}
Phone: ${contact.phone}
Service: ${contact.service}
Budget: ${contact.budget}
Message: ${contact.message}
    `.trim(),
  });

  return { sent: true, messageId: info.messageId };
};

module.exports = { sendContactNotification, getTransporter };
