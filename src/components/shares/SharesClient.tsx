"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Copy, ExternalLink, Eye, GitFork, Globe, Lock, RefreshCw, Search } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type { DesignDTO } from "@/types";
import { cn, formatRelativeDate } from "@/lib/utils";

export function SharesClient({
  workspaceName,
  initialDesigns,
}: {
  workspaceName: string;
  initialDesigns: DesignDTO[];
}) {
  const { toast } = useToast();
  const [designs, setDesigns] = useState<DesignDTO[]>(initialDesigns);
  const [filter, setFilter] = useState<"all" | "public" | "private">("all");
  const [search, setSearch] = useState("");

  const stats = useMemo(() => {
    const pub = designs.filter((d) => d.is_public);
    const totalViews = designs.reduce((sum, d) => sum + (d.view_count || 0), 0);
    const remixable = pub.filter((d) => d.allow_remix).length;
    return {
      publicCount: pub.length,
      totalViews,
      remixable,
      privateCount: designs.length - pub.length,
      maxViews: Math.max(1, ...pub.map((d) => d.view_count || 0)),
    };
  }, [designs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designs.filter((d) => {
      if (filter === "public" && !d.is_public) return false;
      if (filter === "private" && d.is_public) return false;
      if (!q) return true;
      return d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
    });
  }, [designs, filter, search]);

  async function updateShare(
    design: DesignDTO,
    patch: { is_public?: boolean; allow_remix?: boolean; regenerate?: boolean }
  ) {
    const res = await fetch(`/api/projects/${design.id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Failed to update share settings", "error");
      return;
    }
    setDesigns((prev) =>
      prev.map((d) =>
        d.id === design.id
          ? {
              ...d,
              is_public: data.is_public,
              allow_remix: data.allow_remix,
              share_token: data.share_token,
            }
          : d
      )
    );
    if (patch.is_public === true) {
      confetti({ particleCount: 40, spread: 55, origin: { y: 0.7 } });
      toast(`Published "${design.title}"!`);
    } else if (patch.regenerate) {
      toast("Generated fresh share URL", "info");
    } else {
      toast("Updated share permissions");
    }
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
            Hosted Viewer &amp; Remix
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
            Public Shares &amp; Analytics
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
            Track live views across {workspaceName}, manage remix permissions, or rotate public URLs anytime.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-4 py-2.5 text-sm font-semibold text-[var(--text)]"
        >
          All Designs
        </Link>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Active Links", value: stats.publicCount, note: "Live public 3D URLs", icon: Globe, color: "text-[var(--sage)]" },
          { label: "Total Views", value: stats.totalViews, note: "Across shared cards", icon: Eye, color: "text-[var(--accent)]" },
          { label: "Remixable", value: stats.remixable, note: "Visitors can remix", icon: GitFork, color: "text-[var(--rose)]" },
          { label: "Private Drafts", value: stats.privateCount, note: "Workspace only", icon: Lock, color: "text-stone-500" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass-panel rounded-2xl p-4">
              <div className="flex items-center justify-between text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--muted)]">
                <span>{card.label}</span>
                <Icon className={cn("h-4 w-4", card.color)} />
              </div>
              <p className="font-editorial mt-2 text-3xl font-semibold text-[var(--text)]">{card.value}</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">{card.note}</p>
            </div>
          );
        })}
      </section>

      {/* Filter bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {(["all", "public", "private"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                filter === status
                  ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                  : "border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text-secondary)]"
              )}
            >
              {status === "all" ? "All Designs" : `${status} Only`}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by card title..."
            className="atelier-input py-1.5 pl-8 text-xs"
          />
        </div>
      </div>

      {/* Shares list with animated view distribution bar */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl p-12 text-center text-sm text-[var(--muted)]">
            No designs match your current share filter.
          </div>
        ) : (
          filtered.map((d) => {
            const shareUrl =
              typeof window !== "undefined" && d.is_public && d.share_token
                ? `${window.location.origin}/share/${d.share_token}`
                : d.is_public && d.share_token
                ? `/share/${d.share_token}`
                : null;
            const barPct = d.is_public ? Math.min(100, ((d.view_count || 0) / stats.maxViews) * 100) : 0;

            return (
              <div key={d.id} className="glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center">
                <div className="h-20 w-14 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-alt)]">
                  {d.thumbnail && <img src={d.thumbnail} alt={d.title} className="h-full w-full object-cover" />}
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={`/editor?id=${d.id}`} className="truncate text-sm font-bold text-[var(--text)] hover:text-[var(--accent)]">
                      {d.title}
                    </Link>
                    <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--muted)]">
                      {d.category}
                    </span>
                    <span className="text-[11px] text-[var(--muted)]">
                      Updated {formatRelativeDate(d.updated_at)}
                    </span>
                  </div>

                  {/* Mini view bar */}
                  <div className="flex items-center gap-2.5">
                    <div className="h-1.5 max-w-xs flex-1 overflow-hidden rounded-full bg-[var(--border)]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${barPct}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full bg-[var(--sage)]"
                      />
                    </div>
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      {d.view_count} views
                    </span>
                  </div>

                  {shareUrl && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="max-w-xs truncate rounded-lg bg-[var(--surface-muted)] px-2 py-1 text-[11px] text-[var(--text-secondary)]">
                        {shareUrl}
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(shareUrl);
                          toast("Share URL copied!");
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-solid)] px-2 py-1 text-[11px] font-semibold border border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                      >
                        <Copy className="h-3 w-3" /> Copy
                      </button>
                      <a
                        href={shareUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-solid)] px-2 py-1 text-[11px] font-semibold border border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                      >
                        <ExternalLink className="h-3 w-3" /> Open
                      </a>
                      <button
                        type="button"
                        onClick={() => updateShare(d, { regenerate: true })}
                        title="Rotate link token"
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--surface-solid)] px-2 py-1 text-[11px] font-semibold border border-[var(--border-strong)] hover:bg-[var(--surface-hover)]"
                      >
                        <RefreshCw className="h-3 w-3" /> Rotate
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={d.is_public}
                      onChange={(e) => updateShare(d, { is_public: e.target.checked })}
                      className="h-3.5 w-3.5 accent-[var(--accent)]"
                    />
                    Public
                  </label>
                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={d.allow_remix}
                      onChange={(e) => updateShare(d, { allow_remix: e.target.checked })}
                      className="h-3.5 w-3.5 accent-[var(--sage)]"
                    />
                    Allow Remix
                  </label>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
