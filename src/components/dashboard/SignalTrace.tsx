"use client";
import React, { useState } from "react";
import { ChevronDown, ChevronRight, Activity } from "lucide-react";

export interface SignalStage {
  label: string;
  value: string;
}

interface SignalTraceProps {
  qualified?: number;
  stages?: SignalStage[];
}

const TOTAL_DOTS = 12;

export function SignalTrace({ qualified = 0, stages = [] }: SignalTraceProps) {
  const [hidden, setHidden]     = useState(false);
  const [expanded, setExpanded] = useState(false);

  if (hidden) return null;

  return (
    <div className="bg-white rounded-xl border border-black/[0.08] px-5 py-3.5">
      <div className="flex items-center gap-2.5">
        <button onClick={() => setHidden(true)} className="text-muted hover:text-ink transition-colors shrink-0">
          <ChevronDown className="w-4 h-4" />
        </button>

        <Activity className="w-3.5 h-3.5 shrink-0" style={{ color: "#BA7517" }} />

        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">
          Signal Trace
        </span>

        <div className="flex-1 flex items-center gap-[4px]">
          {Array.from({ length: TOTAL_DOTS }).map((_, i) => {
            const isLast = i === TOTAL_DOTS - 1;
            return (
              <span
                key={i}
                className="rounded-full shrink-0 block"
                style={{
                  width:  isLast ? 9 : 5,
                  height: isLast ? 9 : 5,
                  background: isLast
                    ? qualified > 0 ? "#BA7517" : "rgba(0,0,0,0.12)"
                    : "rgba(0,0,0,0.12)",
                }}
              />
            );
          })}
        </div>

        <span
          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold font-sans shrink-0"
          style={{ background: "#FAEEDA", color: "#633806" }}
        >
          {qualified > 0 ? `${qualified} qualified` : "no scan yet"}
        </span>

        {stages.length > 0 && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="flex items-center gap-0.5 text-[11px] font-mono font-medium shrink-0 hover:underline"
            style={{ color: "#BA7517" }}
          >
            {expanded ? "COLLAPSE" : "EXPAND"}
            <ChevronRight
              className="w-3 h-3 transition-transform"
              style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
            />
          </button>
        )}
      </div>

      {expanded && stages.length > 0 && (
        <div
          className="mt-3 pt-3 border-t border-black/[0.05] grid gap-2"
          style={{ gridTemplateColumns: `repeat(${stages.length}, 1fr)` }}
        >
          {stages.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-mono text-[9px] uppercase tracking-wider text-muted">{s.label}</p>
              <p className="font-sans text-[13px] font-semibold text-ink mt-0.5">{s.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
