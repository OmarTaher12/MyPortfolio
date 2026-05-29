const express = require("express");
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.get("/", asyncHandler(getProjects));
router.get("/:id", asyncHandler(getProject));
router.post("/", protect, asyncHandler(createProject));
router.put("/:id", protect, asyncHandler(updateProject));
router.delete("/:id", protect, asyncHandler(deleteProject));

module.exports = router;
