// ============================================
// Contact Routes
// ============================================

import express from "express";
import Contact from "../models/Contact.js";
import { sendEmail } from "../utils/email.js";

const router = express.Router();

// ============================================
// ============================================
router.post("/auth", async (req, res) => {
  try {
    const { adminKey } = req.body;

    if (!adminKey) {
      return res.status(400).json({
        success: false,
        message: "Admin key is required",
      });
    }

    // Verify admin key
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin key",
      });
    }

    // Return success with a simple token (the admin key itself for simplicity)
    res.status(200).json({
      success: true,
      message: "Authentication successful",
      token: adminKey,
    });
  } catch (error) {
    console.error("Auth error:", error);
    res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
});

// ============================================
// ============================================
router.get("/stats", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace("Bearer ", "");

    if (token !== process.env.ADMIN_KEY) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const total = await Contact.countDocuments();
    const pending = await Contact.countDocuments({ status: "pending" });
    const seen = await Contact.countDocuments({ status: "seen" });
    const replied = await Contact.countDocuments({ status: "replied" });

    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        seen,
        replied,
      },
    });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stats",
    });
  }
});

// ============================================
// POST /api/contact - Submit contact form
// ============================================
router.post("/", async (req, res) => {
  try {
    const { name, email, message, subject } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and message",
      });
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    // Get client info
    const ipAddress =
      req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const userAgent = req.headers["user-agent"];

    // Create contact entry
    const contact = await Contact.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      message: message.trim(),
      subject: subject?.trim() || "Portfolio Contact",
      ipAddress,
      userAgent,
    });

    // Send email notification (optional - requires email config)
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL || "sk6306210@gmail.com",
        subject: `New Portfolio Contact: ${subject || "General Inquiry"}`,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
          <hr>
          <p><small>Submitted at: ${new Date().toLocaleString()}</small></p>
        `,
      });
    } catch (emailError) {
      console.log("Email notification skipped:", emailError.message);
    }

    res.status(201).json({
      success: true,
      message: "Message sent successfully! I'll get back to you soon.",
      data: {
        id: contact._id,
        name: contact.name,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    console.error("Contact submission error:", error);

    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(". "),
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to send message. Please try again later.",
    });
  }
});

// ============================================
// ============================================
const verifyAuth = (req) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace("Bearer ", "");
  return token === process.env.ADMIN_KEY;
};

// ============================================
// GET /api/contact - Get all messages (admin)
// ============================================
router.get("/", async (req, res) => {
  try {
    if (!verifyAuth(req)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const {
      page = 1,
      limit = 20,
      status,
      search,
      startDate,
      endDate,
    } = req.query;

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { message: { $regex: search, $options: "i" } },
      ];
    }
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate + "T23:59:59.999Z");
    }

    const messages = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number.parseInt(limit));

    const total = await Contact.countDocuments(query);

    res.status(200).json({
      success: true,
      data: messages,
      pagination: {
        current: Number.parseInt(page),
        pages: Math.ceil(total / limit) || 1,
        total,
      },
    });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch messages",
    });
  }
});

// ============================================
// ============================================
router.get("/:id", async (req, res) => {
  try {
    if (!verifyAuth(req)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const message = await Contact.findById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error) {
    console.error("Get message error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch message",
    });
  }
});

// ============================================
// PATCH /api/contact/:id - Update message status
// ============================================
router.patch("/:id", async (req, res) => {
  try {
    if (!verifyAuth(req)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { status } = req.body;

    const message = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true },
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error) {
    console.error("Update message error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update message",
    });
  }
});

// ============================================
// ============================================
router.post("/:id/reply", async (req, res) => {
  try {
    if (!verifyAuth(req)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { replyMessage } = req.body;

    if (!replyMessage || !replyMessage.trim()) {
      return res.status(400).json({
        success: false,
        message: "Reply message is required",
      });
    }

    const contact = await Contact.findById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    // Send reply email
    try {
      await sendEmail({
        to: contact.email,
        subject: `Re: ${contact.subject || "Your message to Sumit"}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #00d4ff;">Hello ${contact.name}!</h2>
            <p>Thank you for reaching out. Here's my response:</p>
            <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
              ${replyMessage.replace(/\n/g, "<br>")}
            </div>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="color: #666; font-size: 14px;">
              <strong>Your original message:</strong><br>
              ${contact.message}
            </p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="color: #888; font-size: 12px;">
              Best regards,<br>
              Sumit - MERN Stack Developer<br>
              <a href="https://sumit-portfolio.com" style="color: #00d4ff;">Portfolio</a>
            </p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error("Failed to send reply email:", emailError);
      return res.status(500).json({
        success: false,
        message: "Failed to send email. Check your email configuration.",
      });
    }

    // Update status to replied
    contact.status = "replied";
    contact.repliedAt = new Date();
    contact.replyMessage = replyMessage.trim();
    await contact.save();

    res.status(200).json({
      success: true,
      message: "Reply sent successfully!",
      data: contact,
    });
  } catch (error) {
    console.error("Reply error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send reply",
    });
  }
});

// ============================================
// DELETE /api/contact/:id - Delete message
// ============================================
router.delete("/:id", async (req, res) => {
  try {
    if (!verifyAuth(req)) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const message = await Contact.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete message",
    });
  }
});

export default router;
