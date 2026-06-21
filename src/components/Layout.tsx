"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { AppShell, ViewType } from "./AppShell";
import { LeadsView } from "../views/LeadsView";
import { TargetListView } from "../views/TargetListView";
import { CompetitorsView } from "../views/CompetitorsView";
import { OnboardingView } from "../views/OnboardingView";
import { fetchAll, runScan, removeLead, EMPTY, SeedShape, syncProfileToUrl } from "../lib/api";

export const Layout: React.FC = () => {
  const [view, setView] = useState<ViewType>("company");
  const [data, setData] = useState<SeedShape>(EMPTY);
  const [isScanning, setIsScanning] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    try {
      const d = await fetchAll();
      setData(d);
      return d;
    } catch {
      return null;
    }
  }, []);

  // initial load (reads the cached last run if no scan is running)
  useEffect(() => {
    syncProfileToUrl();   // reflect active profile in the URL so the link is shareable
    load();
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [load]);

  const onRunScan = useCallback(async () => {
    if (isScanning) return;
    setIsScanning(true);
    try {
      await runScan();
    } catch {
      setIsScanning(false);
      return;
    }
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      const d = await load();
      if (d && d.status && d.status !== "running") {
        if (pollRef.current) clearInterval(pollRef.current);
        setIsScanning(false);
      }
    }, 4000);
  }, [isScanning, load]);

  const onExport = useCallback(() => {
    const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const toCsv = (rows: any[], cols: { key: string; label: string }[]) =>
      [cols.map((c) => c.label).join(","), ...rows.map((r) => cols.map((c) => esc(r[c.key])).join(","))].join("\n");
    const dl = (name: string, csv: string) => {
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url; a.download = name; a.click();
      URL.revokeObjectURL(url);
    };
    const date = new Date().toISOString().slice(0, 10);
    if (view === "company" || view === "intent") {
      const rows = view === "company" ? data.companyLeads : data.intentLeads;
      dl(`cnvrted-${view}-${date}.csv`, toCsv(rows, [
        { key: "company", label: "Company" }, { key: "domain", label: "Website" },
        { key: "type", label: "Type" }, { key: "score", label: "Score" },
        { key: "why", label: "Why" }, { key: "trigger", label: "Evidence" },
        { key: "outreach", label: "Outreach" }, { key: "source_url", label: "Source" },
      ]));
    } else if (view === "target") {
      dl(`cnvrted-target-${date}.csv`, toCsv(data.targetList.rows, [
        { key: "company", label: "Company" }, { key: "domain", label: "Website" },
        { key: "why", label: "Why in-ICP" }, { key: "proof", label: "Proof" },
        { key: "contact", label: "Contact" }, { key: "linkedin", label: "LinkedIn" },
      ]));
    } else if (view === "competitors") {
      dl(`cnvrted-competitors-${date}.csv`, toCsv(data.competitors, [
        { key: "name", label: "Name" }, { key: "site", label: "Site" },
      ]));
    }
  }, [view, data]);

  const onRefined = useCallback((rebuilding: boolean) => {
    load();                                              // excludes vanish immediately
    if (rebuilding) setTimeout(() => load(), 60000);     // new precision targets after the ~60s rebuild
  }, [load]);

  const onRemove = useCallback(async (company: string) => {
    try { await removeLead(company); } catch {}
    load();
  }, [load]);

  return (
    <AppShell
      currentView={view}
      onViewChange={setView}
      isScanning={isScanning}
      onRunScan={onRunScan}
      onExport={onExport}
      onRefined={onRefined}
      counts={{
        company: data.companyLeads.length,
        intent: data.intentLeads.length,
        target: data.targetList.total,
        competitors: data.competitors.length,
      }}
      lastScanTime={data.scan?.lastScan || "—"}
    >
      {(view === "company" || view === "funnel") && (
        <LeadsView type="company" data={data} isScanning={isScanning} onAnimationComplete={() => {}} onRemove={onRemove} />
      )}
      {view === "intent" && (
        <LeadsView type="intent" data={data} isScanning={isScanning} onAnimationComplete={() => {}} onRemove={onRemove} />
      )}
      {view === "target" && <TargetListView data={data} onReload={load} />}
      {view === "competitors" && <CompetitorsView data={data} />}
      {view === "onboarding" && <OnboardingView />}
    </AppShell>
  );
};
