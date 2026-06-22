"use client";
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Mic, ArrowUp } from "lucide-react";

const WORKSPACES = ["harn", "Acme Corp", "Side Project"];

const SEED: { role: "assistant" | "user"; text: string }[] = [
  { role: "assistant", text: "Hey, What can i help you with :)" },
  { role: "user",      text: "hey" },
  { role: "assistant", text: "what can i help u with" },
];

// Simple canned responses based on keywords
function getReply(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("lead") || t.includes("company"))
    return "Found 7 leads matching that. Top picks: DUIU (+$4M), Rezolve Ai (new CMO). Want me to filter by score?";
  if (t.includes("fund") || t.includes("raise") || t.includes("money"))
    return "3 companies raised in the last 30 days that match your ICP. Midsummer Studios ($2M) has the highest intent score at 0.72.";
  if (t.includes("cmo") || t.includes("hire") || t.includes("exec"))
    return "Rezolve Ai hired a CMO from Microsoft last week. New exec hires typically trigger content scale-up within 90 days — strong signal.";
  if (t.includes("score") || t.includes("qualify"))
    return "Your current threshold is 0.68. 13 companies passed. Snackbar Studio and DUIU both sit at 0.75 — top of the list.";
  if (t.includes("filter") || t.includes("search"))
    return "You can filter by signal type (funding, intent, news), score range, or source. Want me to apply a filter to the main panel?";
  return "On it — scanning for that signal now and surfacing the top matches in the main panel.";
}

export function ChatSidebar() {
  const [workspace, setWorkspace]       = useState(WORKSPACES[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [input, setInput]               = useState("");
  const [messages, setMessages]         = useState<{ role: "assistant" | "user"; text: string }[]>(SEED);
  const [typing, setTyping]             = useState(false);
  const bottomRef                       = useRef<HTMLDivElement>(null);
  const inputRef                        = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  function send() {
    const text = input.trim();
    if (!text || typing) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setTyping(true);
    const delay = 600 + Math.random() * 600;
    setTimeout(() => {
      setMessages((prev) => [...prev, { role: "assistant", text: getReply(text) }]);
      setTyping(false);
    }, delay);
  }

  return (
    <aside className="w-[300px] shrink-0 h-full flex flex-col bg-white border-r border-black/[0.07]">
      {/* Wordmark */}
      <div className="px-5 pt-5 pb-3 shrink-0">
        <span className="font-bold text-[15px] tracking-tight text-ink">CNVRTED</span>
      </div>

      {/* Workspace dropdown */}
      <div className="px-4 pb-4 shrink-0">
        <div className="relative">
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-black/[0.09] text-[13px] text-ink hover:bg-[#FAFAFA] transition-colors"
          >
            <span>{workspace}</span>
            <ChevronDown
              className="w-3.5 h-3.5 text-muted shrink-0 transition-transform"
              style={{ transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </button>
          {dropdownOpen && (
            <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-black/[0.08] rounded-lg shadow-float z-50 overflow-hidden py-1">
              {WORKSPACES.map((ws) => (
                <button
                  key={ws}
                  onClick={() => { setWorkspace(ws); setDropdownOpen(false); }}
                  className="w-full text-left px-3 py-2 text-[13px] hover:bg-[#FAFAFA] transition-colors"
                  style={{ color: ws === workspace ? "#BA7517" : "#000", fontWeight: ws === workspace ? 500 : 400 }}
                >
                  {ws}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-5 space-y-4 pb-3">
        {messages.map((msg, i) =>
          msg.role === "assistant" ? (
            <p key={i} className="text-[14.5px] leading-snug font-serif italic text-ink/80 max-w-[92%]">
              {msg.text}
            </p>
          ) : (
            <div key={i} className="flex justify-end">
              <div className="max-w-[82%] px-4 py-2 rounded-2xl rounded-tr-sm bg-[#EFEFEF] text-ink text-[13px] leading-relaxed">
                {msg.text}
              </div>
            </div>
          )
        )}

        {/* Typing indicator */}
        {typing && (
          <div className="flex items-center gap-1.5 pl-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-black/25"
                style={{
                  animation: "bounce 1.2s infinite",
                  animationDelay: `${i * 0.2}s`,
                }}
              />
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Pinned input */}
      <div className="px-4 pb-5 shrink-0 border-t border-black/[0.05] pt-3">
        <p className="text-[12px] text-muted mb-2 pl-0.5">Lets find your customer</p>
        <div
          className="flex items-center gap-2 px-3 py-2.5 rounded-[22px] border bg-white transition-all"
          style={{ borderColor: "rgba(0,0,0,0.09)" }}
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Find leads, enrich data!"
            disabled={typing}
            className="flex-1 min-w-0 bg-transparent text-[13px] text-ink placeholder:text-black/30 outline-none disabled:opacity-50"
          />
          <button
            className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.06] text-muted hover:bg-black/[0.10] transition-colors shrink-0"
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={send}
            disabled={!input.trim() || typing}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0"
            style={{
              background: input.trim() && !typing ? "#000" : "rgba(0,0,0,0.08)",
              color: input.trim() && !typing ? "#fff" : "rgba(0,0,0,0.3)",
            }}
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-5px); }
        }
      `}</style>
    </aside>
  );
}
