# Sumit - Portfolio Website

A modern, premium portfolio website with Node.js/Express/MongoDB backend.

## Features

- **Frontend**: Responsive design with advanced animations, dark/light mode
- **Backend**: RESTful API with Express.js
- **Database**: MongoDB for storing contacts, visitors, and projects
- **Analytics**: Visitor tracking and statistics
- **Contact Form**: Messages stored in database with email notifications

## Project Structure

\`\`\`
portfolio/
├── public/ # Frontend files (served by Express)
│ ├── index.html
│ ├── style.css
│ └── script.js
├── server/ # Backend files
│ ├── server.js # Main Express server
│ ├── models/ # MongoDB models
│ │ ├── Contact.js
│ │ ├── Visitor.js
│ │ └── Project.js
│ ├── routes/ # API routes
│ │ ├── contact.js
│ │ ├── visitors.js
│ │ └── projects.js
│ ├── utils/
│ │ └── email.js # Email utility
│ ├── seed.js # Database seeder
│ ├── package.json
│ └── .env.example
└── README.md
\`\`\`

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- MongoDB installed locally OR MongoDB Atlas account
- Git

### Step 1: Clone & Install

\`\`\`bash

# Navigate to server folder

cd server

# Install dependencies

npm install
\`\`\`

### Step 2: Configure Environment

\`\`\`bash

# Copy environment template

cp .env.example .env

# Edit .env with your values

nano .env # or use any text editor
\`\`\`

**Required Environment Variables:**

\`\`\`env

# Server

PORT=5000
NODE_ENV=development

# MongoDB (choose one)

# Local MongoDB:

MONGODB_URI=mongodb://localhost:27017/portfolio

# MongoDB Atlas:

MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/portfolio

# Admin key (generate a secure random string)

ADMIN_KEY=your-super-secret-admin-key

# Email (optional - for contact notifications)

GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-16-char-app-password
\`\`\`

### Step 3: Setup MongoDB

**Option A: Local MongoDB**

\`\`\`bash

# Install MongoDB Community Edition

# macOS:

brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Ubuntu:

sudo apt install mongodb
sudo systemctl start mongodb

# Windows: Download from mongodb.com

\`\`\`

**Option B: MongoDB Atlas (Cloud - Free Tier)**

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create free account
3. Create a cluster (free M0 tier)
4. Click "Connect" > "Connect your application"
5. Copy connection string to `.env`

### Step 4: Move Frontend Files

\`\`\`bash

# Create public folder in server directory

mkdir -p server/public

# Move frontend files

mv index.html server/public/
mv style.css server/public/
mv script.js server/public/
\`\`\`

### Step 5: Seed Database (Optional)

\`\`\`bash
cd server
npm run seed
\`\`\`

### Step 6: Start Server

\`\`\`bash

# Development (with auto-reload)

npm run dev

# Production

npm start
\`\`\`

Server runs at: `http://localhost:5000`

## API Endpoints

### Public Endpoints

| Method | Endpoint              | Description         |
| ------ | --------------------- | ------------------- |
| GET    | `/api`                | API info            |
| GET    | `/api/health`         | Health check        |
| POST   | `/api/contact`        | Submit contact form |
| GET    | `/api/projects`       | Get all projects    |
| GET    | `/api/projects/:slug` | Get single project  |
| POST   | `/api/visitors/track` | Track page view     |
| GET    | `/api/visitors/count` | Get visitor count   |

### Admin Endpoints (requires `x-admin-key` header)

| Method | Endpoint              | Description           |
| ------ | --------------------- | --------------------- |
| GET    | `/api/contact`        | Get all messages      |
| PATCH  | `/api/contact/:id`    | Update message status |
| DELETE | `/api/contact/:id`    | Delete message        |
| GET    | `/api/visitors/stats` | Get visitor analytics |
| POST   | `/api/projects`       | Create project        |
| PUT    | `/api/projects/:id`   | Update project        |
| DELETE | `/api/projects/:id`   | Delete project        |

### Example API Calls

\`\`\`bash

# Submit contact form

curl -X POST http://localhost:5000/api/contact \
 -H "Content-Type: application/json" \
 -d '{"name":"John","email":"john@example.com","message":"Hello!"}'

# Get projects

curl http://localhost:5000/api/projects

# Get messages (admin)

curl http://localhost:5000/api/contact \

# Get visitor stats (admin)

curl http://localhost:5000/api/visitors/stats \
\`\`\`

## Deployment

### Deploy to Render (Free)

1. Push code to GitHub
2. Go to [render.com](https://render.com)
3. Create "Web Service"
4. Connect GitHub repo
5. Configure:
   - Build Command: `cd server && npm install`
   - Start Command: `cd server && npm start`
6. Add environment variables
7. Deploy!

### Deploy to Railway

\`\`\`bash

# Install Railway CLI

npm install -g @railway/cli

# Login and deploy

railway login
railway init
railway up
\`\`\`

### Deploy to Vercel (Serverless)

Note: Requires converting to serverless functions.

## Gmail App Password Setup

For email notifications:

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Step Verification
3. Go to App Passwords
4. Generate password for "Mail"
5. Copy 16-character password to `.env`

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose
- **Security**: Helmet, Rate Limiting, CORS
- **Email**: Nodemailer

## Author

**Sumit** - MERN Stack Developer

- Email: sk6306210@gmail.com
- GitHub: [github.com/Sumit1003](https://github.com/Sumit1003)
- Phone: +91 8053104059

## License

MIT License
