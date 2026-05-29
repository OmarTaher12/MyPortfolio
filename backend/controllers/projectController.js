const mongoose = require("mongoose");
const Project = require("../models/Project");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Get all projects
// @route   GET /api/projects
const getProjects = async (req, res) => {
  const projects = await Project.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: projects.length,
    data: projects,
  });
};

// @desc    Get single project
// @route   GET /api/projects/:id
const getProject = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error("Invalid project ID");
  }

  const project = await Project.findById(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  res.status(200).json({
    success: true,
    data: project,
  });
};

// @desc    Create project
// @route   POST /api/projects
const createProject = async (req, res) => {
  const project = await Project.create(req.body);

  res.status(201).json({
    success: true,
    data: project,
  });
};

// @desc    Update project
// @route   PUT /api/projects/:id
const updateProject = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error("Invalid project ID");
  }

  const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  res.status(200).json({
    success: true,
    data: project,
  });
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
const deleteProject = async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400);
    throw new Error("Invalid project ID");
  }

  const project = await Project.findByIdAndDelete(req.params.id);

  if (!project) {
    res.status(404);
    throw new Error("Project not found");
  }

  res.status(200).json({
    success: true,
    message: "Project deleted successfully",
    data: project,
  });
};

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
};
