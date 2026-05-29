const express = require("express");
const { login, getMe, updatePassword } = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/login", asyncHandler(login));
router.get("/me", protect, asyncHandler(getMe));
router.put("/password", protect, asyncHandler(updatePassword));

module.exports = router;
