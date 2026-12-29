"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";
import type { PlanTierKey, UserDTO } from "@/types";

export function PricingClient({
  currentUser,
}: {
  currentUser: UserDTO | null;
  currentPlan?: PlanTierKey | null;
  billingMode?: "test" | "live" | "unconfigured";
  stripeConfigured?: boolean;
}) {
  const highlights = [
    "Every invitation & card template unlocked — zero paywalls",
    "Unlimited saved designs, custom templates & team seats",
    "2x HD PNG, JPEG, SVG & print-ready PDF downloads",
    "AI Magic copy assistant & live 3D flip previews",
    "Instant hosted share links + installable offline PWA app",
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-12 pb-16 pt-4">
      <section className="glass-panel rounded-[2rem] p-8 text-center sm:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-3.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          100% Free Forever · No Subscriptions
        </span>
        <h1 className="font-editorial mt-4 text-4xl font-semibold text-[var(--text)] sm:text-5xl">
          Everything in CardHub Studio is completely free
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
          No trials, no credit card, no locked templates, and no export watermarks. Customize invitations, download print-ready PDFs or HD images, share 3D links, or install CardHub as an app.
        </p>

        <ul className="mx-auto mt-8 grid max-w-2xl gap-3 text-left sm:grid-cols-2">
          {highlights.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-3.5 text-xs font-medium text-[var(--text)]"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/showcase"
            className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)]"
          >
            Browse All Invitations
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={currentUser ? "/editor" : "/api/auth/demo"}
            className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-6 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
          >
            Open Studio Editor
          </Link>
          <PwaInstallButton />
        </div>
      </section>
    </div>
  );
}
