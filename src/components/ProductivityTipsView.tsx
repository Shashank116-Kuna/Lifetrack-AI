import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  Sparkles, 
  Lightbulb, 
  Brain, 
  Zap, 
  Flame, 
  CheckCircle2, 
  RefreshCw,
  Compass
} from "lucide-react";

interface ProductivityTipsViewProps {
  darkMode: boolean;
}

export const ProductivityTipsView: React.FC<ProductivityTipsViewProps> = ({ darkMode }) => {
  const [struggle, setStruggle] = useState("");
  const [context, setContext] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedTip, setStreamedTip] = useState("");

  const frameworks = [
    {
      title: "Eisenhower Decision Matrix",
      tag: "Prioritization",
      description: "Categorize tasks into Urgent vs Important. Focus strictly on Quadrant 2 (Important, Not Urgent) for long-term growth.",
      action: "Identify 1 Quadrant 2 task to complete before noon."
    },
    {
      title: "The Feynman Learning Technique",
      tag: "Learning & Memory",
      description: "Explain a complex topic in simple terms as if teaching a 10-year-old. Identify gaps in understanding and simplify further.",
      action: "Draft a 3-sentence summary of your hardest study topic."
    },
    {
      title: "Timeboxing & Deep Work",
      tag: "Execution",
      description: "Allocate fixed time blocks on your calendar for high-cognitive tasks with zero notifications or context switches.",
      action: "Set a 50-minute uninterrupted deep focus block now."
    },
    {
      title: "Habit Stacking (Atomic Habits)",
      tag: "Consistency",
      description: "Anchor a new desired habit directly onto an existing daily routine (e.g., 'After I pour my morning coffee, I will write 3 daily goals').",
      action: "Pick 1 existing habit and stack a 2-minute micro action."
    }
  ];

  const handleGetTailoredTip = async () => {
    if (!struggle.trim() || isGenerating) return;

    setIsGenerating(true);
    setStreamedTip("");

    try {
      const response = await fetch("/api/productivity-tips/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ struggle, context })
      });

      if (!response.ok || !response.body) throw new Error("Tips API failed.");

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
                setStreamedTip(text);
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.error(err);
      setStreamedTip("An error occurred while fetching productivity recommendations.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className={`p-6 rounded-2xl border transition-all ${
        darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <div className="flex items-center space-x-3 mb-2">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Behavioral Productivity Coach & Science Models</h2>
            <p className="text-xs text-slate-400">Evidence-based cognitive protocols for focus, memory, and habit formation</p>
          </div>
        </div>
      </div>

      {/* Science Framework Cards */}
      <div>
        <h3 className="font-bold text-sm tracking-wider text-slate-400 uppercase mb-3">
          Core Productivity Frameworks
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {frameworks.map((fw, idx) => (
            <div
              key={idx}
              className={`p-5 rounded-2xl border transition-all ${
                darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  {fw.tag}
                </span>
                <Brain className="w-4 h-4 text-slate-500" />
              </div>
              <h4 className="font-bold text-base mb-1">{fw.title}</h4>
              <p className="text-xs text-slate-400 mb-3 leading-relaxed">{fw.description}</p>
              <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-center space-x-2 text-xs font-medium text-amber-300">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-amber-400" />
                <span>{fw.action}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Custom Coach Section */}
      <div className={`p-6 rounded-2xl border space-y-4 ${
        darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
      }`}>
        <h3 className="font-bold text-base flex items-center space-x-2">
          <Compass className="w-4 h-4 text-amber-400" />
          <span>Ask AI Behavioral Coach for Personalized Advice</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">What are you struggling with?</label>
            <input
              type="text"
              value={struggle}
              onChange={(e) => setStruggle(e.target.value)}
              placeholder="e.g. Brain fog, phone distraction, context switching"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-400 block mb-1">Current Context / Environment</label>
            <input
              type="text"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="e.g. Working remotely, studying for finals, leading 3 projects"
              className={`w-full px-3.5 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
              }`}
            />
          </div>
        </div>

        <button
          onClick={handleGetTailoredTip}
          disabled={!struggle.trim() || isGenerating}
          className="py-2.5 px-6 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center space-x-2 shadow-md shadow-amber-600/30 transition-all"
        >
          {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{isGenerating ? "Analyzing Patterns..." : "Get Tailored Productivity Strategy"}</span>
        </button>

        {streamedTip && (
          <div className={`p-4 rounded-xl border mt-4 ${
            darkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}>
            <div className="text-xs font-bold text-amber-400 mb-2 flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Tailored Behavioral Strategy</span>
            </div>
            <div className="text-xs sm:text-sm prose dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {streamedTip}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
