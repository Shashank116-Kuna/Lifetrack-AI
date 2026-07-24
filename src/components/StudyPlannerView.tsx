import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  BookOpen, 
  Sparkles, 
  Clock, 
  Brain, 
  GraduationCap, 
  RefreshCw, 
  Check, 
  Copy,
  Calendar,
  Layers
} from "lucide-react";

interface StudyPlannerViewProps {
  darkMode: boolean;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({ darkMode }) => {
  const [subject, setSubject] = useState("");
  const [timeframe, setTimeframe] = useState("4 Weeks");
  const [dailyHours, setDailyHours] = useState("2 Hours");
  const [targetGoal, setTargetGoal] = useState("");
  const [difficulties, setDifficulties] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedPlan, setStreamedPlan] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!subject.trim() || isGenerating) return;

    setIsGenerating(true);
    setStreamedPlan("");

    try {
      const response = await fetch("/api/study-plan/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          timeframe,
          dailyHours,
          targetGoal,
          difficulties
        })
      });

      if (!response.ok || !response.body) throw new Error("Failed to generate study plan.");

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
                setStreamedPlan(text);
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.error(err);
      setStreamedPlan("An error occurred while building your study plan.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(streamedPlan);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">AI Study Architect & Active Recall Planner</h2>
            <p className="text-xs text-slate-400">Scientifically structured learning roadmaps with Spaced Repetition schedules</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form panel */}
        <div className={`p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <h3 className="font-bold text-base flex items-center space-x-2">
            <GraduationCap className="w-4 h-4 text-purple-400" />
            <span>Study Parameters</span>
          </h3>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Subject / Skill / Certification</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Organic Chemistry or AWS Certified Solutions Architect"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${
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
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <option value="1 Week Intensive">1 Week Sprint</option>
                <option value="2 Weeks">2 Weeks</option>
                <option value="4 Weeks">4 Weeks</option>
                <option value="8 Weeks">8 Weeks</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Daily Study Limit</label>
              <select
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${
                  darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                <option value="1 Hour">1 Hour / Day</option>
                <option value="2 Hours">2 Hours / Day</option>
                <option value="4 Hours">4 Hours / Day</option>
                <option value="6+ Hours">6+ Hours / Day</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Target Assessment / Goal</label>
            <input
              type="text"
              value={targetGoal}
              onChange={(e) => setTargetGoal(e.target.value)}
              placeholder="e.g. Score 90%+ or pass certification exam"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Weakest Topics / Pain Points</label>
            <input
              type="text"
              value={difficulties}
              onChange={(e) => setDifficulties(e.target.value)}
              placeholder="e.g. Memory retention, practice problems, formulas"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={!subject.trim() || isGenerating}
            className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-md shadow-purple-600/30 transition-all"
          >
            {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isGenerating ? "Building Study Plan..." : "Generate Study Roadmap"}</span>
          </button>
        </div>

        {/* Generated Output */}
        <div className={`lg:col-span-2 p-6 rounded-2xl border ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
            <h3 className="font-bold text-base flex items-center space-x-2">
              <Brain className="w-4 h-4 text-purple-400" />
              <span>Architected Study Plan</span>
            </h3>

            {streamedPlan && (
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Plan"}</span>
              </button>
            )}
          </div>

          {streamedPlan ? (
            <div className="text-xs sm:text-sm prose dark:prose-invert max-w-none space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {streamedPlan}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="py-16 text-center space-y-3 text-slate-500">
              <Layers className="w-10 h-10 mx-auto opacity-40 text-purple-400" />
              <p className="text-xs">Fill in your subject parameters and click <span className="text-purple-400 font-semibold">Generate Study Roadmap</span> to get a personalized active recall schedule.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
