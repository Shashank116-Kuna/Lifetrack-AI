import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Helper to get initialized GoogleGenAI instance safely
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// System Prompts
const SYSTEM_PROMPTS = {
  chat: `You are LifeTrack AI, an elite personal productivity coach, study mentor, and executive strategist. 
Your tone is encouraging, highly structured, clear, and actionable. 
Use Markdown formatting with tables, bullet points, and bold headers to make your advice effortless to read. 
Focus on actionable steps, time-boxing techniques, cognitive load management, and habits formation.`,

  studyPlan: `You are an expert AI Study Architect and Cognitive Learning Specialist. 
Generate a comprehensive, scientifically optimized study plan based on the user's inputs. 
Include:
1. Executive Learning Roadmap & Timeline
2. Daily/Weekly High-Impact Study Milestones
3. Active Recall & Spaced Repetition Flashcard Prompts
4. Exam/Assessment Preparation Tactics & Common Pitfalls
Format with clean Markdown, clear headings, and structured tables.`,

  taskGenerator: `You are a Project Deconstruction Specialist and Agile Task Architect. 
Given a high-level project or broad goal, break it down into granular, highly actionable tasks. 
For each task specify:
- Task Title
- Priority (High / Medium / Low)
- Estimated Time (minutes)
- Sub-steps / Checkpoints
- Key Deliverable
Provide a JSON block inside markdown or clean Markdown list so users can easily digest it.`,

  summarizer: `You are a Executive Briefing Specialist and Note Synthesizer. 
Summarize the user's provided notes, meeting transcripts, or documents into:
1. Executive Summary (2-3 concise sentences)
2. Core Takeaways (Key bullet points)
3. Action Items with Suggested Owners & Deadlines
4. Q&A / Flashcard Key Terms for quick review.`,

  goalBreakdown: `You are a Goal Optimization Specialist using the SMART & OKR Frameworks. 
Break down the provided long-term or quarterly goal into:
1. Specific Key Results & Metrics
2. Phase-by-Phase Milestones (1 Month, 2 Months, Final Goal)
3. Micro Daily Habits required for consistency
4. Potential Friction Points & Countermeasures.`,

  dailySchedule: `You are a Master Time-Blocking & Chronotype Scheduler. 
Given the user's task list, working hours, and energy preferences, design an optimized daily schedule. 
Include:
- Deep Work Blocks
- Shallow Work & Communication Batches
- Strategic Breaks & Reset Windows
- Time-stamped Hourly Schedule (e.g., 08:00 - 09:30).`,

  productivityTips: `You are a Behavioral Productivity Scientist. 
Provide 3-5 hyper-tailored, science-backed productivity tips, focus strategies, or mindset shifts customized to the user's current challenge or workflow.`
};

// ------------------- API ROUTES -------------------

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    app: "LifeTrack AI",
    version: "1.0.0",
    hasApiKey: !!process.env.GEMINI_API_KEY
  });
});

// SSE Streaming Helper
async function handleStreamRequest(
  req: express.Request,
  res: express.Response,
  systemInstruction: string,
  userPrompt: string
) {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  try {
    const ai = getAiClient();
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    for await (const chunk of responseStream) {
      const text = chunk.text || "";
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    res.write(`data: [DONE]\n\n`);
    res.end();
  } catch (error: any) {
    console.error("Gemini API Streaming Error:", error);
    const errorMessage = error?.message || "An error occurred while generating response.";
    res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
    res.write(`data: [DONE]\n\n`);
    res.end();
  }
}

// AI Chat streaming route
app.post("/api/chat/stream", async (req, res) => {
  const { message, history = [], customContext = "" } = req.body;
  if (!message) {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  let fullPrompt = "";
  if (customContext) {
    fullPrompt += `[User Context/State: ${customContext}]\n\n`;
  }

  if (Array.isArray(history) && history.length > 0) {
    fullPrompt += "Previous Conversation:\n";
    history.slice(-6).forEach((h: { role: string; content: string }) => {
      fullPrompt += `${h.role === "user" ? "User" : "Assistant"}: ${h.content}\n`;
    });
    fullPrompt += "\n";
  }

  fullPrompt += `User: ${message}`;

  await handleStreamRequest(req, res, SYSTEM_PROMPTS.chat, fullPrompt);
});

// Study Planner Streaming Route
app.post("/api/study-plan/stream", async (req, res) => {
  const { subject, timeframe, dailyHours, targetGoal, difficulties } = req.body;
  const prompt = `Subject / Skill: ${subject || "General Study"}
Timeframe: ${timeframe || "4 weeks"}
Daily Hours Available: ${dailyHours || "2 hours"}
Target Goal / Exam: ${targetGoal || "Pass with Distinction"}
Current Pain Points / Weak Areas: ${difficulties || "Time management & Retention"}

Generate a complete structured study roadmap and study plan.`;

  await handleStreamRequest(req, res, SYSTEM_PROMPTS.studyPlan, prompt);
});

// Task Generator Streaming Route
app.post("/api/task-generator/stream", async (req, res) => {
  const { projectTitle, description, deadline, priorityPreference } = req.body;
  const prompt = `Project Title: ${projectTitle || "New Initiative"}
Description: ${description || "Deconstruct into actionable sub-tasks"}
Target Deadline: ${deadline || "1 week"}
Priority Style: ${priorityPreference || "High impact first"}

Generate an organized, step-by-step actionable task breakdown with estimated time for each task.`;

  await handleStreamRequest(req, res, SYSTEM_PROMPTS.taskGenerator, prompt);
});

// Note Summarizer Streaming Route
app.post("/api/summarizer/stream", async (req, res) => {
  const { rawNotes, summaryStyle } = req.body;
  if (!rawNotes) {
    res.status(400).json({ error: "rawNotes is required" });
    return;
  }

  const prompt = `Requested Summary Style: ${summaryStyle || "Executive Brief"}
  
Raw Notes / Text:
"""
${rawNotes}
"""

Synthesize these notes into Executive Summary, Key Action Items, and Terminology Flashcards.`;

  await handleStreamRequest(req, res, SYSTEM_PROMPTS.summarizer, prompt);
});

// Goal Breakdown Streaming Route
app.post("/api/goal-breakdown/stream", async (req, res) => {
  const { goalName, timeframe, motivation, obstacle } = req.body;
  const prompt = `Main Goal: ${goalName || "Achieve High Productivity"}
Target Timeframe: ${timeframe || "3 Months"}
Key Motivation: ${motivation || "Personal growth and career advancement"}
Anticipated Obstacle: ${obstacle || "Inconsistent routine and distractions"}

Create a comprehensive SMART Goal Breakdown with milestones, daily habits, and obstacle-busting strategies.`;

  await handleStreamRequest(req, res, SYSTEM_PROMPTS.goalBreakdown, prompt);
});

// Daily Schedule Streaming Route
app.post("/api/daily-schedule/stream", async (req, res) => {
  const { tasks, startTime, endTime, peakEnergyTime, breakPreference } = req.body;
  const prompt = `Working Hours: ${startTime || "08:00"} to ${endTime || "18:00"}
Peak Focus Window: ${peakEnergyTime || "Morning (09:00 - 12:00)"}
Preferred Break Interval: ${breakPreference || "Pomodoro 50/10"}

Tasks To Schedule:
${Array.isArray(tasks) && tasks.length > 0 ? tasks.map((t: any) => `- ${typeof t === "string" ? t : t.title} (${t.priority || "Medium"})`).join("\n") : "- Deep focus on primary project\n- Review emails & messages\n- Strategic planning\n- Workout/Health routine"}

Create an hourly time-blocked schedule optimize for flow state and energy conservation.`;

  await handleStreamRequest(req, res, SYSTEM_PROMPTS.dailySchedule, prompt);
});

// Productivity Tips Streaming Route
app.post("/api/productivity-tips/stream", async (req, res) => {
  const { struggle, context } = req.body;
  const prompt = `User Struggle: ${struggle || "Overcoming procrastination and context switching"}
Current Context: ${context || "Working on multiple high-priority projects"}

Provide personalized, high-yield productivity recommendations and tactical exercises.`;

  await handleStreamRequest(req, res, SYSTEM_PROMPTS.productivityTips, prompt);
});

// ------------------- VITE / STATIC SERVING -------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`LifeTrack AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
