// ============================================
// Projects Routes
// ============================================

import express from "express";
import Project from "../models/Project.js";

const router = express.Router();

// ============================================
// GET /api/projects - Get all projects
// ============================================
router.get("/", async (req, res) => {
  try {
    const { category, featured, status = "active" } = req.query;

    const query = { status };
    if (category) query.category = category;
    if (featured === "true") query.featured = true;

    const projects = await Project.find(query).sort({
      featured: -1,
      order: 1,
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
});

// ============================================
// GET /api/projects/:slug - Get single project
// ============================================
router.get("/:slug", async (req, res) => {
  try {
    const project = await Project.findOne({
      slug: req.params.slug,
      status: "active",
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Increment view count
    project.views += 1;
    await project.save();

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
});

// ============================================
// POST /api/projects - Create project (admin)
// ============================================
router.post("/", async (req, res) => {
  try {
    // const adminKey = req.headers["x-admin-key"]
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const project = await Project.create(req.body);

    res.status(201).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Create project error:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(". "),
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
});

// ============================================
// PUT /api/projects/:id - Update project (admin)
// ============================================
router.put("/:id", async (req, res) => {
  try {
    // const adminKey = req.headers["x-admin-key"]
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Update project error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
});

// ============================================
// DELETE /api/projects/:id - Delete project (admin)
// ============================================
router.delete("/:id", async (req, res) => {
  try {
    // const adminKey = req.headers["x-admin-key"]
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
});

export default router;
