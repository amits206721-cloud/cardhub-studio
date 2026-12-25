"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail, Play } from "lucide-react";
import { AuthSplitLayout } from "./AuthSplitLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export function LoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, remember }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Invalid email or password.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <AuthSplitLayout
      eyebrow="WELCOME BACK"
      heroTitle="Pick up right where you left off."
      heroBody="Return to your Canva-style design hub, inspect cards in 3D, and publish shareable invitations in seconds."
    >
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
          Account Access
        </p>
        <h2 className="font-editorial text-3xl font-semibold text-[var(--text)]">
          Sign in to CardHub
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Enter your workspace email and password to continue.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-rose-500/20 bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-semibold text-[var(--text-secondary)]">
            Email address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@studio.com"
              className="atelier-input pl-10"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="text-xs font-semibold text-[var(--text-secondary)]">
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              id="password"
              type={showPass ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
              placeholder="Enter your password"
              className="atelier-input pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {capsLock && (
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              Caps Lock is turned on
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded accent-[var(--accent)]"
          />
          Keep me signed in for 14 days
        </label>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)] disabled:opacity-75"
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" label="" />
              <span>Signing in...</span>
            </>
          ) : (
            <span>Sign in to Workspace</span>
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-[11px] font-medium text-[var(--muted)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        or try instantly
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <a
        href="/api/auth/demo"
        className="flex items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-muted)] px-4 py-3 text-left transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
      >
        <div>
          <p className="text-xs font-bold text-[var(--text)]">Launch Demo Studio Workspace</p>
          <p className="text-[11px] text-[var(--muted)]">No account needed · 18+ curated templates ready</p>
        </div>
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
          <Play className="h-3.5 w-3.5 fill-current" />
        </span>
      </a>

      <p className="mt-6 text-center text-xs text-[var(--muted)]">
        New to CardHub?{" "}
        <Link href="/auth/register" className="font-semibold text-[var(--accent)] hover:underline">
          Create a free workspace
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
