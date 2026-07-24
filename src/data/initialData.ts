import { Task, Goal, ScheduleItem, ChatMessage } from "../types";

export const initialTasks: Task[] = [
  {
    id: "task-1",
    title: "Complete System Architecture & Docker config",
    priority: "high",
    category: "Engineering",
    estimatedMinutes: 45,
    completed: true,
    dueDate: "Today"
  },
  {
    id: "task-2",
    title: "Review Machine Learning & LLM prompt strategies",
    priority: "high",
    category: "Study",
    estimatedMinutes: 60,
    completed: false,
    dueDate: "Today"
  },
  {
    id: "task-3",
    title: "Outline Q3 Personal OKRs & Habits",
    priority: "medium",
    category: "Planning",
    estimatedMinutes: 30,
    completed: false,
    dueDate: "Tomorrow"
  },
  {
    id: "task-4",
    title: "Summarize Deep Work Chapter 4 Notes",
    priority: "low",
    category: "Reading",
    estimatedMinutes: 20,
    completed: false,
    dueDate: "This Week"
  }
];

export const initialGoals: Goal[] = [
  {
    id: "goal-1",
    title: "Master Full-Stack Cloud & AI System Design",
    category: "Career",
    timeframe: "3 Months",
    progress: 65,
    dailyHabit: "Code & architect for 60 mins daily without distraction",
    createdAt: "2026-07-01",
    milestones: [
      { id: "m1", text: "Build RESTful FastAPI & Express microservices", completed: true },
      { id: "m2", text: "Implement SSE Streaming & LLM Prompts", completed: true },
      { id: "m3", text: "Deploy containerized app on AWS App Runner", completed: false },
      { id: "m4", text: "Write technical documentation & architectural diagram", completed: false }
    ]
  },
  {
    id: "goal-2",
    title: "Publish 4 Technical Study Summaries",
    category: "Learning",
    timeframe: "1 Month",
    progress: 25,
    dailyHabit: "Synthesize 1 paper or textbook chapter each morning",
    createdAt: "2026-07-10",
    milestones: [
      { id: "m2-1", text: "Summarize Attention Is All You Need", completed: true },
      { id: "m2-2", text: "Summarize Fast API & Async Architecture", completed: false },
      { id: "m2-3", text: "Summarize Docker & Microservices Security", completed: false }
    ]
  }
];

export const initialSchedule: ScheduleItem[] = [
  { id: "s1", time: "08:00 - 09:00", activity: "Morning Prep, Hydration & High-Priority Planning", category: "routine", completed: true },
  { id: "s2", time: "09:00 - 11:00", activity: "Deep Work Sprint: System Design & Code", category: "focus", completed: true },
  { id: "s3", time: "11:00 - 11:30", activity: "Physical Movement & Mindfulness Reset", category: "break", completed: false },
  { id: "s4", time: "11:30 - 13:00", activity: "Study & Active Recall: Machine Learning Notes", category: "focus", completed: false },
  { id: "s5", time: "13:00 - 14:00", activity: "Lunch & Outdoor Walk", category: "break", completed: false },
  { id: "s6", time: "14:00 - 16:00", activity: "Execution: Code Review & Task Refinement", category: "meeting", completed: false },
  { id: "s7", time: "16:00 - 17:00", activity: "Daily Review & Tomorrow's Goal Setting", category: "routine", completed: false }
];

export const initialChatMessages: ChatMessage[] = [
  {
    id: "welcome-1",
    role: "assistant",
    content: "Welcome to **LifeTrack AI**! I am your personal AI productivity coach. How can I assist you today? You can ask me to plan your day, summarize lecture notes, break down a project, or generate a personalized study plan.",
    timestamp: "Just now"
  }
];
