"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dashboard } from "../components/dashboard/Dashboard";
import type { Lead } from "../components/dashboard/LeadCard";
import {
  fetchAll, runScan, refine, listProfiles,
  setProfileId, getUsername, pid, syncProfileToUrl, EMPTY, type SeedShape,
} from "../lib/api";

// ── seed-lead → his LeadCard shape ───────────────────────────────────────────
const PRETTY: Record<string, string> = {
  intent: "Intent", buyer_intent: "Intent", news: "News",
  funding: "Funding", watchlist: "Watchlist",
};
const prettyType = (t?: string) =>
  PRETTY[t || ""] || (t ? t[0].toUpperCase() + t.slice(1) : "Signal");

function leadToCard(l: any): Lead {
  return {
    company: l.company || "Unknown",
    signalType: prettyType(l.type),
    signalSource: l.source || l.platform || "",
    score: typeof l.score === "number" ? l.score : 0,
    evidence: l.trigger || l.intent || l.why || "",
    sourceUrl: l.source_url || "#",
  };
}
function targetToCard(r: any): Lead {
  const contact = [r.contact, r.title].filter(Boolean).join(" · ");
  return {
    company: r.company || "Unknown",
    contact: contact || undefined,
    signalType: "Target",
    signalSource: r.proof === "verified" ? "verified" : "unverified",
    score: null,                                   // targets have no intent score
    evidence: r.why || "",
    sourceUrl: r.linkedin || (r.domain ? `https://${r.domain}` : "#"),
  };
}
function competitorToCard(c: any): Lead {
  return {
    company: c.name || "Unknown",
    signalType: "Competitor",
    signalSource: c.site || "",
    score: null,
    evidence: c.desc || "",
    sourceUrl: c.site ? `https://${c.site}` : "#",
  };
}

const numFrom = (s: any, ...keys: string[]) => {
  for (const k of keys) if (typeof s?.[k] === "number") return s[k];
  return undefined;
};

export default function Page() {
  const [data, setData] = useState<SeedShape>(EMPTY);
  const [activeTab, setActiveTab] = useState("company");
  const [scanning, setScanning] = useState(false);
  const [profiles, setProfiles] = useState<{ id: string; name: string }[]>([]);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    const d = await fetchAll();
    setData(d);
    return d;
  }, []);

  useEffect(() => {
    syncProfileToUrl();
    load();
    listProfiles().then(setProfiles).catch(() => {});
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [load]);

  // active tab → his Lead[]
  const leads: Lead[] = useMemo(() => {
    switch (activeTab) {
      case "company":     return (data.companyLeads || []).map(leadToCard);
      case "intent":      return (data.intentLeads  || []).map(leadToCard);
      case "target":      return (data.targetList?.rows || []).map(targetToCard);
      case "competitors": return (data.competitors  || []).map(competitorToCard);
      default:            return [];                // "icp" tab — config screen TBD
    }
  }, [activeTab, data]);

  // ── pipeline-derived stats (real backend stage in/out counts) ──────────────
  const stages = data.pipeline?.stages || [];
  const findStage = (frag: string) =>
    stages.find((s: any) => (s.name || "").toLowerCase().includes(frag));
  const qualifiedCount =
    (data.companyLeads?.length || 0) + (data.intentLeads?.length || 0);
  const funnelCounts = {
    signals:   numFrom(findStage("pre-filter"), "in") ?? 0,
    matches:   numFrom(findStage("score"), "scored") ?? numFrom(findStage("pre-filter"), "out") ?? 0,
    qualified: qualifiedCount,
    targets:   data.targetList?.total || 0,
  };
  const signalStages = stages.map((s: any) => ({
    label: (s.name || "").replace(/\(.*?\)/, "").trim(),
    value: String(numFrom(s, "out", "kept", "scored", "leads", "in") ?? (s.status || "")),
  }));

  // ── Run Now → poll /results every 4s until done ────────────────────────────
  const onRunScan = useCallback(async () => {
    if (scanning) return;
    setScanning(true);
    try {
      await runScan();
      pollRef.current = setInterval(async () => {
        const d = await load();
        if (d.status === "done" || d.status === "error") {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          setScanning(false);
        }
      }, 4000);
    } catch {
      setScanning(false);
    }
  }, [scanning, load]);

  // ── Export the current tab as CSV ──────────────────────────────────────────
  const onExport = useCallback(() => {
    const header = ["Company", "Contact", "Signal Type", "Source", "Score", "Evidence", "Source URL"];
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const body = leads.map((r) =>
      [r.company, r.contact || "", r.signalType, r.signalSource, r.score ?? "", r.evidence, r.sourceUrl || ""]
        .map(esc).join(","));
    const csv = [header.join(","), ...body].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cnvrted-${activeTab}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [leads, activeTab]);

  // ── Refine chatbot — NL feedback rewrites the dossier + reshapes the list ──
  const onChatSend = useCallback(async (msg: string) => {
    const res = await refine(msg);
    load();                                         // instant drops / re-read
    if (res.rebuilding) setTimeout(() => { load(); }, 60000); // precision rebuild
    return res.reply || "Done.";
  }, [load]);

  const onSwitchProfile = useCallback((id: string) => {
    if (!id) return;
    setProfileId(id);
    load();
    listProfiles().then(setProfiles).catch(() => {});
  }, [load]);

  const lastScan =
    data.scan?.lastScan && data.scan.lastScan !== "—" ? data.scan.lastScan : undefined;

  return (
    <Dashboard
      leads={leads}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      funnelCounts={funnelCounts}
      signalStages={signalStages}
      qualifiedCount={qualifiedCount}
      lastScan={lastScan}
      interceptsActive={0}
      isScanning={scanning}
      onRunScan={onRunScan}
      onExport={onExport}
      chat={{
        onSend: onChatSend,
        profiles,
        activeProfileId: pid(),
        activeName: getUsername() || undefined,
        onSwitchProfile,
      }}
    />
  );
}
