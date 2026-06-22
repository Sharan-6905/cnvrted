"use client";
import React, { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { Button } from "../components/ui/button"
import { Progress } from "../components/ui/progress"
import { Badge } from "../components/ui/badge"
import { ThumbsUp, ThumbsDown, Loader2, ExternalLink, Mail } from "lucide-react"
import { cn } from "../lib/utils"
import { enrichContacts, enrichStatus } from "../lib/api"

// lucide-react dropped brand icons in recent versions, so we render LinkedIn inline.
function Linkedin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zm1.78 13.02H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.22.79 24 1.77 24h20.45c.98 0 1.78-.78 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    </svg>
  )
}

export function TargetListView({ data, onReload }: { data: { targetList: { rows: any[] } }; onReload?: () => void }) {
  const [rows, setRows] = useState<any[]>(() => data.targetList.rows.map(r => ({ ...r, status: 'idle' })))
  const [isValidating, setIsValidating] = useState(false)
  const [isFindingContacts, setIsFindingContacts] = useState(false)

  // data loads async after mount — re-sync rows when the live list arrives
  useEffect(() => {
    setRows(data.targetList.rows.map(r => ({ ...r, status: 'idle' })))
  }, [data.targetList.rows])

  const provenCount = rows.filter(r => r.proof === 'verified').length
  const contactsCount = rows.filter(r => (r as any).contact).length
  const total = rows.length

  const handleValidate = () => {
    setIsValidating(true)
    // Simulate validation
    let currentIdx = 0
    
    const interval = setInterval(() => {
      setRows(prev => {
        const next = [...prev]
        if (currentIdx < next.length) {
          next[currentIdx].proof = 'verifying'
          if (currentIdx > 0) {
            next[currentIdx - 1].proof = 'verified'
          }
        } else {
          next[next.length - 1].proof = 'verified'
          clearInterval(interval)
          setIsValidating(false)
        }
        return next
      })
      currentIdx++
    }, 300)
  }

  const handleFindContacts = async () => {
    setIsFindingContacts(true)
    try {
      await enrichContacts()                       // kicks off the Apollo background job
      const poll = setInterval(async () => {
        const s = await enrichStatus().catch(() => ({ status: "error" }))
        if (s.status === "done" || s.status === "idle" || s.status === "error") {
          clearInterval(poll)
          setIsFindingContacts(false)
          onReload?.()                             // reload → real Apollo contacts show
        }
      }, 3000)
    } catch {
      setIsFindingContacts(false)
    }
  }

  const handleAction = (id: number, action: 'keep' | 'reject') => {
    setRows(prev => prev.map(r => r.id === id ? { ...r, status: action } : r))
  }

  return (
    <div className="w-full pb-12 space-y-6">
      <div className="bg-surface border border-border rounded-lg p-6 flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center shadow-sm">
        <div className="space-y-4 flex-1 w-full max-w-xl">
          <h2 className="text-sm font-semibold text-ink">In-ICP companies to action</h2>
          
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono text-muted uppercase tracking-wider">
                <span>{provenCount}/{total} proven</span>
                <span>{Math.round((provenCount/total)*100 || 0)}%</span>
              </div>
              <Progress value={(provenCount/total)*100} className="h-1.5" />
            </div>
            
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono text-muted uppercase tracking-wider">
                <span>{contactsCount}/{total} with contacts</span>
                <span>{Math.round((contactsCount/total)*100 || 0)}%</span>
              </div>
              <Progress value={(contactsCount/total)*100} className="h-1.5" indicatorClassName="bg-score-high" />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full sm:w-auto">
          <Button 
            variant="outline" 
            onClick={handleValidate} 
            disabled={isValidating || provenCount === total}
            className="w-full sm:w-48 justify-start"
          >
            {isValidating ? <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted" /> : <Activity className="mr-2 h-4 w-4 text-accent" />}
            {isValidating ? "Verifying..." : "Validate + find proof"}
          </Button>
          <Button
            variant="outline"
            onClick={handleFindContacts}
            disabled={isFindingContacts || contactsCount === total}
            className="w-full sm:w-48 justify-start"
          >
            {isFindingContacts ? <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted" /> : <Mail className="mr-2 h-4 w-4 text-muted" />}
            {isFindingContacts ? "Finding contacts..." : "Find contacts"}
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto border-y border-border">
        <Table className="min-w-[1240px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 text-center">#</TableHead>
              <TableHead className="w-[250px]">Company</TableHead>
              <TableHead className="w-[300px]">Why in-ICP</TableHead>
              <TableHead className="w-[120px]">Proof</TableHead>
              <TableHead className="w-[170px]">Contact</TableHead>
              <TableHead className="w-[180px]">Designation</TableHead>
              <TableHead className="w-[220px]">Email</TableHead>
              <TableHead className="w-[150px]">Mobile</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow
                key={row.id}
                className={cn(
                  "transition-all duration-300",
                  row.status === 'reject' && "opacity-30 grayscale",
                  row.status === 'keep' && "bg-score-high/5"
                )}
              >
                <TableCell className="text-center text-xs text-muted tabular-nums">{i + 1}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    {row.domain ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`https://www.google.com/s2/favicons?domain=${row.domain}&sz=64`} alt="" className="w-5 h-5 rounded shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded bg-accent/15 text-accent text-[9px] font-bold flex items-center justify-center shrink-0">
                        {(row.company || "?").slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-medium text-ink truncate">{row.company}</div>
                      {row.domain && (
                        <a href={`https://${row.domain}`} target="_blank" rel="noreferrer" className="text-[11px] font-mono text-muted hover:text-accent truncate block">
                          {row.domain}
                        </a>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted">{row.why}</TableCell>
                <TableCell>
                  {row.proof === 'unverified' && <Badge variant="secondary" className="font-mono font-normal">unverified</Badge>}
                  {row.proof === 'verifying' && <Badge variant="outline" className="font-mono font-normal text-accent animate-pulse border-accent/50 bg-accent/5">verifying...</Badge>}
                  {row.proof === 'verified' && <Badge className="bg-score-high text-white font-mono font-normal border-transparent hover:bg-score-high">verified</Badge>}
                </TableCell>
                {/* Contact: name + LinkedIn icon beside it */}
                <TableCell className="text-xs">
                  {(row as any).contact ? (
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-ink truncate">{(row as any).contact}</span>
                      {(row as any).linkedin && (
                        <a href={(row as any).linkedin} target="_blank" rel="noreferrer" className="text-[#0A66C2] hover:opacity-80 shrink-0" title="LinkedIn profile">
                          <Linkedin className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted/50">—</span>
                  )}
                </TableCell>
                {/* Designation */}
                <TableCell className="text-xs text-muted">
                  {(row as any).title || <span className="text-muted/40">—</span>}
                </TableCell>
                {/* Email */}
                <TableCell className="text-xs">
                  {(row as any).email ? (
                    <a href={`mailto:${(row as any).email}`} className="font-mono text-accent hover:underline whitespace-nowrap">{(row as any).email}</a>
                  ) : (
                    <span className="text-muted/40">—</span>
                  )}
                </TableCell>
                {/* Mobile (Apollo phone — revealed by Find contacts) */}
                <TableCell className="text-xs">
                  {(row as any).phone ? (
                    <a href={`tel:${(row as any).phone}`} className="font-mono text-accent hover:underline whitespace-nowrap">{(row as any).phone}</a>
                  ) : (
                    <span className="text-muted/40">—</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleAction(row.id, 'reject')}
                      className={cn("h-8 w-8 rounded-full", row.status === 'reject' ? "bg-cut/10 text-cut" : "text-muted hover:text-cut hover:bg-cut/10")}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => handleAction(row.id, 'keep')}
                      className={cn("h-8 w-8 rounded-full", row.status === 'keep' ? "bg-score-high/10 text-score-high" : "text-muted hover:text-score-high hover:bg-score-high/10")}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
// Add Activity icon to imports
import { Activity } from "lucide-react"
