"use client";
import React, { useState } from "react";
import {
  LayoutDashboard,
  Activity,
  Target,
  Users,
  Settings,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { ChatSidebar }   from "./ChatSidebar";
import { SignalTrace }   from "./SignalTrace";
import { FunnelMetrics } from "./FunnelMetrics";
import { LeadCard }      from "./LeadCard";

// ── Tabs ────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "company",     label: "Company Leads", Icon: LayoutDashboard },
  { id: "intent",      label: "Intent Leads",  Icon: Activity        },
  { id: "target",      label: "Target List",   Icon: Target          },
  { id: "competitors", label: "Competitors",   Icon: Users           },
  { id: "icp",         label: "ICP Config",    Icon: Settings        },
];

// ── Mock leads ──────────────────────────────────────────────────────────────
const LEADS = [
  {
    company: "Snackbar Studio",
    contact: "Rand Fishkin",
    signalType: "Intent",
    signalSource: "exa",
    score: 0.75,
    evidence:
      "Upcoming video game, the snack bar at the end of the world... what I need is help finding an agency or marketing contractor who's familiar with the world of video games. Open to agencies or consultants — just need someone who gets this space.",
  },
  {
    company: "DUIU",
    contact: "Growth Team",
    signalType: "Intent",
    signalSource: "news",
    score: 0.75,
    evidence:
      "DUIU has raised new funding to launch a social video platform designed to replace passive scrolling with participation-driven content. The raise signals an immediate ramp-up of product marketing and brand assets at scale.",
  },
  {
    company: "Rezolve Ai",
    contact: "Michele Fisher",
    signalType: "Intent",
    signalSource: "news",
    score: 0.75,
    evidence:
      "Rezolve Ai hires Microsoft and Amazon veteran Michele Fisher as CMO to back $360M 2026 guidance. New CMO hires typically trigger a content and creative scale-up within 90 days — high-confidence window for outreach.",
  },
];

// ── Integration badges ───────────────────────────────────────────────────────
function CrmIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
function GmailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M20 4H4C2.9 4 2 4.9 2 6v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
    </svg>
  );
}
function SlackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
      <path d="M5.042 15.165a2.528 2.528 0 01-2.52 2.523A2.528 2.528 0 010 15.165a2.527 2.527 0 012.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 012.521-2.52 2.527 2.527 0 012.521 2.52v6.313A2.528 2.528 0 018.834 24a2.528 2.528 0 01-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 01-2.521-2.52A2.528 2.528 0 018.834 0a2.528 2.528 0 012.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 012.521 2.521 2.528 2.528 0 01-2.521 2.521H2.522A2.528 2.528 0 010 8.834a2.528 2.528 0 012.522-2.521h6.312zm10.122 2.521a2.528 2.528 0 012.522-2.521A2.528 2.528 0 0124 8.834a2.528 2.528 0 01-2.522 2.521h-2.522V8.834zm-1.268 0a2.528 2.528 0 01-2.523 2.521 2.527 2.527 0 01-2.52-2.521V2.522A2.527 2.527 0 0115.165 0a2.528 2.528 0 012.523 2.522v6.312zm-2.523 10.122a2.528 2.528 0 012.523 2.522A2.528 2.528 0 0115.165 24a2.527 2.527 0 01-2.52-2.522v-2.522h2.52zm0-1.268a2.527 2.527 0 01-2.52-2.523 2.526 2.526 0 012.52-2.52h6.313A2.527 2.527 0 0124 15.165a2.528 2.528 0 01-2.522 2.523h-6.313z" />
    </svg>
  );
}
const INTEGRATIONS = [
  { label: "CRM",   Icon: CrmIcon   },
  { label: "Gmail", Icon: GmailIcon },
  { label: "Slack", Icon: SlackIcon },
];

// ── Dashboard ────────────────────────────────────────────────────────────────
export function Dashboard() {
  const [activeTab, setActiveTab] = useState("company");
  const [search, setSearch] = useState("");

  const filtered = LEADS.filter(
    (l) =>
      !search ||
      l.company.toLowerCase().includes(search.toLowerCase()) ||
      (l.contact ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
      {/* Left sidebar */}
      <ChatSidebar />

      {/* Main panel */}
      <main className="flex-1 min-w-0 h-full flex flex-col bg-[#F5F5F5]">

        {/* ── Header ──────────────────────────────────────────── */}
        <header className="shrink-0 bg-white border-b border-black/[0.07] px-6 h-14 flex items-center gap-3">
          <h1 className="text-[16px] font-bold text-ink tracking-tight">Company Leads</h1>

          {/* Status pill */}
          <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider"
               style={{ color: "#BA7517" }}>
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                    style={{ background: "#BA7517" }} />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5"
                    style={{ background: "#BA7517" }} />
            </span>
            Last Scan 2m 52s
          </div>

          <div className="flex-1" />

          {/* Integration badges */}
          <div className="flex items-center gap-1">
            {INTEGRATIONS.map(({ label, Icon }) => (
              <div
                key={label}
                title={label}
                className="w-[26px] h-[26px] rounded-full border border-black/[0.09] bg-[#F5F5F5] flex items-center justify-center text-muted hover:text-ink hover:bg-white hover:border-black/20 transition-all cursor-pointer"
              >
                <Icon />
              </div>
            ))}
          </div>

          {/* Export CSV */}
          <button className="text-[12px] text-muted hover:text-ink transition-colors">
            Export CSV
          </button>

          {/* Run Now */}
          <button
            className="px-4 py-1.5 rounded-full text-white text-[12px] font-semibold hover:opacity-80 transition-opacity"
            style={{ background: "#111" }}
          >
            Run Now
          </button>
        </header>

        {/* ── Scrollable body ─────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">

          {/* Signal Trace */}
          <SignalTrace qualified={13} />

          {/* Funnel */}
          <FunnelMetrics />

          {/* Tabs + toolbar in one white card */}
          <div className="bg-white rounded-xl border border-black/[0.08]">
            {/* Tab bar */}
            <nav className="flex items-center border-b border-black/[0.07] px-3 pt-1">
              {TABS.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => setActiveTab(id)}
                    className="flex items-center gap-1.5 px-3 py-2.5 text-[12.5px] whitespace-nowrap border-b-2 -mb-px transition-colors"
                    style={{
                      borderColor: active ? "#BA7517" : "transparent",
                      color: active ? "#111" : "#999",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <Icon
                      className="w-3.5 h-3.5"
                      style={{ color: active ? "#BA7517" : "#bbb" }}
                    />
                    {label}
                  </button>
                );
              })}
            </nav>

            {/* Toolbar */}
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="flex items-center gap-2 w-56 px-3 py-1.5 rounded-lg bg-[#F5F5F5] border border-black/[0.07]">
                <Search className="w-3.5 h-3.5 text-muted shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search intelligence…"
                  className="flex-1 bg-transparent text-[12px] text-ink placeholder:text-black/30 outline-none"
                />
              </div>

              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.08] bg-white text-[12px] text-muted hover:text-ink transition-colors">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filter
              </button>

              <div className="flex-1" />

              <div className="flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider"
                   style={{ color: "#BA7517" }}>
                <Activity className="w-3 h-3" />
                7 Intercepts Active
              </div>
            </div>
          </div>

          {/* Lead cards */}
          <div className="space-y-3">
            {filtered.length === 0 ? (
              <p className="text-[13px] text-muted text-center py-10">No leads match that search.</p>
            ) : (
              filtered.map((lead) => <LeadCard key={lead.company} {...lead} />)
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
