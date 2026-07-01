"use client";
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Mic, ArrowUp, Plus, LogOut } from "lucide-react";
import { notifySoon } from "../../lib/toast";

type Message = { role: "assistant" | "user"; text: string };

interface ChatSidebarProps {
  onSend?: (msg: string) => Promise<string>;
  profiles?: { id: string; name: string }[];
  activeProfileId?: string;
  activeName?: string;
  onSwitchProfile?: (id: string) => void;
  onNewProfile?: () => void;
  onLogout?: () => void;
}

export function ChatSidebar({ onSend, profiles, activeProfileId, activeName, onSwitchProfile, onNewProfile, onLogout }: ChatSidebarProps = {}) {
  const workspaceList = profiles && profiles.length
    ? profiles
    : [{ id: activeProfileId || "", name: activeName || "My Workspace" }];
  const activeLabel = activeName
    || workspaceList.find((w) => w.id === activeProfileId)?.name
    || "My Workspace";
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [input, setInput]               = useState("");
  const [messages, setMessages]         = useState<Message[]>([]);
  const [typing, setTyping]             = useState(false);
  const bottomRef                       = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  async function send() {
    const text = input.trim();
    if (!text || typing) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setTyping(true);
    try {
      const reply = onSend
        ? await onSend(text)
        : await new Promise<string>((r) =>
            setTimeout(() => r("Backend not connected yet — integration coming soon."), 800)
          );
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong refining your list — try again." },
      ]);
    } finally {
      setTyping(false);
    }
  }

  return (
    <aside className="w-[300px] shrink-0 h-full flex flex-col bg-white border-r border-black/[0.07]">
      {/* Wordmark */}
      <div className="px-5 pt-5 pb-3 shrink-0">
        <span className="font-sans font-bold text-[18px] tracking-tight text-ink whitespace-nowrap">
          cnvrted <span style={{ color: "#BA7517" }}>v1.5</span>
          <span className="ml-1.5 text-[9px] font-mono uppercase tracking-widest text-muted border border-black/[0.12] rounded px-1 py-0.5 align-middle">
            beta
          </span>
        </span>
      </div>

      {/* Workspace dropdown */}
      <div className="px-4 pb-4 shrink-0">
        <div className="relative">
          <button
            onClick={() => setDropdownOpen((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-white border border-black/[0.09] text-[13px] text-ink hover:bg-[#FAFAFA] transition-colors font-sans"
          >
            <span>{activeLabel}</span>
            <ChevronDown
              className="w-3.5 h-3.5 text-muted shrink-0 transition-transform"
              style={{ transform: dropdownOpen ? "rotate(180deg)" : "rotate(0deg)" }}
            />
          </button>
          {dropdownOpen && (
            <div className="absolute top-full mt-1 left-0 right-0 bg-white border border-black/[0.08] rounded-lg shadow-float z-50 overflow-hidden py-1">
              {workspaceList.map((ws) => (
                <button
                  key={ws.id || ws.name}
                  onClick={() => { onSwitchProfile?.(ws.id); setDropdownOpen(false); }}
                  className="w-full text-left px-3 py-2 text-[13px] font-sans hover:bg-[#FAFAFA] transition-colors truncate"
                  style={{ color: ws.id === activeProfileId ? "#BA7517" : "#000", fontWeight: ws.id === activeProfileId ? 500 : 400 }}
                >
                  {ws.name}
                </button>
              ))}
              {onNewProfile && (
                <>
                  <div className="border-t border-black/[0.06] my-1" />
                  <button
                    onClick={() => { setDropdownOpen(false); onNewProfile(); }}
                    className="w-full text-left px-3 py-2 text-[13px] font-sans inline-flex items-center gap-1.5 hover:bg-[#FAFAFA] transition-colors"
                    style={{ color: "#BA7517" }}
                  >
                    <Plus className="w-3.5 h-3.5" /> New profile
                  </button>
                </>
              )}
              {onLogout && (
                <>
                  <div className="border-t border-black/[0.06] my-1" />
                  <button
                    onClick={() => { setDropdownOpen(false); onLogout(); }}
                    className="w-full text-left px-3 py-2 text-[13px] font-sans inline-flex items-center gap-1.5 hover:bg-[#FAFAFA] transition-colors text-muted"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Log out
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-5 space-y-4 pb-3">
        {messages.length === 0 && !typing && (
          <p className="font-sans text-[13px] text-muted leading-relaxed mt-2">
            Tell me what to refine in plain English — I&rsquo;ll reshape your list.
          </p>
        )}

        {messages.map((msg, i) =>
          msg.role === "assistant" ? (
            <p key={i} className="font-sans text-[13px] leading-relaxed text-ink/80 max-w-[92%]">
              {msg.text}
            </p>
          ) : (
            <div key={i} className="flex justify-end">
              <div className="max-w-[82%] px-4 py-2 rounded-2xl rounded-tr-sm bg-[#EFEFEF] text-ink text-[13px] font-sans leading-relaxed">
                {msg.text}
              </div>
            </div>
          )
        )}

        {typing && (
          <div className="flex items-center gap-1.5 pl-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1.5 h-1.5 rounded-full bg-black/25 block"
                style={{ animation: "bounce 1.2s infinite", animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Pinned input */}
      <div className="px-4 pb-5 shrink-0 border-t border-black/[0.05] pt-3">
        <p className="font-sans text-[12px] text-muted mb-2 pl-0.5">Refine your leads</p>
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-[22px] border border-black/[0.09] bg-white">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder={`e.g. "these aren't my buyers"`}
            disabled={typing}
            className="flex-1 min-w-0 bg-transparent text-[13px] font-sans text-ink placeholder:text-black/30 outline-none disabled:opacity-50"
          />
          <button
            onClick={() => notifySoon("Voice input — coming soon")}
            title="Coming soon"
            className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.06] text-muted hover:bg-black/10 transition-colors shrink-0">
            <Mic className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={send}
            disabled={!input.trim() || typing}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all shrink-0"
            style={{
              background: input.trim() && !typing ? "#000" : "rgba(0,0,0,0.08)",
              color:      input.trim() && !typing ? "#fff" : "rgba(0,0,0,0.25)",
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
