"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  CreditCard,
  Download,
  ExternalLink,
  FlaskConical,
  Loader2,
  LogOut,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PLAN_TIERS } from "@/lib/config";
import type {
  BillingCycle,
  BillingSummaryDTO,
  MemberRole,
  PlanTierKey,
  UserDTO,
  WorkspaceDTO,
  WorkspaceMemberDTO,
  WorkspaceUsageDTO,
} from "@/types";
import { cn } from "@/lib/utils";

function formatStatusLabel(status: string, cancelAtPeriodEnd: boolean): { label: string; tone: string } {
  if (cancelAtPeriodEnd && (status === "active" || status === "trialing")) {
    return { label: "Canceling", tone: "bg-[var(--accent-soft)] text-[var(--accent)]" };
  }
  switch (status) {
    case "active":
      return { label: "Active", tone: "bg-[var(--sage-soft)] text-[var(--sage)]" };
    case "trialing":
      return { label: "Trial", tone: "bg-[var(--sage-soft)] text-[var(--sage)]" };
    case "past_due":
      return { label: "Past Due", tone: "bg-[var(--danger-soft)] text-[var(--danger)]" };
    default:
      return { label: "Starter Free", tone: "bg-[var(--surface-muted)] text-[var(--text-secondary)]" };
  }
}

export function SettingsClient({
  user,
  workspace,
  initialUsage,
  initialMembers,
  initialBilling,
  userRole,
}: {
  user: UserDTO;
  workspace: WorkspaceDTO;
  initialUsage: WorkspaceUsageDTO;
  initialMembers: WorkspaceMemberDTO[];
  initialBilling: BillingSummaryDTO;
  userRole: MemberRole;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [wsName, setWsName] = useState(workspace.name);
  const [cycle, setCycle] = useState<BillingCycle>(initialBilling.billing_cycle || "monthly");
  const [usage, setUsage] = useState<WorkspaceUsageDTO>(initialUsage);
  const [billing, setBilling] = useState<BillingSummaryDTO>(initialBilling);
  const [members, setMembers] = useState<WorkspaceMemberDTO[]>(initialMembers);
  const [saving, setSaving] = useState(false);
  const [checkoutTier, setCheckoutTier] = useState<PlanTierKey | null>(null);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [syncingBilling, setSyncingBilling] = useState(false);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [inviting, setInviting] = useState(false);

  const isOwner = userRole === "owner";

  useEffect(() => {
    const status = searchParams.get("billing");
    const sessionId = searchParams.get("session_id");
    if (!status) return;

    if (status === "canceled") {
      toast("Checkout canceled — your plan was not changed.", "info");
      router.replace("/settings");
      return;
    }

    if (status === "success" && sessionId) {
      let active = true;
      setSyncingBilling(true);
      fetch("/api/billing/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      })
        .then(async (res) => {
          const data = await res.json();
          if (!active) return;
          if (!res.ok) {
            toast(data.message || "Payment received — refreshing subscription status...", "info");
            return;
          }
          if (data.usage) setUsage(data.usage);
          if (data.billing) setBilling(data.billing);
          toast(`Subscription active: ${data.usage?.plan_name || "Updated plan"}!`);
          router.replace("/settings");
          router.refresh();
        })
        .catch(() => {
          if (active) toast("Could not verify checkout session immediately. Refresh shortly.", "error");
        })
        .finally(() => {
          if (active) setSyncingBilling(false);
        });
      return () => {
        active = false;
      };
    }
  }, [searchParams, router, toast]);

  async function saveWorkspaceName(e: React.FormEvent) {
    e.preventDefault();
    if (!isOwner) {
      toast("Only workspace owners can rename a workspace.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: wsName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.message || "Could not save settings", "error");
        return;
      }
      setUsage(data.usage);
      toast("Workspace name updated!");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function startCheckout(tier: "pro" | "team") {
    if (!isOwner) {
      toast("Only workspace owners can upgrade plans.", "error");
      return;
    }
    if (user.is_demo) {
      toast("Create a free account first before testing Stripe Checkout.", "info");
      return;
    }
    setCheckoutTier(tier);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan_tier: tier, billing_cycle: cycle }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast(data.message || "Could not open Stripe Checkout.", "error");
        return;
      }
      window.location.href = data.url;
    } catch {
      toast("Network error while contacting Stripe Checkout.", "error");
    } finally {
      setCheckoutTier(null);
    }
  }

  async function openBillingPortal() {
    if (!isOwner) {
      toast("Only workspace owners can manage billing.", "error");
      return;
    }
    setOpeningPortal(true);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast(data.message || "Could not open Stripe Billing Portal.", "error");
        return;
      }
      window.location.href = data.url;
    } catch {
      toast("Network error while opening Billing Portal.", "error");
    } finally {
      setOpeningPortal(false);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      const res = await fetch("/api/workspace/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.message || "Could not add member", "error");
        return;
      }
      setMembers((prev) => {
        const idx = prev.findIndex((m) => m.id === data.member.id);
        if (idx >= 0) return prev.map((m) => (m.id === data.member.id ? data.member : m));
        return [...prev, data.member];
      });
      setUsage(data.usage);
      setInviteEmail("");
      toast("Team member added!");
      router.refresh();
    } finally {
      setInviting(false);
    }
  }

  async function handleRoleChange(memberId: number, role: "editor" | "viewer") {
    const res = await fetch(`/api/workspace/members/${memberId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Could not update role", "error");
      return;
    }
    setMembers((prev) => prev.map((m) => (m.id === memberId ? data.member : m)));
    toast("Updated member role");
  }

  async function handleRemove(memberId: number) {
    const res = await fetch(`/api/workspace/members/${memberId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Could not remove member", "error");
      return;
    }
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    setUsage(data.usage);
    toast("Member removed", "info");
    router.refresh();
  }

  const badge = formatStatusLabel(billing.subscription_status, billing.cancel_at_period_end);
  const periodEndFormatted = billing.current_period_end
    ? new Date(billing.current_period_end).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
            Multi-Tenant SaaS · Stripe Billing
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
            Workspace, Plan &amp; Team
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
            Manage your Stripe subscription, seat quotas, collaborators, and JSON backups.
          </p>
        </div>
        <a
          href="/api/workspace/export"
          className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] shadow-xs hover:bg-[var(--surface-hover)]"
        >
          <Download className="h-4 w-4 text-[var(--accent)]" />
          Export JSON Backup
        </a>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
        <div className="space-y-6">
          {/* Subscription & Billing Card */}
          <div className="glass-panel space-y-5 rounded-3xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent)]">
                    Subscription &amp; Billing
                  </span>
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", badge.tone)}>
                    {badge.label}
                  </span>
                  {billing.mode === "test" && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                      <FlaskConical className="h-3 w-3" />
                      Test Mode
                    </span>
                  )}
                </div>
                <p className="font-editorial text-2xl font-semibold text-[var(--text)]">
                  {PLAN_TIERS[billing.plan_tier].name}
                  <span className="ml-2 text-base font-normal text-[var(--muted)]">
                    {billing.billing_cycle === "annual"
                      ? PLAN_TIERS[billing.plan_tier].annualPrice
                      : PLAN_TIERS[billing.plan_tier].price}
                  </span>
                </p>
                {periodEndFormatted && (
                  <p className="text-xs text-[var(--muted)]">
                    {billing.cancel_at_period_end ? "Access ends on" : "Renews on"} {periodEndFormatted}
                  </p>
                )}
              </div>

              {billing.has_customer && isOwner && (
                <button
                  type="button"
                  disabled={openingPortal}
                  onClick={openBillingPortal}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)] disabled:opacity-60"
                >
                  {openingPortal ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <ExternalLink className="h-3.5 w-3.5 text-[var(--accent)]" />
                  )}
                  Manage Billing
                </button>
              )}
            </div>

            {syncingBilling && (
              <div className="flex items-center gap-2 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3 text-xs font-semibold text-[var(--accent)]">
                <Loader2 className="h-4 w-4 animate-spin" />
                Syncing your Stripe Checkout session...
              </div>
            )}

            {!billing.configured && (
              <div className="rounded-2xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                <strong className="text-[var(--text)]">Stripe Sandbox Keys Not Added Yet.</strong>{" "}
                Add <code className="rounded bg-[var(--surface-solid)] px-1">STRIPE_SECRET_KEY</code>,{" "}
                <code className="rounded bg-[var(--surface-solid)] px-1">STRIPE_WEBHOOK_SECRET</code>, and the 4{" "}
                <code className="rounded bg-[var(--surface-solid)] px-1">STRIPE_PRICE_*</code> env vars in Vercel to turn on live Test Mode checkouts.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Upgrade or compare plans
              </span>
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
                {(["monthly", "annual"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCycle(m)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition",
                      cycle === m
                        ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs"
                        : "text-[var(--muted)]"
                    )}
                  >
                    {m === "annual" ? "Annual -20%" : "Monthly"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {(Object.keys(PLAN_TIERS) as PlanTierKey[]).map((key) => {
                const tier = PLAN_TIERS[key];
                const active = billing.plan_tier === key;
                const isPaid = key === "pro" || key === "team";

                return (
                  <div
                    key={key}
                    className={cn(
                      "flex flex-col justify-between gap-3 rounded-2xl border p-3.5",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]/70 ring-1 ring-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--surface-solid)]"
                    )}
                  >
                    <div>
                      <strong className="text-sm font-bold text-[var(--text)]">{tier.name}</strong>
                      <p className="font-editorial mt-1 text-xl font-semibold text-[var(--accent)]">
                        {cycle === "annual" ? tier.annualPrice : tier.price}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--muted)]">
                        {tier.max_projects} cards · {tier.max_members} seats
                      </p>
                    </div>

                    {active ? (
                      <span className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--surface-solid)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--sage)]">
                        <Check className="h-3.5 w-3.5" />
                        Current
                      </span>
                    ) : isPaid ? (
                      <button
                        type="button"
                        disabled={!isOwner || !billing.configured || checkoutTier !== null}
                        onClick={() => startCheckout(key)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-2.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        {checkoutTier === key ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <CreditCard className="h-3 w-3" />
                        )}
                        {billing.has_customer && billing.subscription_status === "active"
                          ? "Switch Plan"
                          : "Upgrade"}
                      </button>
                    ) : (
                      <span className="inline-flex items-center justify-center rounded-xl bg-[var(--surface-muted)] px-2.5 py-1.5 text-[11px] font-semibold text-[var(--muted)]">
                        Free Base
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
              {[
                { label: "Designs Used", val: usage.projects, max: usage.max_projects },
                { label: "Custom Templates", val: usage.templates, max: usage.max_templates },
                { label: "Storage (MB)", val: usage.storage_mb, max: usage.max_storage_mb },
              ].map((row) => {
                const pct = row.max ? Math.min(100, (row.val / row.max) * 100) : 0;
                return (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-[var(--text-secondary)]">{row.label}</span>
                      <span className="text-[var(--text)]">
                        {row.val} / {row.max}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--sage)]" />
              Plan quotas update automatically via verified Stripe webhooks.
            </p>
          </div>

          {/* Workspace Name Form */}
          <form onSubmit={saveWorkspaceName} className="glass-panel flex flex-col gap-3 rounded-3xl p-6 sm:flex-row sm:items-end">
            <label className="flex-1 space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              Workspace Name
              <input
                type="text"
                required
                disabled={!isOwner}
                value={wsName}
                onChange={(e) => setWsName(e.target.value)}
                className="atelier-input disabled:opacity-60"
              />
            </label>
            <button
              type="submit"
              disabled={saving || !isOwner}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--text)] px-5 py-2.5 text-sm font-semibold text-[var(--bg)] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Rename
            </button>
          </form>
        </div>

        {/* Team Members */}
        <div className="glass-panel flex flex-col gap-5 rounded-3xl p-6">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent)]">
              Team Members
            </span>
            <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-xs font-bold text-[var(--text-secondary)]">
              {members.length} / {usage.max_members}
            </span>
          </div>

          <div className="space-y-2.5">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-3"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                    style={{ backgroundColor: m.user?.avatar_color || "#B45309" }}
                  >
                    {m.user?.initials || "CH"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[var(--text)]">
                      {m.user?.full_name || "Member"}
                    </p>
                    <p className="truncate text-[11px] text-[var(--muted)]">{m.user?.email}</p>
                  </div>
                </div>

                {m.user_id === workspace.owner_id ? (
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--accent)]">
                    Owner
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <select
                      value={m.role}
                      onChange={(e) => handleRoleChange(m.id, e.target.value as "editor" | "viewer")}
                      className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-muted)] px-2 py-1 text-xs font-semibold outline-none"
                    >
                      <option value="editor">Editor</option>
                      <option value="viewer">Viewer</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemove(m.id)}
                      className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                      aria-label="Remove member"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleInvite} className="flex flex-col gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 sm:flex-row">
            <input
              type="email"
              required
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="Collaborator's CardHub email"
              className="atelier-input py-2 text-xs"
            />
            <select
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value as "editor" | "viewer")}
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-2 text-xs font-semibold outline-none"
            >
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
            <button
              type="submit"
              disabled={inviting}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--text)] px-3.5 py-2 text-xs font-semibold text-[var(--bg)] disabled:opacity-60"
            >
              <UserPlus className="h-3.5 w-3.5" />
              Add
            </button>
          </form>

          <div className="mt-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
              Your Account
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--text)]">{user.full_name}</p>
                <p className="truncate text-xs text-[var(--muted)]">{user.email}</p>
              </div>
              <a
                href="/api/auth/logout"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
