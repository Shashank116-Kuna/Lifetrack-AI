import React, { useState } from "react";
import { ScheduleItem, Task } from "../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  Calendar, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  Plus, 
  RefreshCw, 
  Zap,
  Flame,
  Coffee
} from "lucide-react";

interface DailyPlannerViewProps {
  darkMode: boolean;
  schedule: ScheduleItem[];
  setSchedule: React.Dispatch<React.SetStateAction<ScheduleItem[]>>;
  tasks: Task[];
}

export const DailyPlannerView: React.FC<DailyPlannerViewProps> = ({
  darkMode,
  schedule,
  setSchedule,
  tasks
}) => {
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("18:00");
  const [peakEnergyTime, setPeakEnergyTime] = useState("Morning (09:00 - 12:00)");
  const [breakPreference, setBreakPreference] = useState("Pomodoro 50/10");

  const [isGenerating, setIsGenerating] = useState(false);
  const [aiScheduleStream, setAiScheduleStream] = useState("");

  const toggleScheduleItem = (id: string) => {
    setSchedule(prev => prev.map(s => s.id === id ? { ...s, completed: !s.completed } : s));
  };

  const handleGenerateSchedule = async () => {
    setIsGenerating(true);
    setAiScheduleStream("");

    try {
      const response = await fetch("/api/daily-schedule/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: tasks.filter(t => !t.completed),
          startTime,
          endTime,
          peakEnergyTime,
          breakPreference
        })
      });

      if (!response.ok || !response.body) throw new Error("Schedule API failed.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "").trim();
            if (dataStr === "[DONE]") break;
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                text += parsed.text;
                setAiScheduleStream(text);
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.error(err);
      setAiScheduleStream("Failed to auto-generate schedule.");
    } finally {
      setIsGenerating(false);
    }
  };

  const getCategoryBadge = (category: ScheduleItem["category"]) => {
    switch (category) {
      case "focus": return "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
      case "break": return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "meeting": return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "routine": return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Chronotype & Time-Blocking Daily Planner</h2>
            <p className="text-xs text-slate-400">Optimize hourly time slots according to circadian rhythms and focus capacity</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls & AI Auto Scheduler */}
        <div className={`p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <h3 className="font-bold text-base flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>AI Timeblock Configurator</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Start Time</label>
              <input
                type="text"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">End Time</label>
              <input
                type="text"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Peak Cognitive Energy Window</label>
            <select
              value={peakEnergyTime}
              onChange={(e) => setPeakEnergyTime(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              <option value="Morning (09:00 - 12:00)">Morning Peak (09:00 - 12:00)</option>
              <option value="Afternoon (13:00 - 16:00)">Afternoon Peak (13:00 - 16:00)</option>
              <option value="Night (20:00 - 23:00)">Night Owl (20:00 - 23:00)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Rest & Break Preference</label>
            <select
              value={breakPreference}
              onChange={(e) => setBreakPreference(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            >
              <option value="Pomodoro 50/10">50 mins Focus / 10 mins Rest</option>
              <option value="Pomodoro 25/5">25 mins Focus / 5 mins Rest</option>
              <option value="90 Min Ultradian Rhythm">90 mins Ultradian Cycles</option>
            </select>
          </div>

          <button
            onClick={handleGenerateSchedule}
            disabled={isGenerating}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-md shadow-indigo-600/30 transition-all"
          >
            {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isGenerating ? "Auto-Scheduling..." : "Auto-Schedule My Tasks"}</span>
          </button>
        </div>

        {/* Schedule Grid */}
        <div className={`lg:col-span-2 p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-base flex items-center space-x-2">
              <Clock className="w-4 h-4 text-indigo-400" />
              <span>Today's Timeblock Agenda</span>
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              {schedule.filter(s => s.completed).length}/{schedule.length} Completed
            </span>
          </div>

          {/* AI Streamed Schedule Output if present */}
          {aiScheduleStream && (
            <div className={`p-4 rounded-xl border mb-4 ${
              darkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="text-xs font-bold text-indigo-400 mb-2 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Chronotype Schedule Recommendation</span>
              </div>
              <div className="text-xs prose dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {aiScheduleStream}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Time Slot List */}
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {schedule.map((slot) => (
              <div
                key={slot.id}
                onClick={() => toggleScheduleItem(slot.id)}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  slot.completed 
                    ? darkMode ? "bg-slate-950/40 border-slate-800/60 opacity-60 line-through" : "bg-slate-50 border-slate-200 opacity-60 line-through"
                    : darkMode ? "bg-slate-800/40 border-slate-700/60 hover:bg-slate-800" : "bg-slate-50/80 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    slot.completed 
                      ? "bg-emerald-500 border-emerald-500 text-white" 
                      : darkMode ? "border-slate-600 bg-slate-800" : "border-slate-300 bg-white"
                  }`}>
                    {slot.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>

                  <div>
                    <div className="text-xs font-mono font-bold text-indigo-400">{slot.time}</div>
                    <div className="text-xs sm:text-sm font-semibold text-slate-200">{slot.activity}</div>
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getCategoryBadge(slot.category)}`}>
                  {slot.category.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
