import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  FileText, 
  Sparkles, 
  RefreshCw, 
  Copy, 
  Check, 
  Layers, 
  FileCheck,
  Bookmark
} from "lucide-react";

interface NoteSummarizerViewProps {
  darkMode: boolean;
}

export const NoteSummarizerView: React.FC<NoteSummarizerViewProps> = ({ darkMode }) => {
  const [rawNotes, setRawNotes] = useState("");
  const [summaryStyle, setSummaryStyle] = useState("Executive Briefing");
  const [isGenerating, setIsGenerating] = useState(false);
  const [streamedSummary, setStreamedSummary] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSummarize = async () => {
    if (!rawNotes.trim() || isGenerating) return;

    setIsGenerating(true);
    setStreamedSummary("");

    try {
      const response = await fetch("/api/summarizer/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawNotes,
          summaryStyle
        })
      });

      if (!response.ok || !response.body) throw new Error("Summarizer API failed.");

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
                setStreamedSummary(text);
              }
            } catch (e) {}
          }
        }
      }
    } catch (err) {
      console.error(err);
      setStreamedSummary("An error occurred during note summarization.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(streamedSummary);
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
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">AI Note & Meeting Transcript Summarizer</h2>
            <p className="text-xs text-slate-400">Transform messy lectures, research documents, and meeting notes into clear executive briefs</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Text Area */}
        <div className={`p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-cyan-400" />
              <span>Raw Document / Notes</span>
            </h3>

            <select
              value={summaryStyle}
              onChange={(e) => setSummaryStyle(e.target.value)}
              className={`px-3 py-1.5 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-cyan-500/50 ${
                darkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-slate-100 border-slate-200 text-slate-800"
              }`}
            >
              <option value="Executive Briefing">Executive Briefing</option>
              <option value="Action Items & Owners">Action Items & Owners</option>
              <option value="Exam Flashcard Format">Exam Flashcard Format</option>
              <option value="Bullet Point Highlights">Bullet Point Highlights</option>
            </select>
          </div>

          <textarea
            rows={12}
            value={rawNotes}
            onChange={(e) => setRawNotes(e.target.value)}
            placeholder="Paste raw notes, meeting transcripts, article text, or lecture content here..."
            className={`w-full p-4 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-cyan-500/50 leading-relaxed font-mono ${
              darkMode ? "bg-slate-800/80 border-slate-700 text-slate-100 placeholder-slate-500" : "bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400"
            }`}
          />

          <button
            onClick={handleSummarize}
            disabled={!rawNotes.trim() || isGenerating}
            className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center space-x-2 shadow-md shadow-cyan-600/30 transition-all"
          >
            {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{isGenerating ? "Synthesizing Notes..." : "Summarize & Extract Key Actions"}</span>
          </button>
        </div>

        {/* Output Panel */}
        <div className={`p-6 rounded-2xl border space-y-4 ${
          darkMode ? "bg-slate-900/80 border-slate-800" : "bg-white border-slate-200"
        }`}>
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-base flex items-center space-x-2">
              <Bookmark className="w-4 h-4 text-cyan-400" />
              <span>AI Executive Synthesis</span>
            </h3>

            {streamedSummary && (
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy Synthesis"}</span>
              </button>
            )}
          </div>

          {streamedSummary ? (
            <div className="text-xs sm:text-sm prose dark:prose-invert max-w-none space-y-3 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {streamedSummary}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="py-20 text-center space-y-3 text-slate-500">
              <Layers className="w-10 h-10 mx-auto opacity-40 text-cyan-400" />
              <p className="text-xs">Paste your notes on the left and click <span className="text-cyan-400 font-semibold">Summarize</span> to extract high-yield insights.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
