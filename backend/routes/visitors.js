// ============================================
// Visitor Analytics Routes
// ============================================

import express from "express";
import Visitor from "../models/Visitor.js";
import { v4 as uuidv4 } from "uuid";

const router = express.Router();

// ============================================
// Helper: Parse User Agent
// ============================================
function parseUserAgent(userAgent) {
  const ua = userAgent?.toLowerCase() || "";

  let device = "desktop";
  if (/mobile|android|iphone|ipad|tablet/i.test(ua)) {
    device = /ipad|tablet/i.test(ua) ? "tablet" : "mobile";
  }

  let browser = "unknown";
  if (ua.includes("chrome") && !ua.includes("edg")) browser = "Chrome";
  else if (ua.includes("firefox")) browser = "Firefox";
  else if (ua.includes("safari") && !ua.includes("chrome")) browser = "Safari";
  else if (ua.includes("edg")) browser = "Edge";
  else if (ua.includes("opera") || ua.includes("opr")) browser = "Opera";

  let os = "unknown";
  if (ua.includes("windows")) os = "Windows";
  else if (ua.includes("mac")) os = "macOS";
  else if (ua.includes("linux")) os = "Linux";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS";

  return { device, browser, os };
}

// ============================================
// POST /api/visitors/track - Track page view
// ============================================
router.post("/track", async (req, res) => {
  try {
    const { sessionId, page, timeSpent } = req.body;
    const ipAddress =
      req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const userAgent = req.headers["user-agent"];
    const referrer = req.headers["referer"] || "";

    const { device, browser, os } = parseUserAgent(userAgent);

    // Use provided sessionId or generate new one
    const visitorSessionId = sessionId || uuidv4();

    // Find existing visitor or create new
    let visitor = await Visitor.findOne({ sessionId: visitorSessionId });

    if (visitor) {
      // Update existing visitor
      visitor.lastVisit = new Date();
      visitor.visitCount += 1;
      if (page) {
        visitor.pageViews.push({ page, timeSpent: timeSpent || 0 });
      }
      if (timeSpent) {
        visitor.totalTimeSpent += timeSpent;
      }
      await visitor.save();
    } else {
      // Create new visitor
      visitor = await Visitor.create({
        sessionId: visitorSessionId,
        ipAddress,
        userAgent,
        referrer,
        device,
        browser,
        os,
        pageViews: page ? [{ page, timeSpent: timeSpent || 0 }] : [],
      });
    }

    res.status(200).json({
      success: true,
      sessionId: visitorSessionId,
    });
  } catch (error) {
    console.error("Track visitor error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to track visitor",
    });
  }
});

// ============================================
// GET /api/visitors/stats - Get visitor statistics
// ============================================
router.get("/stats", async (req, res) => {
  try {
    // const adminKey = req.headers["x-admin-key"]
    if (adminKey !== process.env.ADMIN_KEY) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { period = "30d" } = req.query;

    // Calculate date range
    const days = Number.parseInt(period) || 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Total visitors
    const totalVisitors = await Visitor.countDocuments({
      createdAt: { $gte: startDate },
    });

    // Device breakdown
    const deviceStats = await Visitor.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: "$device", count: { $sum: 1 } } },
    ]);

    // Browser breakdown
    const browserStats = await Visitor.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $group: { _id: "$browser", count: { $sum: 1 } } },
    ]);

    // Daily visitors
    const dailyVisitors = await Visitor.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Most visited pages
    const pageStats = await Visitor.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      { $unwind: "$pageViews" },
      { $group: { _id: "$pageViews.page", views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 10 },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalVisitors,
        deviceStats,
        browserStats,
        dailyVisitors,
        pageStats,
        period: `${days} days`,
      },
    });
  } catch (error) {
    console.error("Get visitor stats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch visitor stats",
    });
  }
});

// ============================================
// GET /api/visitors/count - Public visitor count
// ============================================
router.get("/count", async (req, res) => {
  try {
    const totalVisitors = await Visitor.countDocuments();

    res.status(200).json({
      success: true,
      count: totalVisitors,
    });
  } catch (error) {
    console.error("Get visitor count error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch visitor count",
    });
  }
});

export default router;
