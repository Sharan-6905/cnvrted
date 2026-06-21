"use client";
import React, { useState } from "react";
import { Sparkles, Send, Loader2, Undo2 } from "lucide-react";
import { refine, undoRefine } from "../lib/api";

type Msg = { role: "user" | "bot"; text: string; canUndo?: boolean };

export function AskCnvrted({ onRefined }: { onRefined: (rebuilding: boolean) => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", text }]);
    try {
      const res = await refine(text);
      const note = res.removed ? ` (dropped ${res.removed})` : "";
      setMsgs((m) => [...m, { role: "bot", text: (res.reply || "Updated.") + note, canUndo: true }]);
      onRefined(res.rebuilding);
    } catch {
      setMsgs((m) => [...m, { role: "bot", text: "Sorry, that didn't go through — try again." }]);
    } finally {
      setBusy(false);
    }
  }

  async function undo() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await undoRefine();
      setMsgs((m) => [...m, { role: "bot", text: res.reply }]);
      onRefined(res.rebuilding);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="px-3 pb-2 shrink-0">
      <div className="rounded-lg border border-border bg-surface-raised p-2.5">
        <div className="flex items-center gap-1.5 mb-2 text-[11px] font-semibold text-ink">
          <Sparkles className="h-3.5 w-3.5 text-accent" /> Ask cnvrted
        </div>

        {msgs.length > 0 && (
          <div className="max-h-44 overflow-y-auto space-y-2 mb-2 pr-1">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === "user" ? "text-right" : ""}>
                <span
                  className={`inline-block text-[11px] leading-snug px-2 py-1 rounded-lg ${
                    m.role === "user"
                      ? "bg-accent/10 text-ink"
                      : "bg-canvas border border-border text-muted"
                  }`}
                >
                  {m.text}
                </span>
                {m.canUndo && i === msgs.length - 1 && (
                  <button
                    onClick={undo}
                    disabled={busy}
                    className="mt-1 text-[10px] text-muted hover:text-accent inline-flex items-center gap-1"
                  >
                    <Undo2 className="h-3 w-3" /> Undo
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="relative">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            disabled={busy}
            placeholder="&ldquo;these aren&rsquo;t my buyers&hellip;&rdquo;"
            className="w-full bg-canvas border border-border rounded-md pl-2.5 pr-8 py-1.5 text-xs text-ink placeholder:text-muted/60 focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-60"
          />
          <button
            onClick={send}
            disabled={busy}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted hover:text-accent"
          >
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
          </button>
        </div>
        <p className="mt-1.5 text-[9px] text-muted/60 leading-tight">Tell it what to fix — it reshapes your list.</p>
      </div>
    </div>
  );
}
