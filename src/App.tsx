import React, { useState, useEffect } from "react";
import { TabType, Task, Goal, ScheduleItem, ChatMessage } from "./types";
import { initialTasks, initialGoals, initialSchedule, initialChatMessages } from "./data/initialData";

import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { DashboardView } from "./components/DashboardView";
import { ChatView } from "./components/ChatView";
import { GoalPlannerView } from "./components/GoalPlannerView";
import { StudyPlannerView } from "./components/StudyPlannerView";
import { TaskGeneratorView } from "./components/TaskGeneratorView";
import { NoteSummarizerView } from "./components/NoteSummarizerView";
import { DailyPlannerView } from "./components/DailyPlannerView";
import { ProductivityTipsView } from "./components/ProductivityTipsView";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("lifetrack_dark_mode");
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);
  const [streakCount, setStreakCount] = useState<number>(7);

  // Local Storage Synchronized State
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("lifetrack_tasks");
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem("lifetrack_goals");
    return saved ? JSON.parse(saved) : initialGoals;
  });

  const [schedule, setSchedule] = useState<ScheduleItem[]>(() => {
    const saved = localStorage.getItem("lifetrack_schedule");
    return saved ? JSON.parse(saved) : initialSchedule;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("lifetrack_chat");
    return saved ? JSON.parse(saved) : initialChatMessages;
  });

  useEffect(() => {
    localStorage.setItem("lifetrack_dark_mode", JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("lifetrack_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("lifetrack_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("lifetrack_schedule", JSON.stringify(schedule));
  }, [schedule]);

  useEffect(() => {
    localStorage.setItem("lifetrack_chat", JSON.stringify(chatMessages));
  }, [chatMessages]);

  return (
    <div className={`min-h-screen flex ${darkMode ? "dark bg-[#020617] text-slate-200" : "bg-slate-50 text-slate-900"}`}>
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        isOpenMobile={isOpenMobile}
        setIsOpenMobile={setIsOpenMobile}
        streakCount={streakCount}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0 transition-all duration-300">
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          setIsOpenMobile={setIsOpenMobile}
          darkMode={darkMode}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === "dashboard" && (
            <DashboardView
              tasks={tasks}
              setTasks={setTasks}
              goals={goals}
              schedule={schedule}
              setActiveTab={setActiveTab}
              darkMode={darkMode}
              streakCount={streakCount}
            />
          )}

          {activeTab === "chat" && (
            <ChatView
              darkMode={darkMode}
              messages={chatMessages}
              setMessages={setChatMessages}
            />
          )}

          {activeTab === "goals" && (
            <GoalPlannerView
              darkMode={darkMode}
              goals={goals}
              setGoals={setGoals}
            />
          )}

          {activeTab === "study" && (
            <StudyPlannerView darkMode={darkMode} />
          )}

          {activeTab === "tasks" && (
            <TaskGeneratorView
              darkMode={darkMode}
              setTasks={setTasks}
            />
          )}

          {activeTab === "notes" && (
            <NoteSummarizerView darkMode={darkMode} />
          )}

          {activeTab === "schedule" && (
            <DailyPlannerView
              darkMode={darkMode}
              schedule={schedule}
              setSchedule={setSchedule}
              tasks={tasks}
            />
          )}

          {activeTab === "tips" && (
            <ProductivityTipsView darkMode={darkMode} />
          )}
        </main>
      </div>
    </div>
  );
}
