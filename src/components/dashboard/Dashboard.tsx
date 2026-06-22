"use client";
import React, { useState } from "react";
import { LayoutDashboard, Activity, Target, Users, Settings, Search, SlidersHorizontal, Download, Play, FileText } from "lucide-react";
import { ChatSidebar }   from "./ChatSidebar";
import { SignalTrace }   from "./SignalTrace";
import { FunnelMetrics } from "./FunnelMetrics";
import { LeadCard, Lead } from "./LeadCard";

// ── Tabs ─────────────────────────────────────────────────────────────────────
const TABS = [
  { id: "company",     label: "Company Leads", Icon: LayoutDashboard },
  { id: "intent",      label: "Intent Leads",  Icon: Activity        },
  { id: "target",      label: "Target List",   Icon: Target          },
  { id: "competitors", label: "Competitors",   Icon: Users           },
  { id: "icp",         label: "ICP Config",    Icon: Settings        },
];

// ── Integration badge icons ───────────────────────────────────────────────────
function CrmIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5" stroke="currentColor"
      strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function GmailIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg">
      <path fill="#4caf50" d="M45,16.2l-5,2.75l-5,4.75L35,40h7c1.657,0,3-1.343,3-3V16.2z"/>
      <path fill="#1e88e5" d="M3,16.2l3.614,1.71L13,23.7V40H6c-1.657,0-3-1.343-3-3V16.2z"/>
      <polygon fill="#e53935" points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17"/>
      <path fill="#c62828" d="M3,12.298V16.2l10,7.5V11.2L9.876,8.859C9.132,8.301,8.228,8,7.298,8h0C4.924,8,3,9.924,3,12.298z"/>
      <path fill="#fbc02d" d="M45,12.298V16.2l-10,7.5V11.2l3.124-2.341C38.868,8.301,39.772,8,40.702,8h0C43.076,8,45,9.924,45,12.298z"/>
    </svg>
  );
}

function SlackIcon() {
  return (
    <svg viewBox="73 73 124 124" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg">
      <path fill="#E01E5A" d="M99.4 151.2c0 7.1-5.8 12.9-12.9 12.9-7.1 0-12.9-5.8-12.9-12.9 0-7.1 5.8-12.9 12.9-12.9h12.9v12.9z"/>
      <path fill="#E01E5A" d="M105.9 151.2c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9v32.3c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9v-32.3z"/>
      <path fill="#36C5F0" d="M118.8 99c-7.1 0-12.9-5.8-12.9-12.9 0-7.1 5.8-12.9 12.9-12.9 7.1 0 12.9 5.8 12.9 12.9V99h-12.9z"/>
      <path fill="#36C5F0" d="M118.8 105.6c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H86.5c-7.1 0-12.9-5.8-12.9-12.9s5.8-12.9 12.9-12.9h32.3z"/>
      <path fill="#2EB67D" d="M170.6 118.5c0-7.1 5.8-12.9 12.9-12.9 7.1 0 12.9 5.8 12.9 12.9 0 7.1-5.8 12.9-12.9 12.9h-12.9v-12.9z"/>
      <path fill="#2EB67D" d="M164.1 118.5c0 7.1-5.8 12.9-12.9 12.9-7.1 0-12.9-5.8-12.9-12.9V86.2c0-7.1 5.8-12.9 12.9-12.9 7.1 0 12.9 5.8 12.9 12.9v32.3z"/>
      <path fill="#ECB22E" d="M151.2 170.3c7.1 0 12.9 5.8 12.9 12.9 0 7.1-5.8 12.9-12.9 12.9-7.1 0-12.9-5.8-12.9-12.9v-12.9h12.9z"/>
      <path fill="#ECB22E" d="M151.2 163.8c-7.1 0-12.9-5.8-12.9-12.9 0-7.1 5.8-12.9 12.9-12.9h32.3c7.1 0 12.9 5.8 12.9 12.9 0 7.1-5.8 12.9-12.9 12.9h-32.3z"/>
    </svg>
  );
}

const INTEGRATIONS = [
  { label: "CRM",   Icon: CrmIcon   },
  { label: "Gmail", Icon: GmailIcon },
  { label: "Slack", Icon: SlackIcon },
];

// ── Props (ready for backend wiring) ─────────────────────────────────────────
interface DashboardProps {
  leads?: Lead[];
  funnelCounts?: { signals: number; matches: number; qualified: number; targets: number };
  signalStages?: { label: string; value: string }[];
  qualifiedCount?: number;
  lastScan?: string;
  interceptsActive?: number;
  isScanning?: boolean;
  onRunScan?: () => void;
  onExport?: () => void;
  onExportNotion?: () => void;
  // Per-row X on lead cards (company / intent tabs). Maps company name → removeLead.
  onRemove?: (company: string) => void;
  // Controlled tab — when provided, the parent owns which dataset is shown.
  activeTab?: string;
  onTabChange?: (id: string) => void;
  // For non-lead tabs (Target List / Competitors / ICP Config) the parent supplies
  // a fully-rendered view; when present it replaces the lead-card list + toolbar.
  customBody?: React.ReactNode;
  // Forwarded to the chat sidebar (refine chatbot + profile switcher).
  chat?: React.ComponentProps<typeof ChatSidebar>;
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyLeads() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-10 h-10 rounded-full bg-[#FAEEDA] flex items-center justify-center mb-4">
        <Activity className="w-5 h-5" style={{ color: "#BA7517" }} />
      </div>
      <p className="font-sans text-[14px] font-medium text-ink mb-1">No leads yet</p>
      <p className="font-sans text-[12px] text-muted max-w-[220px]">
        Run a scan to start intercepting signals from your ICP.
      </p>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
export function Dashboard({
  leads = [],
  funnelCounts,
  signalStages = [],
  qualifiedCount = 0,
  lastScan,
  interceptsActive = 0,
  isScanning = false,
  onRunScan,
  onExport,
  onExportNotion,
  onRemove,
  activeTab: controlledTab,
  onTabChange,
  customBody,
  chat,
}: DashboardProps) {
  const [tabState, setTabState] = useState("company");
  const activeTab = controlledTab ?? tabState;
  const setActiveTab = (id: string) => (onTabChange ? onTabChange(id) : setTabState(id));
  const [search, setSearch]       = useState("");
  const title = TABS.find((t) => t.id === activeTab)?.label ?? "Leads";
  const isLeadTab = activeTab === "company" || activeTab === "intent";

  const filtered = leads.filter(
    (l) =>
      !search ||
      l.company.toLowerCase().includes(search.toLowerCase()) ||
      (l.contact ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white">
      <ChatSidebar {...(chat || {})} />

      <main className="flex-1 min-w-0 h-full flex flex-col" style={{ background: "#F5F5F5" }}>

        {/* ── Header ────────────────────────────────────────── */}
        <header className="shrink-0 bg-white border-b border-black/[0.07] px-6 h-14 flex items-center gap-3">
          <h1 className="font-sans text-[16px] font-bold text-ink tracking-tight">{title}</h1>

          {lastScan ? (
            <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider"
                 style={{ color: "#BA7517" }}>
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-60"
                      style={{ background: "#BA7517" }} />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ background: "#BA7517" }} />
              </span>
              Last Scan {lastScan}
            </div>
          ) : (
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted">No scan yet</span>
          )}

          <div className="flex-1" />

          {/* Integration badges */}
          <div className="flex items-center gap-1">
            {INTEGRATIONS.map(({ label, Icon }) => (
              <div key={label} title={label}
                className="w-[30px] h-[30px] rounded-full border border-black/[0.09] bg-[#F5F5F5] flex items-center justify-center text-muted hover:bg-white hover:border-black/20 transition-all cursor-pointer">
                <Icon />
              </div>
            ))}
          </div>

          <button onClick={onExport}
            className="font-sans text-[12px] text-muted hover:text-ink transition-colors flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          {onExportNotion && (
            <button onClick={onExportNotion}
              className="font-sans text-[12px] text-muted hover:text-ink transition-colors flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Notion
            </button>
          )}

          <button onClick={onRunScan} disabled={isScanning}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full font-sans text-[12px] font-semibold text-white transition-opacity hover:opacity-80 disabled:opacity-50"
            style={{ background: "#111" }}>
            <Play className="w-3 h-3" style={{ fill: "white" }} />
            {isScanning ? "Running…" : "Run Now"}
          </button>
        </header>

        {/* ── Body ──────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">

          {/* Funnel widgets are lead-centric — only on the Company / Intent tabs */}
          {isLeadTab && (
            <>
              <SignalTrace qualified={qualifiedCount} stages={signalStages} />
              <FunnelMetrics counts={funnelCounts} />
            </>
          )}

          {/* Tabs (+ toolbar on lead tabs) */}
          <div className="bg-white rounded-xl border border-black/[0.08]">
            <nav className="flex items-center border-b border-black/[0.07] px-3 pt-1">
              {TABS.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button key={id} onClick={() => setActiveTab(id)}
                    className="flex items-center gap-1.5 px-3 py-2.5 font-sans text-[12.5px] whitespace-nowrap border-b-2 -mb-px transition-colors"
                    style={{
                      borderColor: active ? "#BA7517" : "transparent",
                      color:       active ? "#111"    : "#999",
                      fontWeight:  active ? 600       : 400,
                    }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: active ? "#BA7517" : "#bbb" }} />
                    {label}
                  </button>
                );
              })}
            </nav>

            {isLeadTab && (
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="flex items-center gap-2 w-56 px-3 py-1.5 rounded-lg bg-[#F5F5F5] border border-black/[0.07]">
                  <Search className="w-3.5 h-3.5 text-muted shrink-0" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search intelligence…"
                    className="flex-1 bg-transparent font-sans text-[12px] text-ink placeholder:text-black/30 outline-none" />
                </div>

                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-black/[0.08] bg-white font-sans text-[12px] text-muted hover:text-ink transition-colors">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filter
                </button>

                <div className="flex-1" />

                {interceptsActive > 0 && (
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider"
                       style={{ color: "#BA7517" }}>
                    <Activity className="w-3 h-3" />
                    {interceptsActive} Intercepts Active
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Non-lead tabs render their own dedicated view (Target List / Competitors / ICP) */}
          {customBody ? (
            <div className="bg-white rounded-xl border border-black/[0.08] px-6 py-5">
              {customBody}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyLeads />
          ) : (
            <div className="space-y-3">
              {filtered.map((lead, i) => (
                <LeadCard
                  key={i}
                  {...lead}
                  onRemove={onRemove ? () => onRemove(lead.company) : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
