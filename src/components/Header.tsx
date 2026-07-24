import React from "react";
import { TabType } from "../types";
import { Menu, Search, Sparkles, User, Bell } from "lucide-react";

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  setIsOpenMobile: (open: boolean) => void;
  darkMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  setIsOpenMobile,
  darkMode
}) => {
  const getTabTitle = (tab: TabType) => {
    switch (tab) {
      case "dashboard": return "Productivity Dashboard";
      case "chat": return "AI Assistant (Streaming Chat)";
      case "tasks": return "AI Task Generator & Deconstruction";
      case "goals": return "SMART Goal Breakdown & Habits";
      case "study": return "AI Study Architect & Planner";
      case "notes": return "AI Note & Transcript Summarizer";
      case "schedule": return "Time-Blocking Daily Planner";
      case "tips": return "Personalized Productivity Tips";
      default: return "LifeTrack AI";
    }
  };

  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  return (
    <header className={`sticky top-0 z-30 h-16 border-b flex items-center justify-between px-6 sm:px-8 transition-colors ${
      darkMode 
        ? "bg-slate-900/30 border-slate-800 text-slate-100 backdrop-blur-md" 
        : "bg-white/80 border-slate-200 text-slate-800 backdrop-blur-md"
    }`}>
      {/* Left Title & Mobile Menu Trigger */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsOpenMobile(true)}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-800/20 text-slate-400 hover:text-slate-100"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global AI Search Pill */}
        <div className="hidden md:flex items-center gap-3 bg-slate-800/50 rounded-full px-4 py-1.5 border border-slate-700/50 w-72 lg:w-96">
          <Search className="w-4 h-4 text-slate-500 shrink-0" />
          <input
            type="text"
            placeholder="Ask LifeTrack AI anything..."
            className="bg-transparent border-none text-xs focus:outline-none text-slate-200 w-full placeholder-slate-500 cursor-text"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Quick AI Trigger */}
        <button
          onClick={() => setActiveTab("chat")}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/30 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Ask AI Coach</span>
        </button>

        {/* Notifications Icon */}
        <button 
          className="w-9 h-9 rounded-full border border-slate-700/80 flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 transition-colors relative"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-indigo-500 absolute top-1.5 right-1.5 ring-2 ring-slate-900" />
        </button>

        {/* User Profile Avatar */}
        <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-white">Alex Rivera</p>
            <p className="text-[10px] text-slate-500">Senior Architect</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-xs font-bold text-indigo-300">
            AR
          </div>
        </div>
      </div>
    </header>
  );
};
