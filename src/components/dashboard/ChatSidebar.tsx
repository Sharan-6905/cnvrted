"use client";
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, User, Mic, ArrowUp } from "lucide-react";

const WORKSPACES = ["My Workspace", "Acme Corp", "Side Project"];

const SEED_MESSAGES = [
  {
    role: "assistant",
    text: "Hey — what leads should we hunt down today?",
  },
  {
    role: "user",
    text: "Show me companies with recent funding in video marketing.",
  },
  {
    role: "assistant",
    text: "Found 7 qualified leads matching that signal. DUIU and Midsummer Studios have the strongest scores — both raised within 60 days and match your ICP on headcount and vertical.",
  },
  {
    role: "user",
    text: "Any exec hires I should know about?",
  },
  {
    role: "assistant",
    text: "Yes — Rezolve Ai brought on a new CMO from Microsoft and Amazon. New CMO hires typically trigger a content scale-up within 90 days. Worth a warm outreach.",
  },
];

export function ChatSidebar() {
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(SEED_MESSAGES);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send() {
    const text = input.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "On it — scanning for that signal now and surfacing the top matches." },
      ]);
    }, 700);
  }

  return (
    <aside className="w-[400px] shrink-0 h-full flex flex-col bg-white border-r border-black/[0.07]">
      {/* ── Workspace dropdown ───────────────────────── */}
      <div className="px-5 pt-5 pb-4 shrink-0">
        <div className="relative">
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#F7F7F7] border border-black/[0.08] text-[13px] font-medium text-ink hover:bg-[#F2F2F2] transition-colors"
          >
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-md bg-[#FAEEDA] flex items-center justify-center text-[9px] font-bold text-[#BA7517] shrink-0">
                C
              </span>
              {workspace}
            </div>
            <ChevronDown
              className="w-3.5 h-3.5 text-muted shrink-0 transition-transform"
              style={{ transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-black/[0.08] rounded-xl shadow-float z-50 overflow-hidden py-1">
              {WORKSPACES.map((ws) => (
                <button
                  key={ws}
                  onClick={() => { setWorkspace(ws); setDropdownOpen(false); }}
                  className={`w-full text-left px-4 py-2 text-[13px] hover:bg-[#FAFAFA] transition-colors ${
                    ws === workspace ? "text-[#BA7517] font-medium" : "text-ink"
                  }`}
                >
                  {ws}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Chat messages ────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-5 space-y-5 pb-4">
        {messages.map((msg, i) =>
          msg.role === "assistant" ? (
            <p key={i} className="text-[14px] leading-relaxed font-serif italic text-black/75 max-w-[92%]">
              {msg.text}
            </p>
          ) : (
            <div key={i} className="flex justify-end">
              <div className="max-w-[82%] px-4 py-2.5 rounded-2xl rounded-tr-sm bg-[#F0F0F0] text-ink text-[13px] leading-relaxed">
                {msg.text}
              </div>
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Pinned input bar ─────────────────────────── */}
      <div className="px-5 py-4 shrink-0 border-t border-black/[0.06]">
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-[22px] border border-black/[0.09] bg-[#FAFAFA]">
          {/* Avatar */}
          <div className="w-7 h-7 rounded-full bg-[#EDEDED] flex items-center justify-center shrink-0">
            <User className="w-3.5 h-3.5 text-muted" />
          </div>

          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Ask cnvrted anything…"
            className="flex-1 min-w-0 bg-transparent text-[13px] text-ink placeholder:text-black/35 outline-none"
          />

          {/* Mic */}
          <button className="w-7 h-7 rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-black/[0.05] transition-colors shrink-0">
            <Mic className="w-3.5 h-3.5" />
          </button>

          {/* Send */}
          <button
            onClick={send}
            className="w-7 h-7 rounded-full flex items-center justify-center bg-black text-white hover:bg-black/75 transition-colors shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
