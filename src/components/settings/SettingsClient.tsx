"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Download, Loader2, LogOut, Trash2, UserPlus } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { PLAN_TIERS } from "@/lib/config";
import type {
  PlanTierKey,
  UserDTO,
  WorkspaceDTO,
  WorkspaceMemberDTO,
  WorkspaceUsageDTO,
} from "@/types";
import { cn } from "@/lib/utils";

export function SettingsClient({
  user,
  workspace,
  initialUsage,
  initialMembers,
}: {
  user: UserDTO;
  workspace: WorkspaceDTO;
  initialUsage: WorkspaceUsageDTO;
  initialMembers: WorkspaceMemberDTO[];
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [wsName, setWsName] = useState(workspace.name);
  const [planTier, setPlanTier] = useState<PlanTierKey>(
    (workspace.plan_tier in PLAN_TIERS ? workspace.plan_tier : "free") as PlanTierKey
  );
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");
  const [usage, setUsage] = useState<WorkspaceUsageDTO>(initialUsage);
  const [members, setMembers] = useState<WorkspaceMemberDTO[]>(initialMembers);
  const [saving, setSaving] = useState(false);

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"editor" | "viewer">("editor");
  const [inviting, setInviting] = useState(false);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: wsName.trim(), plan_tier: planTier }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.message || "Could not save settings", "error");
        return;
      }
      setUsage(data.usage);
      toast("Workspace settings updated!");
      router.refresh();
    } finally {
      setSaving(false);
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

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
            Multi-Tenant SaaS
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
            Workspace, Plan &amp; Team
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
            Configure your workspace tier, seat quotas, collaborators, and JSON backups.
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

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <form onSubmit={saveSettings} className="glass-panel space-y-6 rounded-3xl p-6">
          <label className="block space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
            Workspace Name
            <input
              type="text"
              required
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
              className="atelier-input"
            />
          </label>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Subscription Plan Tier
                </span>
                <p className="text-[11px] text-[var(--muted)]">
                  Free during CardHub v1.0 public launch — switch workspace quotas freely anytime.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
                {(["monthly", "annual"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCycle(m)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize transition",
                      cycle === m ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs" : "text-[var(--muted)]"
                    )}
                  >
                    {m === "annual" ? "Annual -20%" : "Monthly"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {(Object.keys(PLAN_TIERS) as PlanTierKey[]).map((key) => {
                const tier = PLAN_TIERS[key];
                const active = planTier === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPlanTier(key)}
                    className={cn(
                      "flex flex-col items-start gap-1 rounded-2xl border p-3.5 text-left transition",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-[var(--surface-solid)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <strong className="text-sm font-bold text-[var(--text)]">{tier.name}</strong>
                    <span className="font-editorial text-xl font-semibold text-[var(--accent)]">
                      {cycle === "annual" ? tier.annualPrice : tier.price}
                    </span>
                    <span className="text-[11px] text-[var(--muted)]">
                      {tier.max_projects} cards · {tier.max_members} seats
                    </span>
                  </button>
                );
              })}
            </div>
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

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-strong)] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Save Workspace Settings
            </button>
          </div>
        </form>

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
