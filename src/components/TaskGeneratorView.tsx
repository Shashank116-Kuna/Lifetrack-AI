import React, { useState } from "react";
import { Task } from "../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  CheckSquare, 
  Sparkles, 
  Plus, 
  RefreshCw, 
  Check, 
  ListPlus, 
  ArrowRight,
  Clock,
  Layers
} from "lucide-react";

interface TaskGeneratorViewProps {
  darkMode: boolean;
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

export const TaskGeneratorView: React.FC<TaskGeneratorViewProps> = ({
  darkMode,
  setTasks
}) => {
  const [projectTitle, setProjectTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("1 Week");
  const [priorityPreference, setPriorityPreference] = useState("High Impact First");

  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedBreakdown, setStreamedBreakdown] = useState("");
  const [pushedSuccess, setPushedSuccess] = useState(false);

  const handleGenerate = async () => {
    if (!projectTitle.trim() || isGenerating) return;

    setIsGenerating(true);
    setStreamedBreakdown("");

    try {
      const response = await fetch("/api/task-generator/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectTitle,
          description,
          deadline,
          priorityPreference
        })
      });

      if (!response.ok || !response.body) throw new Error("Task generator failed.");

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
                setStreamedBreakdown(text);
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.error(err);
      setStreamedBreakdown("Failed to generate task breakdown.");
    } finally {
      setIsGenerating(false);
    }
  };

  const pushToDashboardTasks = () => {
    if (!projectTitle.trim()) return;

    const newTasks: Task[] = [
      {
        id: `gen-${Date.now()}-1`,
        title: `Phase 1: Setup & Initial Prep (${projectTitle})`,
        priority: "high",
        category: "Projects",
        estimatedMinutes: 30,
        completed: false,
        dueDate: deadline
      },
      {
        id: `gen-${Date.now()}-2`,
        title: `Phase 2: Core Execution & Implementation (${projectTitle})`,
        priority: "high",
        category: "Projects",
        estimatedMinutes: 60,
        completed: false,
        dueDate: deadline
      },
      {
        id: `gen-${Date.now()}-3`,
        title: `Phase 3: QA Review & Final Polish (${projectTitle})`,
        priority: "medium",
        category: "Projects",
        estimatedMinutes: 20,
        completed: false,
        dueDate: deadline
      }
    ];

    setTasks(prev => [...newTasks, ...prev]);
    setPushedSuccess(true);
    setTimeout(() => setPushedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">AI Project Deconstruction & Task Architect</h2>
            <p className="text-xs text-slate-400">Convert overwhelming initiatives into granular, time-estimated action items</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Panel */}
        <div className={`p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <h3 className="font-bold text-base flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Project Inputs</span>
          </h3>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Project Name / Goal</label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. Build Dockerized AI Microservice on AWS"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Detailed Description / Context</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context, required tech stacks, or constraints..."
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Target Deadline</label>
              <select
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <option value="Today">Today</option>
                <option value="3 Days">3 Days</option>
                <option value="1 Week">1 Week</option>
                <option value="2 Weeks">2 Weeks</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Priority Model</label>
              <select
                value={priorityPreference}
                onChange={(e) => setPriorityPreference(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <option value="High Impact First">Eisenhower High Impact</option>
                <option value="Sequential Steps">Sequential Dependency</option>
                <option value="Quick Wins First">Quick Wins First</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!projectTitle.trim() || isGenerating}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-md shadow-indigo-600/30 transition-all"
          >
            {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isGenerating ? "Deconstructing Tasks..." : "Deconstruct Into Tasks"}</span>
          </button>
        </div>

        {/* Output Panel */}
        <div className={`lg:col-span-2 p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-base flex items-center space-x-2">
              <ListPlus className="w-4 h-4 text-indigo-400" />
              <span>Generated Task Breakdown</span>
            </h3>

            {streamedBreakdown && (
              <button
                onClick={pushToDashboardTasks}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-all"
              >
                {pushedSuccess ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                <span>{pushedSuccess ? "Tasks Pushed to Dashboard!" : "Add Tasks to Dashboard"}</span>
              </button>
            )}
          </div>

          {streamedBreakdown ? (
            <div className="text-xs sm:text-sm prose dark:prose-invert max-w-none space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {streamedBreakdown}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="py-16 text-center space-y-3 text-slate-500">
              <Layers className="w-10 h-10 mx-auto opacity-40 text-indigo-400" />
              <p className="text-xs">Enter your project title above and click <span className="text-indigo-400 font-semibold">Deconstruct Into Tasks</span> to get an itemized execution schedule.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
