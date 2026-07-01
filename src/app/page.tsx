"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Dashboard } from "../components/dashboard/Dashboard";
import type { Lead } from "../components/dashboard/LeadCard";
import { LeadsView } from "../views/LeadsView";
import { TargetListView } from "../views/TargetListView";
import { CompetitorsView } from "../views/CompetitorsView";
import { OnboardingView } from "../views/OnboardingView";
import { isAuthed, logout } from "../lib/auth";
import { notify } from "../lib/toast";
import {
  fetchAll, runScan, refine, listProfiles, removeLead, exportNotion,
  enrichIntent, enrichIntentStatus, enrichCompany, enrichCompanyStatus,
  setProfileId, setUsername, getUsername, pid, syncProfileToUrl, EMPTY, type SeedShape,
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
const numFrom = (s: any, ...keys: string[]) => {
  for (const k of keys) if (typeof s?.[k] === "number") return s[k];
  return undefined;
};

export default function Page() {
  const [data, setData] = useState<SeedShape>(EMPTY);
  const [activeTab, setActiveTab] = useState("company");
  const [scanning, setScanning] = useState(false);
  const [profiles, setProfiles] = useState<{ id: string; name: string }[]>([]);
  const [username, setUsernameState] = useState("");   // reactive workspace label
  const [findingIntent, setFindingIntent] = useState(false);
  const [findingCompany, setFindingCompany] = useState(false);
  const [authed, setAuthed] = useState(false);   // gate the whole app on login
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const load = useCallback(async () => {
    const d = await fetchAll();
    setData(d);
    return d;
  }, []);

  // Auth guard — no token → bounce to /login before any data call fires.
  useEffect(() => {
    if (!isAuthed()) {
      window.location.href = "/login";
      return;
    }
    setAuthed(true);
  }, []);

  useEffect(() => {
    if (!authed) return;
    syncProfileToUrl();
    setUsernameState(getUsername());
    load();
    listProfiles().then(setProfiles).catch(() => {});
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [authed, load]);

  // active lead tab → his Lead[]. Target List / Competitors / ICP render their
  // own dedicated views via `customBody` below.
  const leads: Lead[] = useMemo(() => {
    if (activeTab === "company") return (data.companyLeads || []).map(leadToCard);
    if (activeTab === "intent")  return (data.intentLeads  || []).map(leadToCard);
    return [];
  }, [activeTab, data]);

  // manually remove a single lead (the X on a row) — defined before customBody,
  // which closes over it.
  const onRemove = useCallback(async (company: string) => {
    try { await removeLead(company); } catch { /* ignore */ }
    load();
  }, [load]);

  // Intent tab "Find contacts" — Apollo-match the LinkedIn poster, then reload.
  const onFindIntentContacts = useCallback(async () => {
    if (findingIntent) return;
    setFindingIntent(true);
    try {
      await enrichIntent();
      const poll = setInterval(async () => {
        const s = await enrichIntentStatus().catch(() => ({ status: "error" }));
        if (s.status === "done" || s.status === "idle" || s.status === "error") {
          clearInterval(poll);
          setFindingIntent(false);
          load();
        }
      }, 3000);
    } catch {
      setFindingIntent(false);
    }
  }, [findingIntent, load]);

  // Company tab "Find contacts" — Apollo decision-maker by company domain, then reload.
  const onFindCompanyContacts = useCallback(async () => {
    if (findingCompany) return;
    setFindingCompany(true);
    try {
      await enrichCompany();
      const poll = setInterval(async () => {
        const s = await enrichCompanyStatus().catch(() => ({ status: "error" }));
        if (s.status === "done" || s.status === "idle" || s.status === "error") {
          clearInterval(poll);
          setFindingCompany(false);
          load();
        }
      }, 3000);
    } catch {
      setFindingCompany(false);
    }
  }, [findingCompany, load]);

  // every tab renders a dedicated view: Company/Intent = the spreadsheet table
  // (LeadsView, "like before"), plus Target List (+Apollo) / Competitors / onboarding.
  const customBody = useMemo(() => {
    if (activeTab === "company" || activeTab === "intent")
      return (
        <LeadsView
          type={activeTab}
          data={data}
          isScanning={scanning}
          onRemove={onRemove}
          onFindContacts={activeTab === "intent" ? onFindIntentContacts : onFindCompanyContacts}
          findingContacts={activeTab === "intent" ? findingIntent : findingCompany}
        />
      );
    if (activeTab === "target")      return <TargetListView data={data} onReload={load} />;
    if (activeTab === "competitors") return <CompetitorsView data={data} />;
    if (activeTab === "icp")         return <OnboardingView />;
    return undefined;
  }, [activeTab, data, load, scanning, onRemove, onFindIntentContacts, findingIntent, onFindCompanyContacts, findingCompany]);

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
      const res = await runScan();
      if (res?.status !== "started") {
        if (res?.status === "rate_limited") notify(res.message || "Trial scan limit reached for this profile.");
        else if (res?.status === "already_running") notify("A scan is already running.");
        setScanning(false);
        return;
      }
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

  // ── Export the current tab as CSV (full columns per tab, incl. outreach) ────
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
    if (activeTab === "company" || activeTab === "intent") {
      const rows = activeTab === "company" ? data.companyLeads : data.intentLeads;
      dl(`cnvrted-${activeTab}-${date}.csv`, toCsv(rows, [
        { key: "company", label: "Company" }, { key: "domain", label: "Website" },
        { key: "type", label: "Type" }, { key: "score", label: "Score" },
        { key: "why", label: "Why" }, { key: "trigger", label: "Evidence" },
        { key: "outreach", label: "Outreach" }, { key: "source_url", label: "Source" },
      ]));
    } else if (activeTab === "target") {
      dl(`cnvrted-target-${date}.csv`, toCsv(data.targetList.rows, [
        { key: "company", label: "Company" }, { key: "domain", label: "Website" },
        { key: "why", label: "Why in-ICP" }, { key: "proof", label: "Proof" },
        { key: "contact", label: "Contact" }, { key: "title", label: "Designation" },
        { key: "email", label: "Email" }, { key: "phone", label: "Mobile" },
        { key: "linkedin", label: "LinkedIn" },
      ]));
    } else if (activeTab === "competitors") {
      dl(`cnvrted-competitors-${date}.csv`, toCsv(data.competitors, [
        { key: "name", label: "Name" }, { key: "site", label: "Site" },
      ]));
    }
  }, [activeTab, data]);

  // ── Export the current tab to the founder's Notion ─────────────────────────
  const onExportNotion = useCallback(async () => {
    const date = new Date().toISOString().slice(0, 10);
    let payload: any;
    if (activeTab === "company" || activeTab === "intent") {
      const rows = (activeTab === "company" ? data.companyLeads : data.intentLeads).map((l: any) => ({
        Company: l.company, Website: l.domain, Type: l.type, Score: l.score,
        Why: l.why, Evidence: l.trigger, Outreach: l.outreach, Source: l.source_url,
      }));
      payload = { title: `cnvrted ${activeTab} ${date}`, rows, columns: [
        { name: "Company", type: "title" }, { name: "Website", type: "url" },
        { name: "Type", type: "text" }, { name: "Score", type: "number" },
        { name: "Why", type: "text" }, { name: "Evidence", type: "text" },
        { name: "Outreach", type: "text" }, { name: "Source", type: "url" }] };
    } else if (activeTab === "target") {
      const rows = data.targetList.rows.map((r: any) => ({
        Company: r.company, Website: r.domain, "Why in-ICP": r.why, Proof: r.proof,
        Contact: r.contact, Email: r.email, Mobile: r.phone, LinkedIn: r.linkedin,
      }));
      payload = { title: `cnvrted target ${date}`, rows, columns: [
        { name: "Company", type: "title" }, { name: "Website", type: "url" },
        { name: "Why in-ICP", type: "text" }, { name: "Proof", type: "text" },
        { name: "Contact", type: "text" }, { name: "Email", type: "email" },
        { name: "Mobile", type: "phone_number" }, { name: "LinkedIn", type: "url" }] };
    } else if (activeTab === "competitors") {
      const rows = data.competitors.map((c: any) => ({ Name: c.name, Site: c.site }));
      payload = { title: `cnvrted competitors ${date}`, rows, columns: [
        { name: "Name", type: "title" }, { name: "Site", type: "url" }] };
    } else {
      return;
    }
    try {
      const res = await exportNotion(payload);
      if (res.url) window.open(res.url, "_blank");
      else alert(res.error || "Notion export failed — check the Notion setup.");
    } catch {
      alert("Notion export failed.");
    }
  }, [activeTab, data]);


  // ── Refine chatbot — NL feedback rewrites the dossier + reshapes the list ──
  const onChatSend = useCallback(async (msg: string) => {
    const res = await refine(msg);
    load();                                         // instant drops / re-read
    if (res.rebuilding) setTimeout(() => { load(); }, 60000); // precision rebuild
    return res.reply || "Done.";
  }, [load]);

  const onSwitchProfile = useCallback((id: string) => {
    if (!id) return;
    const name = profiles.find((p) => p.id === id)?.name || "";
    setProfileId(id);
    if (name) { setUsername(name); setUsernameState(name); }  // keep the label in sync
    load();
    listProfiles().then(setProfiles).catch(() => {});
  }, [load, profiles]);

  const lastScan =
    data.scan?.lastScan && data.scan.lastScan !== "—" ? data.scan.lastScan : undefined;

  // While the auth guard resolves (or is redirecting), render nothing.
  if (!authed) return null;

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
      onExportNotion={onExportNotion}
      onRemove={onRemove}
      customBody={customBody}
      chat={{
        onSend: onChatSend,
        profiles,
        activeProfileId: pid(),
        activeName: username || undefined,
        onSwitchProfile,
        onNewProfile: () => setActiveTab("icp"),
        onLogout: logout,
      }}
    />
  );
}
