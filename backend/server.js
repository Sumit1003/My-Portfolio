// ============================================
// Portfolio Backend Server
// Node.js + Express + MongoDB
// ============================================

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Import routes
import contactRoutes from "./routes/contact.js";
import visitorRoutes from "./routes/visitors.js";
import projectRoutes from "./routes/projects.js";
import adminRoutes from "./routes/adminAuthRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from the same directory as server.js
dotenv.config({ path: join(__dirname, ".env") });

const MONGODB_URI =
  process.env.MONGODB_URI || "MONGODB_URI=mongodb+srv://portfolio_user:Sumit123@cluster1.hmg5yzi.mongodb.net/?appName=Cluster1"; 

// Debug: Check if env variables are loaded
console.log("Loading .env from:", join(__dirname, ".env"));
console.log("MONGODB_URI:", MONGODB_URI);

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// Middleware
// ============================================

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);

// Rate limiting - prevent abuse
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});
app.use("/api/", limiter);

app.use(
  cors({
    origin: true, // Allow all origins
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Admin-Key"],
  }),
);

// Parse JSON bodies
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

app.use(express.static(join(__dirname, "public")));

// ============================================
// Database Connection
// ============================================

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log(`
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    Make sure MongoDB is running locally!
    
    Windows: Open Services > MongoDB Server > Start
    Or run: mongod --dbpath="C:\\data\\db"
    
    Download MongoDB: https://www.mongodb.com/try/download/community
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
    process.exit(1);
  }
};

// ============================================
// API Routes
// ============================================

app.use("/api/contact", contactRoutes);
app.use("/api/visitors", visitorRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/admin", adminRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || "development",
  });
});

// API info endpoint
app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Sumit Portfolio API",
    version: "1.0.0",
    endpoints: {
      contact: "/api/contact",
      visitors: "/api/visitors",
      projects: "/api/projects",
      admin: "/api/admin",
      health: "/api/health",
    },
  });
});

// ============================================
// Serve Frontend for all other routes
// ============================================

app.get("*", (req, res) => {
  res.sendFile(join(__dirname, "public/index.html"));
});

// ============================================
// Error Handling Middleware
// ============================================

// 404 handler for API routes
app.use("/api/*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Error:", err.stack);

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// ============================================
// Start Server
// ============================================

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`
    Portfolio Server Running                
    Local: http://localhost:${PORT}         
    `);
  });
};

startServer();

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

export default app;
