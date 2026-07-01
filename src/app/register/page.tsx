"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { registerUser, isAuthed } from "../../lib/auth";

// mirrors the backend policy so the user gets instant feedback
function passwordProblems(pw: string): string[] {
  const p: string[] = [];
  if (pw.length < 10) p.push("10+ characters");
  if (!/[A-Z]/.test(pw)) p.push("an uppercase letter");
  if (!/[a-z]/.test(pw)) p.push("a lowercase letter");
  if (!/\d/.test(pw)) p.push("a number");
  if (!/[^A-Za-z0-9]/.test(pw)) p.push("a symbol");
  return p;
}

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isAuthed()) router.replace("/");
  }, [router]);

  const problems = passwordProblems(password);
  const canSubmit = email.trim() && username.trim() && problems.length === 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !canSubmit) return;
    setError("");
    setBusy(true);
    try {
      await registerUser({ email: email.trim(), username: username.trim(), password });
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed.");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-4 py-10">
      <div className="w-full max-w-[380px]">
        <div className="mb-6 text-center">
          <span className="font-sans font-bold text-[22px] tracking-tight text-black">
            cnvrted <span style={{ color: "#BA7517" }}>v1.5</span>
          </span>
          <p className="text-[13px] text-black/50 mt-1">Create your account</p>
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
            <label className="block text-[12px] text-black/60 mb-1">Name</label>
            <input
              type="text" required value={username} onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-black/[0.12] text-[14px] outline-none focus:border-black/40"
              placeholder="Your name or company" autoComplete="username"
            />
          </div>
          <div>
            <label className="block text-[12px] text-black/60 mb-1">Password</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-black/[0.12] text-[14px] outline-none focus:border-black/40"
              placeholder="••••••••••" autoComplete="new-password"
            />
            {password && problems.length > 0 && (
              <p className="text-[12px] text-black/45 mt-1.5">Needs {problems.join(", ")}.</p>
            )}
          </div>

          {error && <p className="text-[13px] text-red-600">{error}</p>}

          <button
            type="submit" disabled={busy || !canSubmit}
            className="w-full py-2.5 rounded-lg bg-black text-white text-[14px] font-medium disabled:opacity-40"
          >
            {busy ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="text-center text-[13px] text-black/50 mt-4">
          Already have an account?{" "}
          <a href="/login" style={{ color: "#BA7517" }} className="font-medium">Log in</a>
        </p>
      </div>
    </main>
  );
}
