"use client";
import React, { useState } from "react";
import { ChevronDown, ChevronRight, Activity } from "lucide-react";

const STAGES = [
  { label: "Funding Agent", value: "74 signals" },
  { label: "Intent Agent",  value: "38 signals" },
  { label: "News Agent",    value: "68 signals" },
  { label: "Pre-filter",   value: "143 passed"  },
  { label: "Final Judge",  value: "13 kept"     },
];

const TOTAL_DOTS = 10;

export function SignalTrace({ qualified = 13 }: { qualified?: number }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-white rounded-xl border border-black/[0.08] px-5 py-4">
      {/* Header row */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="text-muted hover:text-ink transition-colors shrink-0"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <Activity className="w-4 h-4 text-[#BA7517] shrink-0" />

        <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.15em] text-muted">
          Signal Trace
        </span>

        {/* Dotted progress bar */}
        <div className="flex-1 flex items-center gap-[5px]">
          {Array.from({ length: TOTAL_DOTS }).map((_, i) => {
            const isLast = i === TOTAL_DOTS - 1;
            return (
              <span
                key={i}
                className="rounded-full shrink-0"
                style={{
                  width:  isLast ? 10 : 6,
                  height: isLast ? 10 : 6,
                  background: isLast ? "#BA7517" : "rgba(186,117,23,0.22)",
                }}
              />
            );
          })}
        </div>

        {/* Qualified badge */}
        <span
          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0"
          style={{ background: "#FAEEDA", color: "#633806" }}
        >
          {qualified} qualified
        </span>

        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="flex items-center gap-0.5 text-[11px] text-[#BA7517] hover:underline shrink-0"
          >
            Expand <ChevronRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Expanded stage breakdown */}
      {!collapsed && (
        <div className="mt-3.5 pt-3.5 border-t border-black/[0.05] grid grid-cols-5 gap-2">
          {STAGES.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-[9px] font-mono uppercase tracking-wider text-muted">{s.label}</p>
              <p className="text-[13px] font-semibold text-ink mt-0.5">{s.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
