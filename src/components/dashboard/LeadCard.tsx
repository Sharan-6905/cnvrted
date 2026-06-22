"use client";
import React, { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Zap, X } from "lucide-react";

export interface Lead {
  company: string;
  contact?: string;
  signalType: string;
  signalSource: string;
  score?: number | null;
  evidence: string;
  sourceUrl?: string;
  // Optional manual-remove handler (the X on a row). Omitted on tabs where
  // removing makes no sense (Target List / Competitors render their own views).
  onRemove?: () => void;
}

function ScoreRing({ score }: { score: number }) {
  const R = 18;
  const circ = 2 * Math.PI * R;
  return (
    <div className="relative flex items-center justify-center w-11 h-11 shrink-0">
      <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
        <circle cx="22" cy="22" r={R} fill="none" stroke="#F0F0F0" strokeWidth="3" />
        <circle cx="22" cy="22" r={R} fill="none" stroke="#BA7517" strokeWidth="3"
          strokeLinecap="round" strokeDasharray={`${circ * score} ${circ}`} />
      </svg>
      <span className="absolute font-mono text-[10px] font-bold" style={{ color: "#BA7517" }}>
        {score.toFixed(2)}
      </span>
    </div>
  );
}

export function LeadCard({ company, contact, signalType, signalSource, score, evidence, sourceUrl = "#", onRemove }: Lead) {
  const [collapsed, setCollapsed] = useState(false);
  const [readFull, setReadFull]   = useState(false);
  const PREVIEW = 140;

  return (
    <div className="bg-white rounded-xl border border-black/[0.08] px-5 py-4">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-sans text-[15px] font-semibold text-ink leading-snug">
            {company}{contact ? ` (${contact})` : ""}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0 ml-4">
          <button
            onClick={() => setCollapsed((v) => !v)}
            className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted hover:text-ink transition-colors"
          >
            Intercepted Evidence
            {collapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>
          {onRemove && (
            <button
              onClick={onRemove}
              title="Remove this lead"
              className="text-muted/50 hover:text-cut transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {!collapsed && (
        <div className="flex gap-5">
          {/* Left: pill + ring */}
          <div className="flex flex-col gap-3 shrink-0 w-[140px]">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-sans text-[11px] font-medium w-fit"
              style={{ background: "#FAEEDA", color: "#633806" }}
            >
              <Zap className="w-3 h-3" style={{ color: "#BA7517" }} />
              {signalType} · <span className="opacity-70">{signalSource}</span>
            </span>
            {typeof score === "number" && <ScoreRing score={score} />}
          </div>

          {/* Right: evidence box */}
          <div className="flex-1 min-w-0 bg-[#F7F7F7] rounded-lg border border-black/[0.05] p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                  style={{ background: "#FAEEDA", color: "#633806" }}>
                  {signalType}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">· Intercepted</span>
              </div>
              <a href={sourceUrl} target="_blank" rel="noreferrer"
                className="flex items-center gap-0.5 font-sans text-[11px] hover:underline"
                style={{ color: "#BA7517" }}>
                Source <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <p className="font-sans text-[12px] text-black/65 leading-relaxed">
              {readFull ? evidence : evidence.slice(0, PREVIEW) + (evidence.length > PREVIEW ? "…" : "")}
            </p>

            {evidence.length > PREVIEW && (
              <button onClick={() => setReadFull((v) => !v)}
                className="mt-1 font-sans text-[11px] font-medium hover:underline"
                style={{ color: "#BA7517" }}>
                [{readFull ? "READ LESS" : "READ FULL"}]
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
