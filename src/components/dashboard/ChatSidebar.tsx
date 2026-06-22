"use client";
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Mic, ArrowUp } from "lucide-react";

const WORKSPACES = ["harn", "Acme Corp", "Side Project"];

const SEED_MESSAGES = [
  { role: "assistant", text: "Hey, What can i help you with :)" },
  { role: "user", text: "hey" },
  { role: "assistant", text: "what can i help u with" },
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
        { role: "assistant", text: "On it — scanning for that signal now." },
      ]);
    }, 700);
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
            <ChevronDown className="w-3.5 h-3.5 text-muted shrink-0" />
          </button>
          {dropdownOpen && (
            <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-black/[0.08] rounded-lg shadow-float z-50 overflow-hidden py-1">
              {WORKSPACES.map((ws) => (
                <button
                  key={ws}
                  onClick={() => { setWorkspace(ws); setDropdownOpen(false); }}
                  className={`w-full text-left px-3 py-2 text-[13px] hover:bg-[#FAFAFA] transition-colors ${
                    ws === workspace ? "font-medium" : "text-ink"
                  }`}
                  style={{ color: ws === workspace ? "#BA7517" : undefined }}
                >
                  {ws}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-5 space-y-4 pb-4">
        {messages.map((msg, i) =>
          msg.role === "assistant" ? (
            <p key={i} className="text-[15px] leading-snug font-serif italic text-ink/80">
              {msg.text}
            </p>
          ) : (
            <div key={i} className="flex justify-end">
              <div className="px-4 py-2 rounded-2xl rounded-tr-sm bg-[#EFEFEF] text-ink text-[13px] leading-relaxed">
                {msg.text}
              </div>
            </div>
          )
        )}
        <div ref={bottomRef} />
      </div>

      {/* Pinned input */}
      <div className="px-4 pb-5 shrink-0">
        <p className="text-[12px] text-muted mb-2 pl-1">Lets find your customer</p>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-[22px] border border-black/[0.09] bg-white">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Find leads, enrich data!"
            className="flex-1 min-w-0 bg-transparent text-[13px] text-ink placeholder:text-black/30 outline-none"
          />
          <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.06] text-muted hover:bg-black/[0.10] transition-colors shrink-0">
            <Mic className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={send}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-black text-white hover:bg-black/75 transition-colors shrink-0"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
