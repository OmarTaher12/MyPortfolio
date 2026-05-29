const Contact = require("../models/Contact");
const Analytics = require("../models/Analytics");
const { sendContactNotification } = require("../services/emailService");

// @route POST /api/contacts — public
const createContact = async (req, res) => {
  const contact = await Contact.create(req.body);

  // Track contact request in analytics
  await Analytics.create({
    eventType: "contact_request",
    path: "/contact",
    visitorId: req.body.visitorId || "anonymous",
    device: req.body.device || "unknown",
    browser: req.body.browser || "unknown",
    source: req.body.source || "direct",
  }).catch(() => {});

  let emailResult = { sent: false };
  try {
    emailResult = await sendContactNotification(contact);
    if (emailResult.sent) {
      contact.emailSent = true;
      await contact.save();
    }
  } catch (err) {
    console.error("Email send failed:", err.message);
  }

  res.status(201).json({
    success: true,
    data: contact,
    emailSent: emailResult.sent,
  });
};

// @route GET /api/contacts — protected
const getContacts = async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { service: { $regex: search, $options: "i" } },
    ];
  }

  const contacts = await Contact.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: contacts.length,
    data: contacts,
  });
};

// @route GET /api/contacts/:id
const getContact = async (req, res) => {
  const contact = await Contact.findById(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error("Message not found");
  }
  res.status(200).json({ success: true, data: contact });
};

// @route PATCH /api/contacts/:id
const updateContactStatus = async (req, res) => {
  const contact = await Contact.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!contact) {
    res.status(404);
    throw new Error("Message not found");
  }
  res.status(200).json({ success: true, data: contact });
};

// @route DELETE /api/contacts/:id
const deleteContact = async (req, res) => {
  const contact = await Contact.findByIdAndDelete(req.params.id);
  if (!contact) {
    res.status(404);
    throw new Error("Message not found");
  }
  res.status(200).json({ success: true, message: "Message deleted" });
};

module.exports = {
  createContact,
  getContacts,
  getContact,
  updateContactStatus,
  deleteContact,
};
