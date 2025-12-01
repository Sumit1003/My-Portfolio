// ============================================
// Visitor Analytics Model
// ============================================

import mongoose from "mongoose";

const visitorSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },
    ipAddress: {
      type: String,
      trim: true,
    },
    userAgent: {
      type: String,
      trim: true,
    },
    referrer: {
      type: String,
      trim: true,
    },
    device: {
      type: String,
      enum: ["desktop", "tablet", "mobile", "unknown"],
      default: "unknown",
    },
    browser: {
      type: String,
      trim: true,
    },
    os: {
      type: String,
      trim: true,
    },
    country: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    pageViews: [
      {
        page: String,
        timestamp: { type: Date, default: Date.now },
        timeSpent: Number, // in seconds
      },
    ],
    totalTimeSpent: {
      type: Number,
      default: 0,
    },
    firstVisit: {
      type: Date,
      default: Date.now,
    },
    lastVisit: {
      type: Date,
      default: Date.now,
    },
    visitCount: {
      type: Number,
      default: 1,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for analytics queries
visitorSchema.index({ createdAt: -1 });
visitorSchema.index({ device: 1 });
visitorSchema.index({ country: 1 });

const Visitor = mongoose.model("Visitor", visitorSchema);

export default Visitor;
