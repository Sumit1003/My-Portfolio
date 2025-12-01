// ============================================
// Project Model
// ============================================

import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },

    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      maxlength: [500, "Description cannot exceed 500 characters"],
    },

    longDescription: {
      type: String,
      maxlength: [2000, "Long description cannot exceed 2000 characters"],
    },

    image: {
      type: String,
      trim: true,
    },

    techStack: [{ type: String, trim: true }],
    features: [{ type: String, trim: true }],

    liveUrl: { type: String, trim: true },
    githubUrl: { type: String, trim: true },

    category: {
      type: String,
      enum: ["fullstack", "frontend", "backend", "mobile", "other"],
      default: "fullstack",
    },

    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },

    status: {
      type: String,
      enum: ["active", "archived", "draft"],
      default: "active",
    },

    views: { type: Number, default: 0 },
  },
  { timestamps: true },
);

// Slug generation for save()
projectSchema.pre("save", function (next) {
  if (this.isModified("title") || !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  next();
});

// FIXED: Slug generation for insertMany operations
projectSchema.pre("insertMany", function (next, docs) {
  // Handle both single document and array cases
  const documents = Array.isArray(docs) ? docs : [docs];

  documents.forEach((doc) => {
    if (!doc.slug && doc.title) {
      doc.slug = doc.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }
  });

  next();
});

// Indexes
projectSchema.index({ featured: 1, order: 1 });
projectSchema.index({ status: 1 });

const Project = mongoose.model("Project", projectSchema);

export default Project;
