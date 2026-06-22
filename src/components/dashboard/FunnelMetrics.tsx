"use client";
import React from "react";

const COLS = [
  { label: "Signals",   value: "200", amber: false },
  { label: "Matches",   value: "143", amber: false },
  { label: "Qualified", value: "31",  amber: false },
  { label: "Targets",   value: "13",  amber: true  },
];

export function FunnelMetrics() {
  return (
    <div className="flex items-center bg-white rounded-xl border border-black/[0.08] px-6 py-5">
      {COLS.map((col, i) => (
        <React.Fragment key={col.label}>
          <div className="flex-1 flex flex-col items-center gap-1.5">
            <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-muted">
              {col.label}
            </span>
            <span
              className="text-[28px] font-bold leading-none tabular-nums"
              style={{ color: col.amber ? "#BA7517" : "#000" }}
            >
              {col.value}
            </span>
          </div>

          {i < COLS.length - 1 && (
            <div
              className="h-px w-10 mx-1 shrink-0"
              style={{
                background:
                  i === COLS.length - 2
                    ? "rgba(186,117,23,0.4)"
                    : "rgba(0,0,0,0.08)",
              }}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
