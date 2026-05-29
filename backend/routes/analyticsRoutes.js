const express = require("express");
const { trackEvent, getDashboardAnalytics } = require("../controllers/analyticsController");
const { protect } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/track", asyncHandler(trackEvent));
router.get("/dashboard", protect, asyncHandler(getDashboardAnalytics));

module.exports = router;
