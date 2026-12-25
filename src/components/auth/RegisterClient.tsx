"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Eye, EyeOff, Lock, Mail, Play, User } from "lucide-react";
import { AuthSplitLayout } from "./AuthSplitLayout";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { cn } from "@/lib/utils";

export function RegisterClient() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => {
    if (!password) return 0;
    let score = 1;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) || /\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password) || password.length >= 12) score++;
    return score;
  }, [password]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          workspace_name: workspaceName,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Could not create account.");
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
      eyebrow="START FREE"
      heroTitle="Launch your studio in 30 seconds."
      heroBody="Create an isolated workspace stocked with 18+ curated templates, Brand Kit controls, and 3D share links."
    >
      <div className="space-y-1">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
          New Workspace
        </p>
        <h2 className="font-editorial text-3xl font-semibold text-[var(--text)]">
          Create your account
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Starter tier is free — no credit card required.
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

      <form onSubmit={onSubmit} className="mt-5 space-y-3.5">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="full_name" className="text-xs font-semibold text-[var(--text-secondary)]">
              Full name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                id="full_name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Lee"
                className="atelier-input pl-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="workspace_name" className="text-xs font-semibold text-[var(--text-secondary)]">
              Workspace <span className="text-[var(--subtle)]">(opt.)</span>
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
              <input
                id="workspace_name"
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                placeholder="Atelier Studio"
                className="atelier-input pl-9"
              />
            </div>
          </div>
        </div>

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
              placeholder="jordan@studio.com"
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
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
              placeholder="Minimum 6 characters"
              className="atelier-input pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--muted)] hover:bg-[var(--surface-hover)]"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {capsLock && (
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
              Caps Lock is turned on
            </p>
          )}
          {password.length > 0 && (
            <div className="flex items-center gap-1.5 pt-1">
              {[1, 2, 3, 4].map((lvl) => (
                <span
                  key={lvl}
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors",
                    lvl <= strength
                      ? strength <= 1
                        ? "bg-rose-500"
                        : strength === 2
                        ? "bg-amber-500"
                        : "bg-emerald-600"
                      : "bg-[var(--border)]"
                  )}
                />
              ))}
              <span className="ml-1 text-[10px] font-semibold text-[var(--muted)]">
                {strength <= 1 ? "Weak" : strength === 2 ? "Fair" : strength === 3 ? "Good" : "Strong"}
              </span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--accent)] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)] disabled:opacity-75"
        >
          {loading ? (
            <>
              <LoadingSpinner size="sm" label="" />
              <span>Creating workspace...</span>
            </>
          ) : (
            <span>Create Free Workspace</span>
          )}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-[11px] font-medium text-[var(--muted)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        or explore right away
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <a
        href="/api/auth/demo"
        className="flex items-center justify-between rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-muted)] px-4 py-3 text-left transition hover:border-[var(--accent)] hover:bg-[var(--accent-soft)]"
      >
        <div>
          <p className="text-xs font-bold text-[var(--text)]">Try Live Demo Workspace</p>
          <p className="text-[11px] text-[var(--muted)]">Instant access · no signup required</p>
        </div>
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white">
          <Play className="h-3.5 w-3.5 fill-current" />
        </span>
      </a>

      <p className="mt-5 text-center text-xs text-[var(--muted)]">
        Already have an account?{" "}
        <Link href="/auth/login" className="font-semibold text-[var(--accent)] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthSplitLayout>
  );
}
