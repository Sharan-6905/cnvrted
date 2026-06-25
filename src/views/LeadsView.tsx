"use client";
import React from "react"
import { Activity, ExternalLink, X, Mail, Loader2 } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { Button } from "../components/ui/button"
import { ScoreChip } from "../components/ScoreChip"
import { SignalTypeChip } from "../components/SignalTypeChip"

interface LeadsViewProps {
  type: "company" | "intent"
  isScanning?: boolean
  onAnimationComplete?: () => void
  data: { companyLeads: any[]; intentLeads: any[] }
  onRemove?: (company: string) => void
  // Intent tab only: find the LinkedIn poster's contact (Apollo).
  onFindContacts?: () => void
  findingContacts?: boolean
}

// lucide-react dropped brand icons — render LinkedIn inline.
function Linkedin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zm1.78 13.02H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  )
}

function Favicon({ domain, name }: { domain?: string; name?: string }) {
  if (domain) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`}
        alt=""
        className="w-5 h-5 rounded shrink-0"
      />
    )
  }
  const initials = (name || "?").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()
  return (
    <div className="w-5 h-5 rounded bg-accent/15 text-accent text-[9px] font-bold flex items-center justify-center shrink-0">
      {initials}
    </div>
  )
}

export function LeadsView({ type, isScanning, data, onRemove, onFindContacts, findingContacts }: LeadsViewProps) {
  const rows = type === "company" ? data.companyLeads : data.intentLeads
  const showData = !isScanning
  const isIntent = type === "intent"
  const evidenceLabel = type === "company" ? "Trigger" : "Stated intent"

  return (
    <div className="w-full relative z-10 space-y-3">
      {/* Intent tab: find the LinkedIn poster's contact (Apollo) */}
      {isIntent && showData && rows.length > 0 && onFindContacts && (
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={onFindContacts}
            disabled={findingContacts}
            className="gap-2"
            title="Find the LinkedIn poster's contact (Apollo)"
          >
            {findingContacts ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
            {findingContacts ? "Finding contacts…" : "Find contacts"}
          </Button>
        </div>
      )}

      {/* Spreadsheet-style table */}
      {!showData ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-11 rounded-md animate-pulse bg-surface" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="border border-dashed border-border rounded-xl p-12 text-center">
          <Activity className="h-8 w-8 text-muted mb-3 opacity-50 mx-auto" />
          <p className="text-muted text-sm">
            No {type === "company" ? "company" : "intent"} leads yet. Hit <b>Run Now</b> to scan.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-border rounded-xl bg-surface">
          <Table className={isIntent ? "min-w-[1180px]" : undefined}>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 text-center">#</TableHead>
                <TableHead className="min-w-[200px]">Name</TableHead>
                <TableHead className="min-w-[160px]">Website</TableHead>
                <TableHead className="w-[130px]">Type</TableHead>
                <TableHead className="w-[90px]">Score</TableHead>
                <TableHead className="min-w-[300px]">{evidenceLabel}</TableHead>
                {isIntent && (
                  <>
                    <TableHead className="w-[160px]">Contact</TableHead>
                    <TableHead className="w-[170px]">Designation</TableHead>
                    <TableHead className="w-[210px]">Email</TableHead>
                    <TableHead className="w-[140px]">Mobile</TableHead>
                  </>
                )}
                <TableHead className="w-[70px] text-right">Source</TableHead>
                <TableHead className="w-8"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={r.id} className="hover:bg-black/[0.02] transition-colors">
                  <TableCell className="text-center text-xs text-muted tabular-nums">{i + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Favicon domain={r.domain} name={r.company} />
                      <span className="font-medium text-ink truncate">{r.company || "Individual / team"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {r.domain ? (
                      <a
                        href={`https://${r.domain}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-mono text-muted hover:text-accent transition-colors truncate"
                      >
                        {r.domain}
                      </a>
                    ) : (
                      <span className="text-muted/40 text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <SignalTypeChip type={r.type as any} subtype={r.subtype} />
                  </TableCell>
                  <TableCell>
                    <ScoreChip score={r.score} />
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-muted line-clamp-2">{r.trigger || r.intent || "—"}</span>
                  </TableCell>

                  {isIntent && (
                    <>
                      {/* Contact: name + LinkedIn icon */}
                      <TableCell className="text-xs">
                        {r.contact ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-medium text-ink truncate">{r.contact}</span>
                            {r.linkedin && (
                              <a href={r.linkedin} target="_blank" rel="noreferrer" className="text-[#0A66C2] hover:opacity-80 shrink-0" title="LinkedIn profile">
                                <Linkedin className="h-3.5 w-3.5" />
                              </a>
                            )}
                          </div>
                        ) : (
                          <span className="text-muted/40">—</span>
                        )}
                      </TableCell>
                      {/* Designation */}
                      <TableCell className="text-xs text-muted">
                        {r.title || <span className="text-muted/40">—</span>}
                      </TableCell>
                      {/* Email */}
                      <TableCell className="text-xs">
                        {r.email ? (
                          <a href={`mailto:${r.email}`} className="font-mono text-accent hover:underline whitespace-nowrap">{r.email}</a>
                        ) : (
                          <span className="text-muted/40">—</span>
                        )}
                      </TableCell>
                      {/* Mobile */}
                      <TableCell className="text-xs">
                        {r.phone ? (
                          <a href={`tel:${r.phone}`} className="font-mono text-accent hover:underline whitespace-nowrap">{r.phone}</a>
                        ) : (
                          <span className="text-muted/40">—</span>
                        )}
                      </TableCell>
                    </>
                  )}

                  <TableCell className="text-right">
                    {r.source_url ? (
                      <a href={r.source_url} target="_blank" rel="noreferrer" className="inline-flex">
                        <ExternalLink className="h-4 w-4 text-accent" />
                      </a>
                    ) : (
                      <span className="text-muted/40 text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {onRemove && (
                      <button
                        onClick={() => onRemove(r.company)}
                        title="Remove lead"
                        className="text-muted/40 hover:text-red-500 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
