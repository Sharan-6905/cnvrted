"use client";
import React, { useState } from "react";
import { ChevronDown, ChevronUp, ExternalLink, Zap } from "lucide-react";

interface LeadCardProps {
  company: string;
  contact: string;
  signalLabel: string;
  score: number;  // 0–1
  evidence: string;
  sourceUrl?: string;
}

function ScoreRing({ score }: { score: number }) {
  const R = 20;
  const circ = 2 * Math.PI * R;
  return (
    <div className="relative flex items-center justify-center w-[52px] h-[52px] shrink-0">
      <svg width="52" height="52" viewBox="0 0 52 52" className="-rotate-90">
        <circle cx="26" cy="26" r={R} fill="none" stroke="#F2F2F2" strokeWidth="3.5" />
        <circle
          cx="26" cy="26" r={R}
          fill="none"
          stroke="#BA7517"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={`${circ * score} ${circ}`}
        />
      </svg>
      <span className="absolute text-[11px] font-mono font-bold" style={{ color: "#BA7517" }}>
        {score.toFixed(2)}
      </span>
    </div>
  );
}

export function LeadCard({ company, contact, signalLabel, score, evidence, sourceUrl = "#" }: LeadCardProps) {
  const [headerCollapsed, setHeaderCollapsed] = useState(false);
  const [evidenceExpanded, setEvidenceExpanded] = useState(false);
  const PREVIEW_LEN = 160;

  return (
    <div className="bg-white rounded-xl border border-black/[0.08] p-5">
      {/* Card header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-[15px] font-semibold text-ink leading-snug">{company}</p>
          <p className="text-[12px] text-muted mt-0.5">{contact}</p>
        </div>
        <button
          onClick={() => setHeaderCollapsed((v) => !v)}
          className="flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.12em] text-muted hover:text-ink transition-colors"
        >
          Intercepted Evidence
          {headerCollapsed ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </button>
      </div>

      {!headerCollapsed && (
        <>
          {/* Signal pill + score ring */}
          <div className="flex items-center gap-3 mb-4">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium"
              style={{ background: "#FAEEDA", color: "#633806" }}
            >
              <Zap className="w-3 h-3" />
              {signalLabel}
            </span>
            <ScoreRing score={score} />
          </div>

          {/* Evidence sub-box */}
          <div className="rounded-lg bg-[#F7F7F7] border border-black/[0.05] p-3.5">
            {/* Sub-box header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider"
                  style={{ background: "#FAEEDA", color: "#633806" }}
                >
                  Intent
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-muted">
                  intercepted
                </span>
              </div>
              <a
                href={sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-0.5 text-[11px] hover:underline"
                style={{ color: "#BA7517" }}
              >
                Source <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            {/* Quoted text */}
            <blockquote className="text-[12px] text-black/65 leading-relaxed border-l-2 pl-3 italic"
              style={{ borderColor: "rgba(186,117,23,0.35)" }}>
              {evidenceExpanded
                ? evidence
                : evidence.length > PREVIEW_LEN
                ? evidence.slice(0, PREVIEW_LEN) + "…"
                : evidence}
            </blockquote>

            {evidence.length > PREVIEW_LEN && (
              <button
                onClick={() => setEvidenceExpanded((v) => !v)}
                className="mt-1.5 text-[11px] hover:underline"
                style={{ color: "#BA7517" }}
              >
                {evidenceExpanded ? "[Collapse]" : "[Read full]"}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
