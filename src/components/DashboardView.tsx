import React, { useState, useEffect } from "react";
import { Task, Goal, ScheduleItem, TabType } from "../types";
import { 
  CheckCircle2, 
  Clock, 
  Target, 
  Flame, 
  Play, 
  Pause, 
  RotateCcw, 
  Sparkles, 
  Plus, 
  ArrowRight,
  TrendingUp,
  Brain,
  CheckSquare,
  BookOpen,
  FileText
} from "lucide-react";

interface DashboardViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  goals: Goal[];
  schedule: ScheduleItem[];
  setActiveTab: (tab: TabType) => void;
  darkMode: boolean;
  streakCount: number;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  setTasks,
  goals,
  schedule,
  setActiveTab,
  darkMode,
  streakCount
}) => {
  // Focus Timer / Pomodoro State
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<"pomodoro" | "shortBreak" | "longBreak">("pomodoro");
  const [focusHoursToday, setFocusHoursToday] = useState<number>(2.5);

  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      if (timerMode === "pomodoro") {
        setFocusHoursToday((prev) => Math.round((prev + 0.41) * 10) / 10);
      }
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds, timerMode]);

  const switchTimerMode = (mode: "pomodoro" | "shortBreak" | "longBreak") => {
    setIsTimerRunning(false);
    setTimerMode(mode);
    if (mode === "pomodoro") setTimerSeconds(25 * 60);
    if (mode === "shortBreak") setTimerSeconds(5 * 60);
    if (mode === "longBreak") setTimerSeconds(15 * 60);
  };

  const toggleTimer = () => setIsTimerRunning(!isTimerRunning);
  const resetTimer = () => {
    setIsTimerRunning(false);
    if (timerMode === "pomodoro") setTimerSeconds(25 * 60);
    if (timerMode === "shortBreak") setTimerSeconds(5 * 60);
    if (timerMode === "longBreak") setTimerSeconds(15 * 60);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const toggleTaskCompletion = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const completedTasksCount = tasks.filter(t => t.completed).length;
  const totalTasksCount = tasks.length;
  const taskProgressPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-2xl font-bold text-white mb-1">Good Morning, Alex</h1>
        <p className="text-slate-400 text-sm">Your AI assistant has prepared your morning briefing based on active goals, priorities, and today's focus schedule.</p>
      </div>

      {/* Hero Intelligence Briefing Banner */}
      <div className={`p-6 rounded-2xl border relative overflow-hidden transition-all ${
        darkMode 
          ? "bg-gradient-to-br from-indigo-600/20 to-slate-800/50 border-indigo-500/20 backdrop-blur-sm" 
          : "bg-gradient-to-br from-indigo-50 to-slate-100 border-indigo-200"
      }`}>
        <div className="relative z-10">
          <span className="bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-3 inline-block">
            AI Intelligence Briefing
          </span>
          <h3 className="text-lg font-bold text-white mb-2">Note Summary & Strategy: Cloud Migration & Deep Focus</h3>
          <div className="text-slate-300 text-xs sm:text-sm leading-relaxed space-y-1.5 max-w-3xl">
            <p className="flex items-start gap-2">
              <span className="text-indigo-400 font-bold mt-0.5">•</span> Core challenge identified as legacy database synchronization during Phase 1 deployment.
            </p>
            <p className="flex items-start gap-2">
              <span className="text-indigo-400 font-bold mt-0.5">•</span> Suggested solution: Implement a hybrid AWS App Runner configuration using VPC connectors.
            </p>
          </div>
          
          <div className="mt-5 flex items-center gap-4">
            <button 
              onClick={() => setActiveTab("study")}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-2 tracking-wider uppercase transition-colors"
            >
              <span>GENERATE STUDY PLAN</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => setActiveTab("chat")}
              className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 tracking-wider uppercase transition-colors"
            >
              <span>START AI WORK SESSION</span>
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Tasks Completed */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Tasks Completed</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-bold">{completedTasksCount}/{totalTasksCount}</span>
            <span className="text-xs font-medium text-emerald-400">({taskProgressPercent}%)</span>
          </div>
          <div className="mt-3 w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-emerald-500 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${taskProgressPercent}%` }}
            />
          </div>
        </div>

        {/* Card 2: Focused Hours */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Focused Time</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-bold">{focusHoursToday} hrs</span>
            <span className="text-xs font-medium text-indigo-400">+0.8 hrs today</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400 flex items-center space-x-1">
            <TrendingUp className="w-3 h-3 text-indigo-400" />
            <span>Optimal deep work velocity</span>
          </div>
        </div>

        {/* Card 3: Active Goals */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Goals</span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-bold">{goals.length} Goals</span>
            <span className="text-xs font-medium text-purple-400">On Track</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400">
            Next milestone due in 3 days
          </div>
        </div>

        {/* Card 4: Daily Streak */}
        <div className={`p-5 rounded-2xl border transition-all ${
          darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Focus Streak</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline space-x-2">
            <span className="text-2xl font-bold">{streakCount} Days</span>
            <span className="text-xs font-medium text-amber-400">🔥 Active</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400">
            Top 5% consistency score
          </div>
        </div>
      </div>

      {/* Main Grid Section: Focus Timer + Action Items + Productivity Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 8 Columns: Timer + Tasks + Pulse Chart */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Pomodoro Focus Timer Widget */}
            <div className={`p-5 rounded-2xl border flex flex-col justify-between transition-all ${
              darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200"
            }`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-4 h-4 text-indigo-400" />
                    <h3 className="font-bold text-sm text-white">Focus Timer</h3>
                  </div>
                  <div className="flex bg-slate-800/80 p-1 rounded-xl text-[11px]">
                    <button
                      onClick={() => switchTimerMode("pomodoro")}
                      className={`px-2 py-0.5 rounded-lg transition-all ${
                        timerMode === "pomodoro" ? "bg-indigo-600 text-white font-semibold" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Focus
                    </button>
                    <button
                      onClick={() => switchTimerMode("shortBreak")}
                      className={`px-2 py-0.5 rounded-lg transition-all ${
                        timerMode === "shortBreak" ? "bg-indigo-600 text-white font-semibold" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      Break
                    </button>
                  </div>
                </div>

                <div className="my-4 text-center">
                  <div className="text-4xl font-black tracking-tight font-mono text-indigo-400 my-1">
                    {formatTime(timerSeconds)}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {isTimerRunning ? "Deep Work Session Active" : "Paused — Click Start to focus"}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-center space-x-2 mt-2">
                <button
                  onClick={toggleTimer}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 transition-all ${
                    isTimerRunning 
                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30" 
                      : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/30"
                  }`}
                >
                  {isTimerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isTimerRunning ? "Pause" : "Start Focus"}</span>
                </button>

                <button
                  onClick={resetTimer}
                  className="p-2 rounded-xl border border-slate-700 bg-slate-800/50 text-slate-300 hover:bg-slate-700 transition-colors"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Productivity Pulse Chart Widget */}
            <div className={`p-5 rounded-2xl border transition-all ${
              darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200"
            }`}>
              <h4 className="text-sm font-bold text-white mb-4">Productivity Pulse</h4>
              <div className="flex items-end gap-1.5 h-24 pb-2">
                <div className="flex-1 bg-indigo-500/20 rounded-t h-[40%]"></div>
                <div className="flex-1 bg-indigo-500/20 rounded-t h-[60%]"></div>
                <div className="flex-1 bg-indigo-500/40 rounded-t h-[80%]"></div>
                <div className="flex-1 bg-indigo-500/20 rounded-t h-[50%]"></div>
                <div className="flex-1 bg-indigo-600 rounded-t h-[95%]"></div>
                <div className="flex-1 bg-indigo-500/30 rounded-t h-[45%]"></div>
                <div className="flex-1 bg-indigo-500/10 rounded-t h-[30%]"></div>
              </div>
              <div className="flex justify-between mt-2 text-[10px] text-slate-500 uppercase font-bold">
                <span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span>
              </div>
            </div>

          </div>

          {/* Action Items Panel */}
          <div className={`p-5 rounded-2xl border transition-all ${
            darkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-200"
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-white flex items-center space-x-2">
                  <span>Task Generator & Priorities</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                    v4.1
                  </span>
                </h3>
              </div>

              <button
                onClick={() => setActiveTab("tasks")}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
              >
                <span>Generate More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => toggleTaskCompletion(task.id)}
                  className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                    task.completed 
                      ? "bg-slate-950/40 border-slate-800/60 opacity-60 line-through" 
                      : "bg-slate-800/40 border-slate-700/50 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                      task.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-600 bg-slate-800"
                    }`}>
                      {task.completed && <CheckCircle2 className="w-3 h-3" />}
                    </div>
                    <div>
                      <div className="text-xs font-medium text-slate-300">{task.title}</div>
                      <div className="text-[10px] text-slate-500">{task.category} • {task.estimatedMinutes} mins</div>
                    </div>
                  </div>

                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    task.priority === "high"
                      ? "bg-yellow-500/10 text-yellow-500"
                      : task.priority === "medium"
                      ? "bg-indigo-500/10 text-indigo-400"
                      : "bg-green-500/10 text-green-500"
                  }`}>
                    {task.priority === "high" ? "High" : task.priority === "medium" ? "Med" : "Low"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 4 Columns: Daily Schedule Timeline & LLM Insight */}
        <div className="lg:col-span-4">
          <div className={`p-6 rounded-2xl border h-full flex flex-col justify-between ${
            darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
          }`}>
            <div>
              <h3 className="text-sm font-bold text-white mb-4 flex items-center justify-between">
                <span>Daily Schedule</span>
                <Clock className="w-4 h-4 text-slate-500" />
              </h3>

              <div className="space-y-5">
                {schedule.map((slot, index) => (
                  <div key={slot.id} className="relative pl-6 border-l border-slate-800">
                    <div className={`absolute -left-1.5 top-0 w-3 h-3 rounded-full ${
                      index === 0 ? "bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" : "bg-slate-800"
                    }`} />
                    <p className={`text-[10px] font-bold mb-0.5 uppercase ${index === 0 ? "text-indigo-400" : "text-slate-500"}`}>
                      {slot.time}
                    </p>
                    <p className={`text-xs font-semibold ${index === 0 ? "text-white" : "text-slate-300"}`}>
                      {slot.activity}
                    </p>
                    <p className="text-[10px] text-slate-500">Category: {slot.category}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">LLM Insight</p>
              <p className="text-xs italic text-slate-400 leading-relaxed">
                "You have an open deep work window between 13:00 and 15:00. Use this for your highest impact goal task to maximize efficiency."
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
