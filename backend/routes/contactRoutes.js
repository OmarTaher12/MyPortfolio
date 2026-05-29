const express = require("express");
const {
  createContact,
  getContacts,
  getContact,
  updateContactStatus,
  deleteContact,
} = require("../controllers/contactController");
const { protect } = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post("/", asyncHandler(createContact));
router.get("/", protect, asyncHandler(getContacts));
router.get("/:id", protect, asyncHandler(getContact));
router.patch("/:id", protect, asyncHandler(updateContactStatus));
router.delete("/:id", protect, asyncHandler(deleteContact));

module.exports = router;
