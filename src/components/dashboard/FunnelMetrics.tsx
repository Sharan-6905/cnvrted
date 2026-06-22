"use client";
import React from "react";

export interface FunnelCounts {
  signals:   number;
  matches:   number;
  qualified: number;
  targets:   number;
}

export function FunnelMetrics({ counts }: { counts?: FunnelCounts }) {
  const c = counts ?? { signals: 0, matches: 0, qualified: 0, targets: 0 };

  const cols = [
    { label: "Signals",   value: c.signals,   amber: false },
    { label: "Matches",   value: c.matches,   amber: false },
    { label: "Qualified", value: c.qualified, amber: false },
    { label: "Targets",   value: c.targets,   amber: true  },
  ];

  return (
    <div className="flex items-center bg-white rounded-xl border border-black/[0.08] px-8 py-5">
      {cols.map((col, i) => (
        <React.Fragment key={col.label}>
          <div className="flex flex-col items-center gap-2 flex-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
              {col.label}
            </span>
            <span
              className="font-sans text-[36px] font-bold leading-none tabular-nums"
              style={{ color: col.amber ? "#BA7517" : "#000" }}
            >
              {col.value > 0 ? col.value : "—"}
            </span>
          </div>

          {i < cols.length - 1 && (
            <div
              className="h-[1px] w-12 mx-2 shrink-0 relative"
              style={{
                background: i === cols.length - 2
                  ? "rgba(186,117,23,0.4)"
                  : "rgba(0,0,0,0.08)",
              }}
            >
              {i === cols.length - 2 && (
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#BA7517]" />
              )}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
