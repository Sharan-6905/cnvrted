"use client";
import React from "react";

const COLS = [
  { label: "Signals",   value: "200", amber: false },
  { label: "Matches",   value: "120", amber: false },
  { label: "Qualified", value: "56",  amber: false },
  { label: "Targets",   value: "13",  amber: true  },
];

export function FunnelMetrics() {
  return (
    <div className="flex items-center bg-white rounded-xl border border-black/[0.08] px-8 py-5">
      {COLS.map((col, i) => (
        <React.Fragment key={col.label}>
          <div className="flex flex-col items-center gap-2 flex-1">
            <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-muted">
              {col.label}
            </span>
            <span
              className="text-[36px] font-bold leading-none tabular-nums"
              style={{ color: col.amber ? "#BA7517" : "#000" }}
            >
              {col.value}
            </span>
          </div>

          {i < COLS.length - 1 && (
            <div
              className="h-[1px] w-12 mx-2 shrink-0 relative"
              style={{
                background: i === COLS.length - 2
                  ? "rgba(186,117,23,0.5)"
                  : "rgba(0,0,0,0.09)",
              }}
            >
              {/* Small dot on connector */}
              <span
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#BA7517]"
                style={{ display: i === COLS.length - 2 ? "block" : "none" }}
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
