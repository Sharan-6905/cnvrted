"use client";
import React from "react"
import { Activity, ExternalLink, X } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { ScoreChip } from "../components/ScoreChip"
import { SignalTypeChip } from "../components/SignalTypeChip"

interface LeadsViewProps {
  type: "company" | "intent"
  isScanning?: boolean
  onAnimationComplete?: () => void
  data: { companyLeads: any[]; intentLeads: any[] }
  onRemove?: (company: string) => void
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

export function LeadsView({ type, isScanning, data, onRemove }: LeadsViewProps) {
  const rows = type === "company" ? data.companyLeads : data.intentLeads
  const showData = !isScanning
  const evidenceLabel = type === "company" ? "Trigger" : "Stated intent"

  return (
    <div className="w-full relative z-10">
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
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10 text-center">#</TableHead>
                <TableHead className="min-w-[200px]">Name</TableHead>
                <TableHead className="min-w-[160px]">Website</TableHead>
                <TableHead className="w-[130px]">Type</TableHead>
                <TableHead className="w-[90px]">Score</TableHead>
                <TableHead className="min-w-[320px]">{evidenceLabel}</TableHead>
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
