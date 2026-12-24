"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { PLAN_TIERS } from "@/lib/config";
import type { PlanTierKey, UserDTO } from "@/types";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "Can I try the full studio before creating an account?",
    a: "Yes. Launch the Live Demo workspace anytime to explore all 12 templates, Brand Kits, drag-and-drop layers, and interactive 3D share links.",
  },
  {
    q: "What file formats are included on every plan?",
    a: "Even Starter includes 2× Retina PNG, high-quality JPEG, editable SVG vector, and print-ready PDF exports.",
  },
  {
    q: "How do workspace seats and tenant isolation work?",
    a: "Each workspace isolates its designs, templates, Brand Kit, and collaborator permissions (Owner, Editor, Viewer). You can create and switch between multiple workspaces seamlessly.",
  },
  {
    q: "Can guests flip and download my shared cards without signing in?",
    a: "Yes. Hosted share links load an interactive 3D viewer directly in the browser with no account required. If remixing is enabled, guests can remix a copy in one click.",
  },
];

export function PricingClient({ currentUser }: { currentUser: UserDTO | null }) {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-20">
      <PageHero
        sectionIndex="04 / WORKSPACE PLANS"
        breadcrumb="Plans"
        eyebrow="Free Public Launch · v1.0"
        title="Unlocked free during"
        highlight="our v1.0 launch."
        description="Start free with full 3D creative tools, Brand Kits, and hosted sharing. Every workspace tier is open free for early creators while we launch to the public."
        actions={
          <div className="inline-flex items-center gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {(["monthly", "annual"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setBilling(mode)}
                className={cn(
                  "rounded-xl px-4 py-2 text-xs font-semibold capitalize transition",
                  billing === mode
                    ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                )}
              >
                {mode === "annual" ? "Annual · Save 20%" : "Monthly"}
              </button>
            ))}
          </div>
        }
      />

      {/* Plan Cards */}
      <section className="grid gap-5 md:grid-cols-3">
        {(Object.keys(PLAN_TIERS) as PlanTierKey[]).map((key) => {
          const tier = PLAN_TIERS[key];
          const featured = key === "pro";
          return (
            <div
              key={key}
              className={cn(
                "glass-panel flex flex-col justify-between rounded-3xl p-7 transition hover:-translate-y-1",
                featured && "border-[var(--accent)] shadow-md ring-1 ring-[var(--accent-soft)]"
              )}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
                    {tier.name}
                  </span>
                  {featured && (
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="font-editorial mt-4 text-4xl font-semibold text-[var(--text)]">
                  {billing === "annual" ? tier.annualPrice : tier.price}
                </p>
                <p className="mt-2 text-sm text-[var(--muted)]">{tier.description}</p>
                <ul className="mt-6 space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {[
                    `Up to ${tier.max_projects} workspace designs`,
                    `${tier.max_templates} custom templates`,
                    `${tier.max_members} collaborator seat(s)`,
                    `${tier.max_storage_mb} MB cloud canvas storage`,
                    "3D Preview, Brand Kit & Share Links",
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sage)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href={currentUser ? "/settings" : "/auth/register"}
                className={cn(
                  "mt-8 inline-flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition",
                  featured
                    ? "bg-[var(--accent)] text-white shadow-sm hover:bg-[var(--accent-strong)]"
                    : "border border-[var(--border-strong)] bg-[var(--surface-solid)] text-[var(--text)] hover:bg-[var(--surface-hover)]"
                )}
              >
                {currentUser ? `Manage ${tier.name}` : `Start with ${tier.name}`}
              </Link>
            </div>
          );
        })}
      </section>

      {/* Architectural Comparison Table */}
      <section className="space-y-5">
        <h2 className="font-editorial text-2xl font-semibold text-[var(--text)] sm:text-3xl">
          Specification matrix
        </h2>
        <div className="glass-panel overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-[var(--border)] bg-[var(--surface-muted)] text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              <tr>
                <th className="px-6 py-4">Capability</th>
                <th className="px-6 py-4">Starter</th>
                <th className="px-6 py-4 text-[var(--accent)]">Pro Studio</th>
                <th className="px-6 py-4">Agency Team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {[
                ["Workspace Designs", "15", "250", "2,000"],
                ["Custom Templates", "5", "100", "500"],
                ["Team Collaborators", "1", "5", "25"],
                ["Canvas Storage", "25 MB", "500 MB", "2,048 MB"],
                ["2D/3D Studio & Paper Finishes", "Included", "Included", "Included"],
                ["Brand Kit & WCAG Contrast", "Included", "Included", "Included"],
                ["Public 3D Viewer & Remix", "Included", "Included", "Included"],
                ["JSON Workspace Backup", "Included", "Included", "Included"],
              ].map((row) => (
                <tr key={row[0]} className="transition hover:bg-[var(--surface-muted)]/60">
                  <td className="px-6 py-3.5 font-medium text-[var(--text)]">{row[0]}</td>
                  <td className="px-6 py-3.5 text-[var(--text-secondary)]">{row[1]}</td>
                  <td className="px-6 py-3.5 font-semibold text-[var(--text)]">{row[2]}</td>
                  <td className="px-6 py-3.5 text-[var(--text-secondary)]">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 space-y-6">
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
            Common Questions
          </p>
          <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--text)]">
            Frequently asked
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q} className="glass-panel overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[var(--text)]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[var(--muted)] transition-transform duration-300",
                      expanded && "rotate-180 text-[var(--accent)]"
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-[var(--border)] px-5 pb-4 pt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
