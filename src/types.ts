export type TabType = 
  | "dashboard" 
  | "chat" 
  | "goals" 
  | "study" 
  | "tasks" 
  | "notes" 
  | "schedule" 
  | "tips";

export interface Task {
  id: string;
  title: string;
  priority: "high" | "medium" | "low";
  category: string;
  estimatedMinutes: number;
  completed: boolean;
  dueDate?: string;
  notes?: string;
}

export interface GoalMilestone {
  id: string;
  text: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: string;
  timeframe: string;
  progress: number;
  milestones: GoalMilestone[];
  dailyHabit: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface StudyPlan {
  id: string;
  subject: string;
  timeframe: string;
  dailyHours: string;
  targetGoal: string;
  content: string;
  createdAt: string;
}

export interface NoteSummary {
  id: string;
  title: string;
  originalText: string;
  summary: string;
  createdAt: string;
}

export interface ScheduleItem {
  id: string;
  time: string;
  activity: string;
  category: "focus" | "break" | "meeting" | "routine";
  completed: boolean;
}

export interface ProductivityTip {
  id: string;
  title: string;
  category: string;
  content: string;
  actionableStep: string;
}
