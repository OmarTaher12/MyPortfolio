const mongoose = require("mongoose");

const urlValidator = {
  validator(value) {
    if (!value) return true;
    return /^https?:\/\/.+/i.test(value);
  },
  message: "{VALUE} is not a valid URL",
};

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [120, "Title cannot exceed 120 characters"],
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },
    image: {
      type: String,
      required: [true, "Project image is required"],
      trim: true,
    },
    githubLink: {
      type: String,
      trim: true,
      validate: urlValidator,
    },
    liveLink: {
      type: String,
      trim: true,
      validate: urlValidator,
    },
    technologies: {
      type: [String],
      default: [],
      validate: {
        validator(techs) {
          return techs.every((tech) => typeof tech === "string" && tech.trim().length > 0);
        },
        message: "Technologies must be non-empty strings",
      },
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

projectSchema.index({ createdAt: -1 });

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
