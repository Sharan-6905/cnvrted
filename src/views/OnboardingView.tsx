"use client";
import React, { useState } from "react"
import { Button } from "../components/ui/button"
import { onboard, setProfileId, setUsername } from "../lib/api"
import { getStoredUser } from "../lib/auth"

// The 8 intake questions (+ dream companies) that build the Seller Brain.
// Basic, functional UI — Sharan replaces the styling; the wiring stays.
const FIELDS: { key: string; label: string; hint: string; long?: boolean }[] = [
  { key: "offering", label: "1. What do you sell?", hint: "one line — the offering" },
  { key: "delivery_model", label: "2. How do you deliver it?", hint: "self_serve_product / service_or_agency / marketplace_platform" },
  { key: "best_clients", label: "3. Your 3-5 best clients", hint: "comma-separated company names" },
  { key: "ideal_customer", label: "4. Ideal customer?", hint: "vertical, size, geo (or global)", long: true },
  { key: "buyer", label: "5. Who's the buyer?", hint: "job title(s)" },
  { key: "need_trigger", label: "6. What signals they need you NOW?", hint: "the trigger events", long: true },
  { key: "price_tier", label: "7. Price tier?", hint: "SMB / mid-market / enterprise" },
  { key: "exclude", label: "8. Anything to exclude?", hint: "competitors / off-fit (comma-separated)" },
  { key: "dream_companies", label: "★ Name 3-5 dream-fit companies", hint: "comma-separated — these anchor the precision search" },
  { key: "keywords", label: "★ Industry keywords", hint: "comma-separated — your vertical's exact words (e.g. microdrama, OTT, vertical video)" },
]

// 11fps's validated answers — loadable via the "Use example" button for quick demos.
const EXAMPLE: Record<string, string> = {
  username: "",
  website_url: "https://11fps.com",
  offering: "AI-native film studio — done-for-you video/film production, prompt to final frame",
  delivery_model: "service_or_agency",
  best_clients: "Pocket FM, Kuku FM, Zee Studios, People Media Factory",
  ideal_customer: "Media & entertainment companies scaling high-volume video; 50-1000 emp, Series A+; global with India strength",
  buyer: "Head of Content / VP Marketing / Founder",
  need_trigger: "raised funding to scale content, launching a slate, expanding to video/YouTube, hiring video/content roles",
  price_tier: "mid-market",
  exclude: "traditional production houses, mega in-house studios",
  dream_companies: "Holywater Tech, Eros Innovation, ReelShort, DramaBox",
  keywords: "microdrama, OTT, vertical video, audio-to-video, short-form video, regional streaming",
}

// Clean slate by default — the VC fills it fresh and watches the pages populate.
const DEFAULTS: Record<string, string> = {
  username: "", website_url: "", offering: "", delivery_model: "", best_clients: "",
  ideal_customer: "", buyer: "", need_trigger: "", price_tier: "", exclude: "",
  dream_companies: "", keywords: "",
}

const CSV = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean)

export function OnboardingView() {
  const [form, setForm] = useState<Record<string, string>>(DEFAULTS)
  const [status, setStatus] = useState<"form" | "building" | "done" | "error">("form")
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState("")

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.username.trim() || !form.website_url.trim()) {
      setError("Username and website are required")
      return
    }
    setError(""); setStatus("building")
    const intake = {
      offering: form.offering,
      delivery_model: form.delivery_model,
      best_clients: CSV(form.best_clients),
      ideal_customer: form.ideal_customer,
      buyer: form.buyer,
      need_trigger: form.need_trigger,
      price_tier: form.price_tier,
      exclude: CSV(form.exclude),
      dream_companies: CSV(form.dream_companies),
      keywords: CSV(form.keywords),
    }
    try {
      const res: any = await onboard({
        username: form.username.trim(),
        website_url: form.website_url.trim(),
        intake,
      })
      setProfileId(res.profile_id)        // dashboard now follows this profile
      setUsername(res.username || form.username.trim())
      setResult(res); setStatus("done")
    } catch (err: any) {
      setError(err?.message || "onboarding failed"); setStatus("error")
    }
  }

  return (
    <div className="w-full max-w-2xl pb-12">
      <h2 className="text-lg font-semibold text-ink">Onboard a new profile</h2>
      <p className="text-sm text-muted mt-1">
        Pick a username, drop your website, answer 8 questions. We research your clients + dream
        accounts and build a deep dossier, then find precise-fit companies.
      </p>
      {!getStoredUser()?.is_admin && (
        <p className="mt-3 inline-block rounded-md border border-accent/30 bg-accent/5 px-3 py-1.5 text-xs text-muted">
          Trial: up to <span className="text-ink font-medium">2 profiles</span>, with{" "}
          <span className="text-ink font-medium">2 scans each</span>.
        </p>
      )}

      {status !== "done" && (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink">Preferred username</label>
              <p className="text-xs text-muted mb-1">how we key your profile</p>
              <input
                value={form.username}
                onChange={(e) => set("username", e.target.value)}
                placeholder="e.g. 11fps-demo"
                className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Website URL</label>
              <p className="text-xs text-muted mb-1">we crawl this</p>
              <input
                value={form.website_url}
                onChange={(e) => set("website_url", e.target.value)}
                placeholder="https://yourcompany.com"
                className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {FIELDS.map((f) => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-ink">{f.label}</label>
              <p className="text-xs text-muted mb-1">{f.hint}</p>
              {f.long ? (
                <textarea
                  value={form[f.key] || ""}
                  onChange={(e) => set(f.key, e.target.value)}
                  rows={2}
                  className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-accent"
                />
              ) : (
                <input
                  value={form[f.key] || ""}
                  onChange={(e) => set(f.key, e.target.value)}
                  className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm text-ink focus:outline-none focus:ring-1 focus:ring-accent"
                />
              )}
            </div>
          ))}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={status === "building"}>
              {status === "building" ? "Building your Seller Brain… (~1 min)" : "Build profile"}
            </Button>
            <button type="button" onClick={() => setForm(EXAMPLE)} className="text-xs text-muted hover:text-accent underline">
              Use 11fps example
            </button>
          </div>
          {status === "building" && (
            <p className="text-xs text-muted">Crawling the site, researching clients, building the dossier + Target List…</p>
          )}
        </form>
      )}

      {status === "done" && result && (
        <div className="mt-6 space-y-5">
          <div className="rounded-lg border border-accent/30 bg-accent/5 p-4">
            <p className="text-ink font-medium">✓ Profile built for &ldquo;{result.username}&rdquo;</p>
            <p className="text-sm text-muted mt-1">{result.offering}</p>
            <p className="text-sm text-muted mt-2">
              <span className="text-ink font-semibold">{result.precision_targets}</span> precision targets
              {" + "}<span className="text-ink font-semibold">{result.dream_targets}</span> dream targets added to your Target List.
            </p>
          </div>
          {!!(result.segments || []).length && (
            <div>
              <h3 className="text-sm font-semibold text-ink mb-2">Ranked target segments</h3>
              <ul className="space-y-1">
                {(result.segments || []).map((s: string, i: number) => (
                  <li key={i} className="text-sm text-muted">{i + 1}. {s}</li>
                ))}
              </ul>
            </div>
          )}
          <Button onClick={() => window.location.reload()}>View dashboard →</Button>
        </div>
      )}
    </div>
  )
}
