// cnvrted — live data layer. Fetches the V2 backend and maps responses into the
// exact shapes his components already consume (see data/seed.ts), so the UI is untouched.

import { getToken, clearAuth } from "./auth";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";
export const PROFILE_ID =
  process.env.NEXT_PUBLIC_PROFILE_ID || "f52ba30f-3de8-41ed-9f5f-abdad1de26e9";

// Active profile — an onboarded profile (stored in localStorage) overrides the default,
// so the dashboard follows whoever just onboarded.
// Active profile resolution order: ?profile= in the URL → localStorage → default.
// URL wins so a shared link shows the SAME profile to everyone (not per-browser).
export function pid(): string {
  if (typeof window === "undefined") return PROFILE_ID;
  const fromUrl = new URLSearchParams(window.location.search).get("profile");
  if (fromUrl) return fromUrl;
  return localStorage.getItem("cnvrted_profile_id") || PROFILE_ID;
}
// Keep the address-bar URL carrying the active profile, so copy-pasting it shares the view.
export function syncProfileToUrl() {
  if (typeof window === "undefined") return;
  const id = pid();
  const url = new URL(window.location.href);
  if (url.searchParams.get("profile") !== id) {
    url.searchParams.set("profile", id);
    window.history.replaceState({}, "", url);
  }
}
export function setProfileId(id: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem("cnvrted_profile_id", id);
  const url = new URL(window.location.href);
  url.searchParams.set("profile", id);
  window.history.replaceState({}, "", url);
}
export function setUsername(name: string) {
  if (typeof window !== "undefined") localStorage.setItem("cnvrted_username", name);
}
export function getUsername(): string {
  if (typeof window !== "undefined") return localStorage.getItem("cnvrted_username") || "";
  return "";
}

// ---- seed-shaped types (loose; mirrors data/seed.ts) ----
export type SeedShape = {
  scan: { lastScan: string; threshold: number };
  pipeline: { stages: any[] };
  companyLeads: any[];
  intentLeads: any[];
  targetList: { total: number; proven: number; withContacts: number; rows: any[] };
  competitors: any[];
  status?: string;
};

export const EMPTY: SeedShape = {
  scan: { lastScan: "—", threshold: 0.62 },
  pipeline: { stages: [] },
  companyLeads: [],
  intentLeads: [],
  targetList: { total: 0, proven: 0, withContacts: 0, rows: [] },
  competitors: [],
  status: "idle",
};

const stripUrl = (u?: string) =>
  (u || "").replace(/^https?:\/\//, "").replace(/\/$/, "");

// our signal_type -> his chip type
const typeOf = (t?: string) => (t === "buyer_intent" ? "intent" : t || "news");

function mapLead(l: any, i: number) {
  const isIntent = l.evidence_type === "stated_intent";
  const evidence = l.proof || l.summary || "";
  return {
    id: l.source_url ? `${i}-${l.source_url.slice(-12)}` : i,
    company: l.company_name || null,
    domain: l.company_domain || "",
    type: typeOf(l.signal_type),
    subtype: l.funding_round || l.source_platform || null,
    match: l.match_score ?? null,
    score: l.intent_score ?? 0,
    why: l.why || "",
    // IntelligenceCard reads `trigger` for company, `intent` for intent
    trigger: evidence,
    intent: evidence,
    source: l.source_platform || l.signal_type || "",
    platform: l.source_platform || "",
    source_url: l.source_url || "",
    outreach: l.outreach || "",
    // contact enrichment (Apollo) — present on intent leads after "Find contacts"
    contact: l.contact_name || null,
    title: l.contact_title || null,
    email: l.contact_email || null,
    phone: l.contact_phone || null,
    linkedin: l.contact_linkedin || null,
    _isIntent: isIntent,
  };
}

// flatten our trace stages ({name,status,detail}) into his flat seed-stage shape
const mapStages = (stages: any[] = []) =>
  stages.map((s) => ({ name: s.name, status: s.status, ...(s.detail || {}) }));

async function getJSON(path: string, init?: RequestInit) {
  // attach the auth token on every call
  const token = getToken();
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string>) };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const r = await fetch(`${API}${path}`, { cache: "no-store", ...init, headers });

  // token missing/expired/invalid → drop it and bounce to login
  if (r.status === 401) {
    clearAuth();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
    throw new Error(`${path} -> 401`);
  }
  if (!r.ok) throw new Error(`${path} -> ${r.status}`);
  return r.json();
}

export async function fetchResults(): Promise<Partial<SeedShape>> {
  const j = await getJSON(`/leads/v2/results/${pid()}`);
  const leads = (j.leads || []).map(mapLead);
  return {
    status: j.status || "idle",
    companyLeads: leads.filter((l: any) => !l._isIntent),
    intentLeads: leads.filter((l: any) => l._isIntent),
    pipeline: { stages: mapStages(j.pipeline?.stages) },
  };
}

export async function fetchColdList(): Promise<Pick<SeedShape, "targetList">> {
  try {
    const j = await getJSON(`/leads/v2/coldlist/${pid()}`);
    const rows = (j.companies || []).map((c: any, i: number) => ({
      id: i,
      company: c.company_name,
      domain: c.company_domain || "",
      why: c.reason || "in-ICP target",
      proof: c.proof_url ? "verified" : "unverified",
      contact: c.contact_name || null,
      title: c.contact_title || null,
      email: c.contact_email || null,
      phone: c.contact_phone || null,
      linkedin: c.contact_linkedin || null,
    }));
    return {
      targetList: {
        total: j.total ?? rows.length,
        proven: j.with_proof ?? 0,
        withContacts: j.with_contact ?? 0,
        rows,
      },
    };
  } catch {
    return { targetList: EMPTY.targetList };
  }
}

export async function fetchCompetitors(): Promise<Pick<SeedShape, "competitors">> {
  try {
    const j = await getJSON(`/leads/v2/competitors/${pid()}`);
    return {
      competitors: (j.competitors || []).map((c: any) => ({
        name: c.name,
        desc: c.url ? stripUrl(c.url) : "",
        site: stripUrl(c.url),
      })),
    };
  } catch {
    return { competitors: [] };
  }
}

// one call to assemble the whole seed-shaped payload
export async function fetchAll(): Promise<SeedShape> {
  const [res, cold, comp] = await Promise.all([
    fetchResults().catch(() => ({})),
    fetchColdList().catch(() => ({ targetList: EMPTY.targetList })),
    fetchCompetitors().catch(() => ({ competitors: [] })),
  ]);
  return { ...EMPTY, ...res, ...cold, ...comp } as SeedShape;
}

export async function runScan(): Promise<void> {
  await getJSON(`/leads/v2/run/${pid()}`, { method: "POST" });
}

// Onboarding: username + website + the 8 intake answers → creates a profile + builds the
// Seller Brain. Returns { profile_id, precision_targets, segments, ... }. Takes ~60-90s.
export async function onboard(payload: { username: string; website_url: string; intake: any }) {
  return getJSON(`/profiles/onboard`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// Refine chatbot — NL feedback rewrites the dossier + reshapes the list.
export async function refine(message: string): Promise<{ reply: string; rebuilding: boolean; removed: number }> {
  return getJSON(`/profiles/${pid()}/refine`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
}
export async function undoRefine(): Promise<{ reply: string; rebuilding: boolean }> {
  return getJSON(`/profiles/${pid()}/refine/undo`, { method: "POST" });
}

// Workspace switcher: list all profiles (single-tenant demo).
export async function listProfiles(): Promise<{ id: string; name: string }[]> {
  try {
    return await getJSON(`/profiles/list`);
  } catch {
    return [];
  }
}

// Apollo contact enrichment — the "Find contacts" button (background job + poll).
export async function enrichContacts(): Promise<{ status: string }> {
  return getJSON(`/leads/v2/coldlist/${pid()}/enrich`, { method: "POST" });
}
export async function enrichStatus(): Promise<{ status: string; done?: number; total?: number }> {
  return getJSON(`/leads/v2/coldlist/${pid()}/enrich-status`);
}

// Intent-lead contact enrichment — finds the LinkedIn POSTER (author) per intent lead.
export async function enrichIntent(): Promise<{ status: string }> {
  return getJSON(`/leads/v2/${pid()}/enrich-intent`, { method: "POST" });
}
export async function enrichIntentStatus(): Promise<{ status: string; done?: number; total?: number }> {
  return getJSON(`/leads/v2/${pid()}/enrich-intent-status`);
}

// Company-lead contact enrichment — finds a decision-maker at the company (Apollo by domain).
export async function enrichCompany(): Promise<{ status: string }> {
  return getJSON(`/leads/v2/${pid()}/enrich-company`, { method: "POST" });
}
export async function enrichCompanyStatus(): Promise<{ status: string; done?: number; total?: number }> {
  return getJSON(`/leads/v2/${pid()}/enrich-company-status`);
}

// Export the current list into the founder's Notion (new database).
export async function exportNotion(payload: { title: string; columns: any[]; rows: any[] }): Promise<{ url?: string; error?: string; written?: number }> {
  return getJSON(`/leads/v2/${pid()}/export-notion`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// Manually remove a single lead (the X on a row).
export async function removeLead(company: string): Promise<{ removed: number }> {
  return getJSON(`/leads/v2/${pid()}/remove-lead`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ company_name: company }),
  });
}
