"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { AppShell, ViewType } from "./AppShell";
import { LeadsView } from "../views/LeadsView";
import { TargetListView } from "../views/TargetListView";
import { CompetitorsView } from "../views/CompetitorsView";
import { OnboardingView } from "../views/OnboardingView";
import { fetchAll, runScan, EMPTY, SeedShape } from "../lib/api";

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

  return (
    <AppShell
      currentView={view}
      onViewChange={setView}
      isScanning={isScanning}
      onRunScan={onRunScan}
      lastScanTime={data.scan?.lastScan || "—"}
    >
      {(view === "company" || view === "funnel") && (
        <LeadsView type="company" data={data} isScanning={isScanning} onAnimationComplete={() => {}} />
      )}
      {view === "intent" && (
        <LeadsView type="intent" data={data} isScanning={isScanning} onAnimationComplete={() => {}} />
      )}
      {view === "target" && <TargetListView data={data} />}
      {view === "competitors" && <CompetitorsView data={data} />}
      {view === "onboarding" && <OnboardingView />}
    </AppShell>
  );
};
