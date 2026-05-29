const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    service: {
      type: String,
      trim: true,
      default: "",
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: 3000,
    },
    budget: {
      type: String,
      trim: true,
      default: "",
    },
    projectType: { type: String, trim: true, default: "" },
    timeline: { type: String, trim: true, default: "" },
    referenceLink: { type: String, trim: true, default: "" },
    source: {
      type: String,
      enum: ["hire_modal", "contact", "booking"],
      default: "hire_modal",
    },
    status: {
      type: String,
      enum: ["new", "read", "replied", "archived"],
      default: "new",
    },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

contactSchema.index({ createdAt: -1 });
contactSchema.index({ status: 1 });

module.exports = mongoose.model("Contact", contactSchema);
