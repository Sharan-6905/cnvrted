"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser, isAuthed } from "../../lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // already logged in → straight to the app
  useEffect(() => {
    if (isAuthed()) router.replace("/");
  }, [router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await loginUser({ email: email.trim(), password });
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-4">
      <div className="w-full max-w-[380px]">
        <div className="mb-6 text-center">
          <span className="font-sans font-bold text-[22px] tracking-tight text-black">
            cnvrted <span style={{ color: "#BA7517" }}>v1.5</span>
          </span>
          <p className="text-[13px] text-black/50 mt-1">Log in to your workspace</p>
        </div>

        <form onSubmit={submit} className="bg-white border border-black/[0.08] rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <label className="block text-[12px] text-black/60 mb-1">Email</label>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-black/[0.12] text-[14px] outline-none focus:border-black/40"
              placeholder="you@company.com" autoComplete="email"
            />
          </div>
          <div>
            <label className="block text-[12px] text-black/60 mb-1">Password</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-black/[0.12] text-[14px] outline-none focus:border-black/40"
              placeholder="••••••••••" autoComplete="current-password"
            />
          </div>

          {error && <p className="text-[13px] text-red-600">{error}</p>}

          <button
            type="submit" disabled={busy}
            className="w-full py-2.5 rounded-lg bg-black text-white text-[14px] font-medium disabled:opacity-50"
          >
            {busy ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="text-center text-[13px] text-black/50 mt-4">
          New here?{" "}
          <a href="/register" style={{ color: "#BA7517" }} className="font-medium">Create an account</a>
        </p>
      </div>
    </main>
  );
}
