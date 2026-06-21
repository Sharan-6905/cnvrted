"use client";
import React, { useEffect, useState } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { listProfiles, pid, setProfileId, setUsername, getUsername } from "../lib/api";

export function ProfileSwitcher({ onNew }: { onNew: () => void }) {
  const [open, setOpen] = useState(false);
  const [profiles, setProfiles] = useState<{ id: string; name: string }[]>([]);
  const [current, setCurrent] = useState("My workspace");

  useEffect(() => {
    setCurrent(getUsername() || "My workspace");
    listProfiles().then((p) => setProfiles(p || [])).catch(() => {});
  }, []);

  function pick(p: { id: string; name: string }) {
    setProfileId(p.id);
    setUsername(p.name);
    window.location.reload(); // switch the whole dashboard to this profile
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md bg-surface-raised border border-border text-xs text-muted hover:text-ink transition-colors"
      >
        <span className="truncate">{current}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-50 shrink-0" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 mt-1 z-30 bg-surface border border-border rounded-md shadow-lg py-1 max-h-72 overflow-y-auto">
            {profiles.length === 0 && (
              <div className="px-2.5 py-1.5 text-xs text-muted/60">No profiles yet</div>
            )}
            {profiles.map((p) => (
              <button
                key={p.id}
                onClick={() => pick(p)}
                className={`w-full text-left px-2.5 py-1.5 text-xs hover:bg-surface-raised truncate ${
                  p.id === pid() ? "text-accent font-medium" : "text-ink"
                }`}
              >
                {p.name}
              </button>
            ))}
            <div className="border-t border-border my-1" />
            <button
              onClick={() => {
                setOpen(false);
                onNew();
              }}
              className="w-full text-left px-2.5 py-1.5 text-xs text-accent hover:bg-surface-raised inline-flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" /> New profile
            </button>
          </div>
        </>
      )}
    </div>
  );
}
