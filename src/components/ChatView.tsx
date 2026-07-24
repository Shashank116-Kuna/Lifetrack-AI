import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { 
  Send, 
  Sparkles, 
  Trash2, 
  Copy, 
  Check, 
  Bot, 
  User, 
  RefreshCw,
  Zap,
  Lightbulb
} from "lucide-react";

interface ChatViewProps {
  darkMode: boolean;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export const ChatView: React.FC<ChatViewProps> = ({
  darkMode,
  messages,
  setMessages
}) => {
  const [inputPrompt, setInputPrompt] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    "Plan my daily schedule for deep focus",
    "How do I use Spaced Repetition for exams?",
    "Break down my goal to learn System Design",
    "How to overcome severe procrastination?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (customText?: string) => {
    const textToSend = customText || inputPrompt;
    if (!textToSend.trim() || isStreaming) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    const assistantMsgId = `assistant-${Date.now()}`;
    const initialAssistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg, initialAssistantMsg]);
    setInputPrompt("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend.trim(),
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to start AI streaming response.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.replace("data: ", "").trim();
            if (dataStr === "[DONE]") {
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                accumulatedText += parsed.text;
                setMessages(prev =>
                  prev.map(msg =>
                    msg.id === assistantMsgId ? { ...msg, content: accumulatedText } : msg
                  )
                );
              } else if (parsed.error) {
                accumulatedText += `\n\n*[Error: ${parsed.error}]*`;
                setMessages(prev =>
                  prev.map(msg =>
                    msg.id === assistantMsgId ? { ...msg, content: accumulatedText } : msg
                  )
                );
              }
            } catch (e) {
              // Ignore non-JSON line chunks
            }
          }
        }
      }
    } catch (err: any) {
      console.error("Chat Error:", err);
      setMessages(prev =>
        prev.map(msg =>
          msg.id === assistantMsgId
            ? { ...msg, content: "Sorry, an error occurred while connecting to LifeTrack AI." }
            : msg
        )
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        content: "Chat cleared! How can I assist you with your productivity today?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      }
    ]);
  };

  return (
    <div className={`h-[calc(100vh-7rem)] flex flex-col rounded-2xl border ${
      darkMode ? "bg-slate-900/80 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-800"
    }`}>
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm sm:text-base flex items-center space-x-2">
              <span>LifeTrack AI Assistant</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Streaming SSE
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">Powered by Gemini 3.6 Flash</p>
          </div>
        </div>

        <button
          onClick={clearChat}
          className={`p-2 rounded-xl text-xs font-medium border flex items-center space-x-1.5 transition-colors ${
            darkMode 
              ? "bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700" 
              : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
          }`}
          title="Clear Chat"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Clear Chat</span>
        </button>
      </div>

      {/* Message History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 mt-1">
                <Sparkles className="w-4 h-4" />
              </div>
            )}

            <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 shadow-sm relative group ${
              msg.role === "user"
                ? "bg-indigo-600 text-white rounded-tr-none"
                : darkMode 
                  ? "bg-slate-800/80 border border-slate-700/60 rounded-tl-none text-slate-200" 
                  : "bg-slate-100 border border-slate-200 rounded-tl-none text-slate-800"
            }`}>
              <div className="text-xs font-semibold mb-1 flex items-center justify-between opacity-80">
                <span>{msg.role === "user" ? "You" : "LifeTrack AI"}</span>
                <span className="text-[10px] opacity-60 ml-3">{msg.timestamp}</span>
              </div>

              {/* Message Content */}
              <div className="text-sm prose dark:prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-slate-950 prose-pre:p-3 prose-pre:rounded-xl">
                {msg.content ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  <div className="flex items-center space-x-2 text-indigo-400 font-medium text-xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating thoughts...</span>
                  </div>
                )}
              </div>

              {/* Copy Button */}
              {msg.role === "assistant" && msg.content && (
                <button
                  onClick={() => handleCopy(msg.id, msg.content)}
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg bg-slate-900/60 text-slate-400 hover:text-white transition-opacity"
                  title="Copy response"
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0 mt-1">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions Chips */}
      <div className="p-2 border-t border-slate-800/60 bg-slate-950/20 flex items-center space-x-2 overflow-x-auto scrollbar-none">
        <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 ml-2" />
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            disabled={isStreaming}
            className={`whitespace-nowrap px-3 py-1 rounded-full text-xs border transition-colors ${
              darkMode 
                ? "bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-700 hover:text-white" 
                : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200"
            }`}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-3 sm:p-4 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            placeholder="Ask LifeTrack AI anything (e.g. 'How do I optimize my morning routine?')..."
            disabled={isStreaming}
            className={`flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500/50 ${
              darkMode 
                ? "bg-slate-800/80 border-slate-700 text-slate-100 placeholder-slate-500" 
                : "bg-slate-100 border-slate-200 text-slate-800 placeholder-slate-400"
            }`}
          />
          <button
            type="submit"
            disabled={!inputPrompt.trim() || isStreaming}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-600/30 flex items-center space-x-1.5 transition-all"
          >
            {isStreaming ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
