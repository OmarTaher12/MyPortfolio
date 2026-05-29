const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      enum: ["page_view", "project_view", "contact_request"],
      index: true,
    },
    path: { type: String, default: "/" },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      default: null,
    },
    projectTitle: { type: String, default: "" },
    visitorId: { type: String, required: true, index: true },
    device: { type: String, default: "unknown" },
    browser: { type: String, default: "unknown" },
    source: { type: String, default: "direct" },
    referrer: { type: String, default: "" },
    userAgent: { type: String, default: "" },
    ip: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

analyticsSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Analytics", analyticsSchema);
