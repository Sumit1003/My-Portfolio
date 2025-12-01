// ============================================
// Database Seed Script
// Adds initial projects to the database
// ============================================

import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Project from "./models/Project.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, ".env") });

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sumit-portfolio";

// Debug: Check if env loaded
console.log("📁 Loading .env from:", join(__dirname, ".env"));
console.log("🔗 MONGODB_URI:", MONGODB_URI);

const projects = [
  {
    title: "Movian",
    description:
      "A production-grade movie discovery platform with secure login/signup, JWT + cookies, and role-based admin dashboard.",
    longDescription:
      "Implemented watchlist, favorites, history, comment system, and content moderation. Integrated trailers, posters, and search using multiple APIs. Smooth UI with Framer Motion animations and optimized rendering.",
    techStack: [
      "React.js",
      "Vite",
      "Node.js",
      "Express",
      "MongoDB",
      "Framer Motion",
    ],
    features: [
      "JWT Authentication",
      "Admin Dashboard",
      "Watchlist & Favorites",
      "Comment System",
    ],
    liveUrl: "https://movian.onrender.com",
    githubUrl: "https://github.com/Sumit1003/movian",
    category: "fullstack",
    featured: true,
    order: 1,
  },
  {
    title: "Z-Music Player",
    description:
      "Spotify-like music streaming experience with playlists, song browsing & management.",
    longDescription:
      "A comprehensive music streaming application with clean UI and optimized API endpoints. Features include playlist management, music discovery, and seamless playback experience.",
    techStack: [
      "React.js",
      "Vite",
      "Node.js",
      "Express.js",
      "MongoDB",
      "Tailwind CSS",
    ],
    features: [
      "Music Streaming",
      "Playlist Management",
      "Song Browsing",
      "Clean UI",
    ],
    liveUrl: "https://zify.onrender.com",
    githubUrl: "https://github.com/Sumit1003/ZMusic-Player",
    category: "fullstack",
    featured: true,
    order: 2,
  },
  {
    title: "Text2Art",
    description:
      "An AI-powered text-to-image generator that converts user prompts into stunning images using external AI image APIs.",
    longDescription:
      "Converts user text prompts into AI-generated images using external image APIs. Includes secure authentication, responsive UI, and real-time rendering.",
    techStack: ["MERN Stack", "Tailwind CSS", "AI APIs", "Render"],
    features: [
      "AI Image Generation",
      "Secure Authentication",
      "Real-time Rendering",
      "Responsive UI",
    ],
    liveUrl: "https://text2art1.onrender.com",
    githubUrl: "https://github.com/Sumit1003/Text2Art",
    category: "fullstack",
    featured: true,
    order: 3,
  },
  {
    title: "TaskSphere",
    description:
      "A real-time task management system with authentication, task CRUD operations, and team collaboration features.",
    longDescription:
      "Built dashboard UI with sorting, filtering, and smooth interactions. Features include real-time updates, team collaboration, and comprehensive task management.",
    techStack: ["React.js", "Node.js", "Express", "MongoDB"],
    features: [
      "Real-time Task Management",
      "Team Collaboration",
      "Sorting & Filtering",
      "Smooth Interactions",
    ],
    liveUrl: "https://tasksphere-z2d1.onrender.com",
    githubUrl: "https://github.com/Sumit1003/TaskSphere",
    category: "fullstack",
    featured: true,
    order: 4,
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing projects
    await Project.deleteMany({});
    console.log("🗑️ Cleared existing projects");

    // Insert new projects
    const createdProjects = await Project.insertMany(projects);
    console.log(`✅ Added ${createdProjects.length} projects`);

    // Display created projects
    createdProjects.forEach((p) => {
      console.log(`   - ${p.title} (${p.slug})`);
    });

    console.log("\n🎉 Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seed error:", error);
    console.log(`
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    💡 Make sure MongoDB is running locally!
    
    Windows: Open Services > MongoDB Server > Start
    Or run: mongod --dbpath="C:\\data\\db"
    
    Download MongoDB: https://www.mongodb.com/try/download/community
    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `);
    process.exit(1);
  }
};

seedDatabase();
