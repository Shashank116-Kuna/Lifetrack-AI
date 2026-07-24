import React from "react";
import { TabType } from "../types";
import { 
  LayoutDashboard, 
  Bot, 
  Target, 
  BookOpen, 
  CheckSquare, 
  FileText, 
  Calendar, 
  Sparkles,
  Zap,
  Moon,
  Sun,
  X
} from "lucide-react";

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
  streakCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  darkMode,
  setDarkMode,
  isOpenMobile,
  setIsOpenMobile,
  streakCount
}) => {
  const navItems: { id: TabType; label: string; icon: React.ComponentType<any>; badge?: string }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "chat", label: "AI Assistant", icon: Bot, badge: "Stream" },
    { id: "tasks", label: "Task Generator", icon: CheckSquare },
    { id: "goals", label: "Goal Breakdown", icon: Target },
    { id: "study", label: "Study Planner", icon: BookOpen },
    { id: "notes", label: "Note Summarizer", icon: FileText },
    { id: "schedule", label: "Daily Planner", icon: Calendar },
    { id: "tips", label: "Productivity Tips", icon: Sparkles },
  ];

  const handleSelect = (tab: TabType) => {
    setActiveTab(tab);
    setIsOpenMobile(false);
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900/80 backdrop-blur-md text-slate-200 border-r border-slate-800 flex flex-col justify-between py-6 px-5 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white text-base shadow-sm shadow-indigo-600/30">
                  L
                </div>
                <span className="text-xl font-bold tracking-tight text-white">LifeTrack <span className="text-indigo-400">AI</span></span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest px-0.5">
                Engineering Productivity
              </p>
            </div>
            <button 
              onClick={() => setIsOpenMobile(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation List */}
          <nav className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-280px)] scrollbar-thin scrollbar-thumb-slate-800">
            <div className="px-2 pb-1 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
              Navigation
            </div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive 
                      ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/20" 
                      : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? "text-indigo-400" : "text-slate-400"}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isActive ? "bg-indigo-500/20 text-indigo-300" : "bg-slate-800 text-slate-400"
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Footer Widget */}
        <div className="space-y-3 pt-4 border-t border-slate-800/80">
          {/* Cloud Run / Deployment Status Badge */}
          <div className="bg-indigo-900/20 rounded-xl p-3.5 border border-indigo-500/20">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold text-indigo-300">AWS / Cloud Run Status</span>
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            </div>
            <p className="text-[10px] text-indigo-200/60 leading-tight">
              App Runner: Deployed v2.4.0<br/>
              Streak: <span className="text-amber-400 font-semibold">{streakCount} Days Active 🔥</span>
            </p>
          </div>

          {/* Theme Toggle Button */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium text-slate-400 hover:bg-white/5 border border-slate-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
              <span>{darkMode ? "Light Theme" : "Dark Theme"}</span>
            </span>
            <span className="text-[10px] text-slate-500">{darkMode ? "On" : "Off"}</span>
          </button>
        </div>
      </aside>
    </>
  );
};
