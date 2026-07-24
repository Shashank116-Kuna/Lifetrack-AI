import React, { useState } from "react";
import { Goal, GoalMilestone } from "../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  Target, 
  Plus, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  RefreshCw, 
  Flame, 
  TrendingUp, 
  ShieldAlert,
  Save,
  Trash2
} from "lucide-react";

interface GoalPlannerViewProps {
  darkMode: boolean;
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
}

export const GoalPlannerView: React.FC<GoalPlannerViewProps> = ({
  darkMode,
  goals,
  setGoals
}) => {
  const [goalName, setGoalName] = useState("");
  const [timeframe, setTimeframe] = useState("3 Months");
  const [motivation, setMotivation] = useState("");
  const [obstacle, setObstacle] = useState("");
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedResponse, setStreamedResponse] = useState("");

  const handleGenerateBreakdown = async () => {
    if (!goalName.trim() || isGenerating) return;

    setIsGenerating(true);
    setStreamedResponse("");

    try {
      const response = await fetch("/api/goal-breakdown/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goalName,
          timeframe,
          motivation,
          obstacle
        })
      });

      if (!response.ok || !response.body) throw new Error("Failed to breakdown goal.");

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
                setStreamedResponse(text);
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.error(err);
      setStreamedResponse("An error occurred while breaking down the goal.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGoal = () => {
    if (!goalName.trim()) return;

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      title: goalName.trim(),
      category: "Personal Growth",
      timeframe: timeframe,
      progress: 0,
      dailyHabit: motivation ? `Daily practice: ${motivation}` : "Daily 30 min focus",
      createdAt: new Date().toISOString().split("T")[0],
      milestones: [
        { id: `m-${Date.now()}-1`, text: "Phase 1: Foundation & Planning", completed: false },
        { id: `m-${Date.now()}-2`, text: "Phase 2: Active Practice & Habit Building", completed: false },
        { id: `m-${Date.now()}-3`, text: "Phase 3: Execution & Final Milestone Review", completed: false }
      ]
    };

    setGoals(prev => [newGoal, ...prev]);
    setGoalName("");
    setMotivation("");
    setObstacle("");
    setStreamedResponse("");
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    setGoals(prev => prev.map(g => {
      if (g.id !== goalId) return g;
      const updatedMilestones = g.milestones.map(m => m.id === milestoneId ? { ...m, completed: !m.completed } : m);
      const completedCount = updatedMilestones.filter(m => m.completed).length;
      const newProgress = Math.round((completedCount / updatedMilestones.length) * 100);
      return { ...g, milestones: updatedMilestones, progress: newProgress };
    }));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">SMART Goal Breakdown & Habit Engine</h2>
            <p className="text-xs text-slate-400">Deconstruct ambitious quarterly & yearly goals into daily micro habits</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Panel */}
        <div className={`p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <h3 className="font-bold text-base flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>New Goal Architect</span>
          </h3>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Goal Statement</label>
            <input
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="e.g., Publish 5 technical papers or run a marathon"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Timeframe</label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <option value="1 Month">1 Month Sprint</option>
                <option value="3 Months">3 Months (Quarter)</option>
                <option value="6 Months">6 Months</option>
                <option value="1 Year">1 Year</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Core Motivation</label>
              <input
                type="text"
                value={motivation}
                onChange={(e) => setMotivation(e.target.value)}
                placeholder="Why is this vital now?"
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Anticipated Obstacle / Friction</label>
            <input
              type="text"
              value={obstacle}
              onChange={(e) => setObstacle(e.target.value)}
              placeholder="e.g. Lack of evening energy, procrastination"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div className="pt-2 flex items-center space-x-2">
            <button
              onClick={handleGenerateBreakdown}
              disabled={!goalName.trim() || isGenerating}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-md shadow-emerald-600/30 transition-all"
            >
              {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{isGenerating ? "Deconstructing..." : "AI Goal Decomposition"}</span>
            </button>

            {goalName.trim() && (
              <button
                onClick={handleSaveGoal}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center space-x-1"
                title="Save Goal directly"
              >
                <Save className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* AI Deconstructed Output / Saved List Panel */}
        <div className={`lg:col-span-2 p-6 rounded-2xl border space-y-6 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          {/* Streamed Decomposition Output */}
          {streamedResponse && (
            <div className={`p-4 rounded-xl border ${
              darkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-emerald-400 flex items-center space-x-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Breakdown Plan</span>
                </span>
                <button
                  onClick={handleSaveGoal}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm"
                >
                  Save as Active Goal
                </button>
              </div>
              <div className="text-xs prose dark:prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {streamedResponse}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {/* Active Goals Tracker */}
          <div>
            <h3 className="font-bold text-base mb-3 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              <span>Active Goals & Milestones Tracker</span>
            </h3>

            <div className="space-y-4">
              {goals.map((goal) => (
                <div
                  key={goal.id}
                  className={`p-4 rounded-xl border transition-all ${
                    darkMode ? "bg-slate-800/40 border-slate-700/60" : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {goal.timeframe}
                        </span>
                        <h4 className="font-bold text-sm">{goal.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 flex items-center space-x-1">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        <span>{goal.dailyHabit}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <span className="text-sm font-bold text-emerald-400">{goal.progress}%</span>
                        <div className="text-[10px] text-slate-400">Progress</div>
                      </div>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800"
                        title="Delete goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 rounded-full h-1.5 my-3 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  {/* Milestones Checkpoints */}
                  <div className="space-y-1.5 pt-1">
                    {goal.milestones.map((ms) => (
                      <div
                        key={ms.id}
                        onClick={() => toggleMilestone(goal.id, ms.id)}
                        className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer hover:text-white"
                      >
                        {ms.completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        )}
                        <span className={ms.completed ? "line-through text-slate-400" : ""}>{ms.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
