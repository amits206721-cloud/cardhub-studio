"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronDown,
  CreditCard,
  ExternalLink,
  FlaskConical,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { useToast } from "@/components/ui/ToastProvider";
import { PLAN_TIERS } from "@/lib/config";
import type { BillingCycle, BillingMode, PlanTierKey, UserDTO } from "@/types";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    q: "How do CardHub Studio payments and upgrades work?",
    a: "Upgrades run through Stripe-hosted Checkout with encrypted card entry, promo code support, and instant workspace quota activation via signed webhooks. CardHub never touches or stores your card numbers.",
  },
  {
    q: "What does Test / Sandbox Mode mean?",
    a: "While we finish billing verification, checkout runs in Stripe Test Mode so you can walk through upgrades, renewals, and invoices safely without charging a real card.",
  },
  {
    q: "Can I cancel, switch plans, or download invoices anytime?",
    a: "Yes. Open Settings → Manage Billing to launch the Stripe Customer Portal, where you can upgrade, downgrade with automatic proration, update your card, download PDF invoices, or cancel in one click.",
  },
  {
    q: "Can I try the full studio before upgrading?",
    a: "Yes. Starter is permanently free and includes 15 designs, 5 custom templates, Brand Kits, interactive 3D previews, PNG/JPEG/SVG/PDF exports, and hosted share links.",
  },
];

export function PricingClient({
  currentUser,
  currentPlan = null,
  billingMode = "unconfigured",
  stripeConfigured = false,
}: {
  currentUser: UserDTO | null;
  currentPlan?: PlanTierKey | null;
  billingMode?: BillingMode;
  stripeConfigured?: boolean;
}) {
  const { toast } = useToast();
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [loadingTier, setLoadingTier] = useState<PlanTierKey | null>(null);

  async function startCheckout(tier: "pro" | "team") {
    if (!currentUser) return;
    if (currentUser.is_demo) {
      toast("Create a free account first before testing Stripe Checkout.", "info");
      return;
    }
    setLoadingTier(tier);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan_tier: tier, billing_cycle: billing }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast(data.message || "Could not start Stripe Checkout.", "error");
        return;
      }
      window.location.href = data.url;
    } catch {
      toast("Network error while contacting Stripe Checkout.", "error");
    } finally {
      setLoadingTier(null);
    }
  }

  return (
    <div className="space-y-20">
      <PageHero
        sectionIndex="04 / WORKSPACE PLANS"
        breadcrumb="Plans"
        eyebrow={
          billingMode === "test"
            ? "Stripe Sandbox · Test Mode"
            : billingMode === "live"
            ? "Secure Stripe Checkout · USD"
            : "Stripe Ready · Test Mode Setup"
        }
        title="Simple plans for"
        highlight="every studio."
        description="Start free on Starter forever, or upgrade your workspace through Stripe-hosted Checkout with instant quota unlocking, promo codes, and self-serve billing management."
        actions={
          <div className="flex flex-wrap items-center gap-3">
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
            {billingMode === "test" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)]">
                <FlaskConical className="h-3.5 w-3.5" />
                Test Mode — No Real Charges
              </span>
            )}
          </div>
        }
      />

      {!stripeConfigured && (
        <div className="glass-panel flex flex-col gap-2 rounded-2xl border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            <p className="text-[var(--text-secondary)]">
              <strong className="text-[var(--text)]">Stripe Checkout is wired and ready.</strong>{" "}
              Add your Stripe Test API key, webhook secret, and Price IDs in Vercel environment variables to activate live sandbox payments.
            </p>
          </div>
          <Link
            href={currentUser ? "/settings" : "/auth/register"}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
          >
            {currentUser ? "Open Billing Settings" : "Create free account"}
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Plan Cards */}
      <section className="grid gap-5 md:grid-cols-3">
        {(Object.keys(PLAN_TIERS) as PlanTierKey[]).map((key) => {
          const tier = PLAN_TIERS[key];
          const featured = key === "pro";
          const isCurrent = currentPlan === key;
          const isPaid = key === "pro" || key === "team";
          const annualTotal = `$${(tier.annualTotalCents / 100).toFixed(0)}/yr`;

          return (
            <div
              key={key}
              className={cn(
                "glass-panel flex flex-col justify-between rounded-3xl p-7 transition hover:-translate-y-1",
                featured && "border-[var(--accent)] shadow-md ring-1 ring-[var(--accent-soft)]"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
                    {tier.name}
                  </span>
                  {isCurrent ? (
                    <span className="rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sage)]">
                      Current Plan
                    </span>
                  ) : featured ? (
                    <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                      Most Popular
                    </span>
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline gap-2">
                  <p className="font-editorial text-4xl font-semibold text-[var(--text)]">
                    {billing === "annual" ? tier.annualPrice : tier.price}
                  </p>
                  {isPaid && billing === "annual" && (
                    <span className="text-xs font-semibold text-[var(--muted)]">
                      billed {annualTotal}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-[var(--muted)]">{tier.description}</p>
                <ul className="mt-6 space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {[
                    `Up to ${tier.max_projects} workspace designs`,
                    `${tier.max_templates} custom templates`,
                    `${tier.max_members} collaborator seat(s)`,
                    `${tier.max_storage_mb} MB cloud canvas storage`,
                    "3D Preview, Brand Kit & Share Links",
                    isPaid ? "Stripe invoices & self-serve portal" : "Free forever, no card required",
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sage)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                {!currentUser ? (
                  <Link
                    href={isPaid ? `/auth/register?plan=${key}&cycle=${billing}` : "/auth/register"}
                    className={cn(
                      "inline-flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition",
                      featured
                        ? "bg-[var(--accent)] text-white shadow-sm hover:bg-[var(--accent-strong)]"
                        : "border border-[var(--border-strong)] bg-[var(--surface-solid)] text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    )}
                  >
                    {isPaid ? `Choose ${tier.name}` : "Start Free"}
                  </Link>
                ) : isCurrent || !isPaid ? (
                  <Link
                    href="/settings"
                    className="inline-flex w-full items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-5 py-3 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--surface-hover)]"
                  >
                    {isCurrent ? "Manage in Settings" : "Included on Starter"}
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={loadingTier !== null || !stripeConfigured}
                    onClick={() => startCheckout(key)}
                    className={cn(
                      "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
                      featured
                        ? "bg-[var(--accent)] text-white shadow-sm hover:bg-[var(--accent-strong)]"
                        : "border border-[var(--border-strong)] bg-[var(--surface-solid)] text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    )}
                  >
                    {loadingTier === key ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    {stripeConfigured
                      ? `Upgrade to ${tier.name}`
                      : `Stripe Keys Needed`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--muted)]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-4 w-4 text-[var(--sage)]" />
          Secured by Stripe Checkout
        </span>
        <span>Cancel or switch anytime</span>
        <span>Instant workspace quota activation</span>
        <span>Promo codes supported</span>
      </div>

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
                <th className="px-6 py-4">Starter ($0)</th>
                <th className="px-6 py-4 text-[var(--accent)]">Pro Studio ($14/mo)</th>
                <th className="px-6 py-4">Agency Team ($39/mo)</th>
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
                ["Stripe Billing Portal & Invoices", "—", "Included", "Included"],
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
