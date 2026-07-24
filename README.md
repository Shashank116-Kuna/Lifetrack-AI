# LifeTrack AI — Personal AI Productivity & Learning Assistant

**LifeTrack AI** is a production-ready, AI-powered productivity assistant designed to help students, developers, and professionals manage tasks, summarize notes, generate study plans, deconstruct complex goals, and auto-schedule daily timeblocks using streaming LLMs.

---

## 🚀 Key Features

* 💬 **AI Assistant (Streaming Chat)**: Real-time SSE streaming conversations with system context memory powered by Gemini 3.6 Flash.
* ⚡ **Task Generator**: Converts broad project ideas or complex initiatives into itemized, prioritized task lists with estimated durations.
* 📚 **AI Study Architect**: Builds custom active recall study roadmaps, Leitner flashcard sets, and exam preparation tactics.
* 📝 **Note & Transcript Summarizer**: Synthesizes lectures, research notes, and meeting minutes into executive summaries and action items.
* 🎯 **SMART Goal Breakdown**: Deconstructs quarterly/yearly aspirations into milestones and daily habits.
* 📅 **Chronotype Daily Planner**: Timeblocks your day according to circadian energy windows and Pomodoro rest intervals.
* ⏱️ **Focus Timer (Pomodoro)**: Integrated 25/5 and 50/10 focus timer widget tracking daily focused hours.
* 💡 **Behavioral Productivity Coach**: Science-backed tips on Feynman Technique, Eisenhower Matrix, and Habit Stacking.
* 📱 **Responsive Glassmorphism UI**: Polished dark/light mode toggle with responsive mobile drawer.

---

## 🛠️ Tech Stack

### Frontend
* **React 19** with **TypeScript**
* **Vite** & **TailwindCSS v4**
* **Lucide React Icons** & **Motion/React**
* **React Markdown** & **Remark GFM**

### Backend
* **Node.js** & **Express** (Full-Stack SSE Server)
* **Python 3.11** & **FastAPI** (Optional Python Microservice in `/backend`)
* **Google GenAI SDK** (`@google/genai`)

### Infrastructure & Deployment
* **Docker** & **Docker Compose**
* **AWS App Runner** & **Google Cloud Run**

---

## 📁 Directory Structure

```text
LifeTrack-AI/
├── server.ts                   # Full-Stack Express Server & SSE Gemini API Proxies
├── src/                        # React Frontend Source
│   ├── App.tsx                 # Main Application Layout & State Router
│   ├── main.tsx                # React Entry Point
│   ├── index.css               # Global Tailwind CSS Styles
│   ├── types.ts                # TypeScript Interfaces & Models
│   ├── data/
│   │   └── initialData.ts      # Seed Data & Initial State
│   └── components/
│       ├── Sidebar.tsx         # Responsive Sidebar Navigation
│       ├── Header.tsx          # Top Bar with Quick Actions & Theme Switcher
│       ├── DashboardView.tsx   # Dashboard with Focus Timer & Task List
│       ├── ChatView.tsx        # SSE Streaming AI Chat View
│       ├── GoalPlannerView.tsx # SMART Goal Decomposition View
│       ├── StudyPlannerView.tsx# AI Study Architect & Active Recall View
│       ├── TaskGeneratorView.tsx# Project Task Deconstruction View
│       ├── NoteSummarizerView.tsx# Note & Transcript Synthesis View
│       ├── DailyPlannerView.tsx# Time-Blocking Daily Schedule View
│       └── ProductivityTipsView.tsx# Behavioral Coach & Frameworks
├── backend/                    # Python FastAPI Alternative Service
│   ├── main.py                 # FastAPI Entry Point
│   ├── requirements.txt        # Python Dependencies
│   ├── Dockerfile              # Python Dockerfile
│   └── app/
│       ├── models/             # Pydantic Schemas
│       ├── routes/             # API Endpoints
│       ├── services/           # Gemini AI Service
│       └── utils/              # Settings & Logger
├── Dockerfile                  # Production Multi-Stage Dockerfile
├── docker-compose.yml          # Docker Compose Services Setup
├── .env.example                # Environment Variable Declaration
├── PROMPT_ENGINEERING.md       # Detailed Prompt Engineering Documentation
├── PROJECT_REPORT.md           # Comprehensive Architecture & System Report
└── package.json                # Node Dependencies & Scripts
```

---

## 💻 Local Installation & Setup

### Prerequisites
* **Node.js 20+**
* **npm** or **yarn**
* **GEMINI_API_KEY** (Get your API key from Google AI Studio)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/your-username/LifeTrack-AI.git
cd LifeTrack-AI
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your Gemini API Key in `.env`:
```env
GEMINI_API_KEY="your_gemini_api_key_here"
```

### 3. Run Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 🐳 Docker Deployment

### Run with Docker
```bash
docker build -t lifetrack-ai .
docker run -d -p 3000:3000 -e GEMINI_API_KEY="your_api_key" lifetrack-ai
```

### Run with Docker Compose
```bash
docker-compose up --build -d
```
Access the application at `http://localhost:3000`.

---

## ☁️ AWS App Runner Deployment Guide

### Step 1: Push Container Image to Amazon ECR
```bash
# Login to AWS ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <aws_account_id>.dkr.ecr.us-east-1.amazonaws.com

# Create ECR Repository
aws ecr create-repository --repository-name lifetrack-ai

# Tag and Push
docker tag lifetrack-ai:latest <aws_account_id>.dkr.ecr.us-east-1.amazonaws.com/lifetrack-ai:latest
docker push <aws_account_id>.dkr.ecr.us-east-1.amazonaws.com/lifetrack-ai:latest
```

### Step 2: Create AWS App Runner Service
1. Navigate to **AWS Console -> App Runner -> Create Service**.
2. Select **Container Registry -> Amazon ECR**.
3. Choose repository `lifetrack-ai:latest` and deployment trigger **Automatic**.
4. Configure Service Settings:
   * **Service Name**: `lifetrack-ai-service`
   * **Port**: `3000`
   * **Environment Variables**: Add `GEMINI_API_KEY`
5. Click **Create & Deploy**. Your web application will be live with an AWS HTTPS domain URL!

---

## 📡 Key API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check & API key validation |
| `POST` | `/api/chat/stream` | SSE Streaming AI Assistant Chat |
| `POST` | `/api/study-plan/stream` | SSE Streaming Active Recall Study Planner |
| `POST` | `/api/task-generator/stream` | SSE Streaming Project Task Deconstruct |
| `POST` | `/api/summarizer/stream` | SSE Streaming Note & Transcript Summarizer |
| `POST` | `/api/goal-breakdown/stream` | SSE Streaming SMART Goal Planner |
| `POST` | `/api/daily-schedule/stream` | SSE Streaming Timeblock Schedule Creator |
| `POST` | `/api/productivity-tips/stream` | SSE Streaming Behavioral Productivity Advice |

---

## 📄 License
This project is licensed under the Apache 2.0 License.
