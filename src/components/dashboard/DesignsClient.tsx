"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import {
  ArrowRight,
  Check,
  CheckSquare,
  Copy,
  CreditCard,
  Crown,
  ExternalLink,
  Eye,
  Globe,
  Heart,
  Home,
  LayoutGrid,
  List,
  Mail,
  Pencil,
  Plus,
  Search,
  Share2,
  Smartphone,
  Sparkles,
  Square,
  SwatchBook,
  Trash2,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { CANVAS_PRESETS } from "@/lib/config";
import type { DesignDTO, TemplateDTO, UserDTO, WorkspaceDTO, WorkspaceUsageDTO } from "@/types";
import { cn, formatRelativeDate } from "@/lib/utils";

const FORMAT_META: Record<string, { ratio: string; icon: React.ComponentType<{ className?: string }> }> = {
  mail: { ratio: "aspect-[5/7] h-14", icon: Mail },
  square: { ratio: "aspect-square h-12", icon: Square },
  "id-card": { ratio: "aspect-[7/4] h-10", icon: CreditCard },
  smartphone: { ratio: "aspect-[9/16] h-14", icon: Smartphone },
};

export function DesignsClient({
  user,
  workspace,
  initialDesigns,
  recommendedTemplates,
  templateCount,
  categories,
  usage,
}: {
  user: UserDTO;
  workspace: WorkspaceDTO;
  initialDesigns: DesignDTO[];
  recommendedTemplates: TemplateDTO[];
  templateCount: number;
  categories: string[];
  usage: WorkspaceUsageDTO;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [designs, setDesigns] = useState<DesignDTO[]>(initialDesigns);
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<"all" | "favorites" | "public" | "drafts">("all");
  const [category, setCategory] = useState("all");
  const [sortBy, setSortBy] = useState<"updated" | "created" | "title">("updated");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Multi-select bulk actions
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Dialog states
  const [renameTarget, setRenameTarget] = useState<DesignDTO | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [shareTarget, setShareTarget] = useState<DesignDTO | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DesignDTO | null>(null);

  const firstName = (user.full_name || "Creator").split(" ")[0];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = designs.filter((d) => {
      if (statusTab === "favorites" && !d.is_favorite) return false;
      if (statusTab === "public" && !d.is_public) return false;
      if (statusTab === "drafts" && d.is_public) return false;
      if (category !== "all" && d.category.toLowerCase() !== category.toLowerCase()) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "created") return (b.created_at || "").localeCompare(a.created_at || "");
      return (b.updated_at || "").localeCompare(a.updated_at || "");
    });
  }, [designs, search, statusTab, category, sortBy]);

  const matchingTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return recommendedTemplates;
    return recommendedTemplates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
    );
  }, [recommendedTemplates, search]);

  const publicCount = designs.filter((d) => d.is_public).length;
  const quotaPct = usage.max_projects ? Math.min(100, (designs.length / usage.max_projects) * 100) : 0;

  async function toggleFavorite(d: DesignDTO) {
    const nextVal = !d.is_favorite;
    setDesigns((prev) => prev.map((x) => (x.id === d.id ? { ...x, is_favorite: nextVal } : x)));
    const res = await fetch(`/api/projects/${d.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_favorite: nextVal }),
    });
    if (!res.ok) {
      setDesigns((prev) => prev.map((x) => (x.id === d.id ? { ...x, is_favorite: !nextVal } : x)));
      toast("Could not update favorite status", "error");
    }
  }

  async function handleDuplicate(d: DesignDTO) {
    const res = await fetch(`/api/projects/${d.id}/duplicate`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Could not duplicate design", "error");
      return;
    }
    setDesigns((prev) => [data.project, ...prev]);
    toast(`Duplicated "${d.title}"`);
    router.refresh();
  }

  async function handleRenameSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const res = await fetch(`/api/projects/${renameTarget.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: renameValue.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Failed to rename", "error");
      return;
    }
    setDesigns((prev) => prev.map((x) => (x.id === renameTarget.id ? data.project : x)));
    toast("Design renamed");
    setRenameTarget(null);
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    const res = await fetch(`/api/projects/${deleteTarget.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      toast(data.message || "Failed to delete", "error");
      return;
    }
    setDesigns((prev) => prev.filter((x) => x.id !== deleteTarget.id));
    toast(`Deleted "${deleteTarget.title}"`, "info");
    setDeleteTarget(null);
    router.refresh();
  }

  function openShareModal(d: DesignDTO) {
    setShareTarget(d);
    setShareUrl(d.is_public && d.share_token ? `${window.location.origin}/share/${d.share_token}` : null);
  }

  async function updateShare(patch: { is_public?: boolean; allow_remix?: boolean }) {
    if (!shareTarget) return;
    const res = await fetch(`/api/projects/${shareTarget.id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Failed to update share settings", "error");
      return;
    }
    const updated: DesignDTO = {
      ...shareTarget,
      is_public: data.is_public,
      allow_remix: data.allow_remix,
      share_token: data.share_token,
    };
    setShareTarget(updated);
    setShareUrl(data.share_url);
    setDesigns((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    if (patch.is_public === true) {
      confetti({ particleCount: 40, spread: 58, origin: { y: 0.7 } });
      toast("Public 3D link published!");
    } else if (patch.is_public === false) {
      toast("Link set to private", "info");
    }
  }

  async function handleBulkAction(action: "favorite" | "unfavorite" | "delete") {
    if (selectedIds.length === 0) return;
    const res = await fetch("/api/projects/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action }),
    });
    if (!res.ok) {
      toast("Bulk action failed", "error");
      return;
    }
    if (action === "delete") {
      setDesigns((prev) => prev.filter((x) => !selectedIds.includes(x.id)));
      toast(`Deleted ${selectedIds.length} design(s)`, "info");
    } else {
      setDesigns((prev) =>
        prev.map((x) => (selectedIds.includes(x.id) ? { ...x, is_favorite: action === "favorite" } : x))
      );
      toast(`Updated ${selectedIds.length} design(s)`);
    }
    setSelectedIds([]);
    setSelectMode(false);
    router.refresh();
  }

  function toggleSelected(id: number) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div className="space-y-9">
      {/* Canva-Style Command Hero Banner */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#2b1d14] via-[#7c3411] to-[#881337] px-6 py-10 text-white shadow-[0_20px_50px_-18px_rgba(68,26,12,0.42)] sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-rose-300/15 blur-3xl" />

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-amber-100">
              <Sparkles className="h-3 w-3" />
              {workspace.name} · {usage.plan_name}
            </span>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/90 transition hover:bg-white/20"
            >
              <Home className="h-3 w-3" />
              Visit Home Site
            </Link>
          </div>

          <h1 className="font-editorial text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            What will you design today, {firstName}?
          </h1>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-amber-50/85 sm:text-base">
            Search your designs or templates, launch a preset format, or open a blank 3D-ready studio canvas.
          </p>

          {/* Centered Canva Search Bar */}
          <div className="mx-auto mt-6 flex max-w-2xl items-center gap-2 rounded-2xl bg-white p-2 pl-4 text-stone-900 shadow-lg">
            <Search className="h-4 w-4 shrink-0 text-stone-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your designs, invitations, VIP passes, or templates..."
              className="w-full bg-transparent text-sm text-stone-900 outline-none placeholder:text-stone-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-stone-500 hover:bg-stone-100"
              >
                Clear
              </button>
            )}
            <Link
              href="/editor"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#b45309] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#92400e]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Blank Canvas</span>
            </Link>
          </div>

          {/* Quick Category Pills inside Banner */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            {[
              { label: "Your Designs", action: () => setStatusTab("all") },
              { label: "Templates", href: "/templates" },
              { label: "Brand Kit", href: "/brand-kit" },
              { label: "Public Shares", href: "/shares" },
              { label: "Workspace & Plan", href: "/settings" },
            ].map((pill) =>
              pill.href ? (
                <Link
                  key={pill.label}
                  href={pill.href}
                  className="rounded-full bg-white/12 px-3.5 py-1.5 font-semibold text-white/95 transition hover:bg-white/22"
                >
                  {pill.label}
                </Link>
              ) : (
                <button
                  key={pill.label}
                  type="button"
                  onClick={pill.action}
                  className="rounded-full bg-white/20 px-3.5 py-1.5 font-semibold text-white transition hover:bg-white/30"
                >
                  {pill.label}
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* Canva-Style Proportional Format Launcher */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CANVAS_PRESETS.map((preset) => {
          const meta = FORMAT_META[preset.icon] ?? FORMAT_META.mail;
          const Icon = meta.icon;
          return (
            <Link
              key={preset.id}
              href={`/editor?w=${preset.width}&h=${preset.height}&category=${encodeURIComponent(preset.category)}`}
              className="glass-panel group flex flex-col items-center justify-between gap-3 rounded-2xl p-4 text-center transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md"
            >
              <div className="flex h-16 w-full items-center justify-center">
                <div
                  className={cn(
                    meta.ratio,
                    "flex items-center justify-center rounded-lg text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
                  )}
                  style={{ backgroundColor: preset.accent }}
                >
                  <Icon className="h-4 w-4 opacity-95" />
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-[var(--text)]">{preset.label}</p>
                <p className="text-[11px] text-[var(--muted)]">{preset.width} × {preset.height}</p>
              </div>
            </Link>
          );
        })}

        <Link
          href="/templates"
          className="glass-panel group flex flex-col items-center justify-between gap-3 rounded-2xl border-dashed p-4 text-center transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md"
        >
          <div className="flex h-16 w-full items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] transition-transform duration-200 group-hover:scale-105">
              <SwatchBook className="h-5 w-5" />
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-[var(--text)]">Template Library</p>
            <p className="text-[11px] text-[var(--muted)]">{templateCount} curated layouts</p>
          </div>
        </Link>
      </section>

      {/* Compact SaaS KPI Bar */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3.5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Designs</p>
            <p className="font-editorial text-2xl font-semibold text-[var(--text)]">{designs.length}</p>
          </div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
            <LayoutGrid className="h-4.5 w-4.5" />
          </span>
        </div>

        <Link href="/shares" className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3.5 transition hover:border-[var(--border-strong)]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Live Shares</p>
            <p className="font-editorial text-2xl font-semibold text-[var(--text)]">{publicCount}</p>
          </div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--sage-soft)] text-[var(--sage)]">
            <Globe className="h-4.5 w-4.5" />
          </span>
        </Link>

        <Link href="/shares" className="glass-panel flex items-center justify-between rounded-2xl px-4 py-3.5 transition hover:border-[var(--border-strong)]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">Total Views</p>
            <p className="font-editorial text-2xl font-semibold text-[var(--text)]">{usage.total_views}</p>
          </div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--rose-soft)] text-[var(--rose)]">
            <Eye className="h-4.5 w-4.5" />
          </span>
        </Link>

        <Link href="/settings" className="glass-panel flex flex-col justify-center gap-1.5 rounded-2xl px-4 py-3.5 transition hover:border-[var(--border-strong)]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              <Crown className="h-3.5 w-3.5 text-amber-600" />
              {usage.plan_name}
            </span>
            <span className="text-[11px] font-bold text-[var(--text)]">
              {designs.length}/{usage.max_projects}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-600 to-rose-600"
              style={{ width: `${quotaPct}%` }}
            />
          </div>
        </Link>
      </section>

      {/* Recent Designs Gallery */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text)]">Recent designs</h2>
            <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "favorites", label: "Favorites" },
                  { id: "public", label: "Published" },
                  { id: "drafts", label: "Drafts" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setStatusTab(t.id)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    statusTab === t.id
                      ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] outline-none"
            >
              <option value="all">All categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat.toLowerCase()}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "updated" | "created" | "title")}
              aria-label="Sort designs"
              className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] outline-none"
            >
              <option value="updated">Recently edited</option>
              <option value="created">Newest created</option>
              <option value="title">Title A–Z</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSelectMode((v) => !v);
                setSelectedIds([]);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
                selectMode
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              )}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              Select
            </button>

            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Grid view"
                className={cn(
                  "rounded-lg p-1.5 transition",
                  viewMode === "grid" ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--muted)]"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="List view"
                className={cn(
                  "rounded-lg p-1.5 transition",
                  viewMode === "list" ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--muted)]"
                )}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Toolbar */}
        {selectMode && (
          <div className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5">
            <span className="text-xs font-bold text-[var(--text)]">{selectedIds.length} selected</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedIds(filtered.map((d) => d.id))}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--surface-hover)]"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() => handleBulkAction("favorite")}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-1 text-xs font-semibold hover:bg-[var(--surface-hover)]"
              >
                Favorite
              </button>
              <button
                type="button"
                onClick={() => handleBulkAction("delete")}
                className="rounded-lg bg-[var(--danger-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--danger)] hover:opacity-85"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectMode(false);
                  setSelectedIds([]);
                }}
                className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-hover)]"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="h-5 w-5" />
            </span>
            <h3 className="font-editorial mt-3 text-xl font-semibold text-[var(--text)]">
              {designs.length === 0 ? "Your canvas desk is ready" : "No designs match your filters"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-[var(--muted)]">
              {designs.length === 0
                ? "Pick a format above or click any template below to start designing."
                : "Try clearing the search or switching status tabs."}
            </p>
            <div className="mt-4 flex gap-2">
              <Link
                href="/editor"
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
              >
                Create Design
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusTab("all");
                  setCategory("all");
                }}
                className="rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((d) => {
              const isSelected = selectedIds.includes(d.id);
              return (
                <article
                  key={d.id}
                  className={cn(
                    "glass-panel group overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:shadow-md",
                    isSelected && "border-[var(--accent)] ring-2 ring-[var(--accent-soft)]"
                  )}
                >
                  <div className="relative aspect-[5/7] overflow-hidden bg-[var(--surface-muted)]">
                    <Link
                      href={selectMode ? "#" : `/editor?id=${d.id}`}
                      onClick={(e) => {
                        if (selectMode) {
                          e.preventDefault();
                          toggleSelected(d.id);
                        }
                      }}
                      className="block h-full w-full"
                    >
                      {d.thumbnail ? (
                        <img
                          src={d.thumbnail}
                          alt={d.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center p-4 text-center">
                          <span className="font-editorial text-lg text-[var(--muted)]">{d.title}</span>
                        </div>
                      )}
                    </Link>

                    {selectMode && (
                      <button
                        type="button"
                        onClick={() => toggleSelected(d.id)}
                        className={cn(
                          "absolute left-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-lg border",
                          isSelected
                            ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                            : "border-white/80 bg-white/90 text-transparent"
                        )}
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => toggleFavorite(d)}
                      aria-label="Toggle favorite"
                      className={cn(
                        "absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 shadow-xs transition hover:scale-105",
                        d.is_favorite ? "text-rose-600" : "text-stone-500"
                      )}
                    >
                      <Heart className={cn("h-4 w-4", d.is_favorite && "fill-current")} />
                    </button>

                    <div className="absolute bottom-2 left-2 flex gap-1">
                      <span className="rounded-full bg-stone-950/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                        {d.category}
                      </span>
                      {d.is_public && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          <Globe className="h-2.5 w-2.5" /> Live
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 p-3">
                    <div className="min-w-0">
                      <Link href={`/editor?id=${d.id}`} className="block truncate text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)]">
                        {d.title}
                      </Link>
                      <p className="text-[11px] text-[var(--muted)]">
                        {d.width}×{d.height} · {formatRelativeDate(d.updated_at)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border)] pt-2">
                      <Link
                        href={`/editor?id=${d.id}`}
                        className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
                      >
                        Edit
                      </Link>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => openShareModal(d)}
                          title="Share"
                          className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenameTarget(d);
                            setRenameValue(d.title);
                          }}
                          title="Rename"
                          className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(d)}
                          title="Duplicate"
                          className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(d)}
                          title="Delete"
                          className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="glass-panel divide-y divide-[var(--border)] overflow-hidden rounded-2xl">
            {filtered.map((d) => (
              <div key={d.id} className="flex flex-wrap items-center gap-3 p-3.5 transition hover:bg-[var(--surface-muted)]">
                {selectMode && (
                  <button
                    type="button"
                    onClick={() => toggleSelected(d.id)}
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-md border",
                      selectedIds.includes(d.id)
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border-strong)]"
                    )}
                  >
                    <Check className="h-3 w-3" />
                  </button>
                )}
                <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]">
                  {d.thumbnail && <img src={d.thumbnail} alt={d.title} className="h-full w-full object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/editor?id=${d.id}`} className="truncate font-semibold text-[var(--text)] hover:text-[var(--accent)]">
                    {d.title}
                  </Link>
                  <p className="text-xs text-[var(--muted)]">
                    {d.category} · {d.width}×{d.height} · Edited {formatRelativeDate(d.updated_at)}
                  </p>
                </div>
                {d.is_public && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sage-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--sage)]">
                    <Globe className="h-3 w-3" /> {d.view_count} views
                  </span>
                )}
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => toggleFavorite(d)} className={cn("rounded-lg p-2", d.is_favorite ? "text-rose-600" : "text-[var(--muted)]")}>
                    <Heart className={cn("h-4 w-4", d.is_favorite && "fill-current")} />
                  </button>
                  <button type="button" onClick={() => openShareModal(d)} className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-hover)]">
                    <Share2 className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => { setRenameTarget(d); setRenameValue(d.title); }} className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--surface-hover)]">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setDeleteTarget(d)} className="rounded-lg p-2 text-[var(--muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Canva-Style "Templates for you" Strip */}
      <section className="space-y-4 border-t border-[var(--border)] pt-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
              Start Fast
            </p>
            <h2 className="font-editorial text-2xl font-semibold text-[var(--text)]">
              Templates for you
            </h2>
          </div>
          <Link href="/templates" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline">
            See all {templateCount} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
          {matchingTemplates.map((tpl) => (
            <Link
              key={tpl.id}
              href={`/editor?templateId=${tpl.id}`}
              className="glass-panel group overflow-hidden rounded-2xl transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md"
            >
              <div className="aspect-[5/7] overflow-hidden bg-[var(--surface-muted)]">
                {tpl.thumbnail && (
                  <img
                    src={tpl.thumbnail}
                    alt={tpl.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                )}
              </div>
              <div className="p-2">
                <p className="truncate text-[11px] font-semibold text-[var(--text)]">{tpl.name}</p>
                <p className="truncate text-[10px] text-[var(--muted)]">{tpl.category}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Rename Modal */}
      <Modal open={Boolean(renameTarget)} onClose={() => setRenameTarget(null)} eyebrow="PROJECT DETAILS" title="Rename design">
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            required
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            className="atelier-input"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRenameTarget(null)} className="rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white">
              Save Title
            </button>
          </div>
        </form>
      </Modal>

      {/* Share Modal */}
      <Modal
        open={Boolean(shareTarget)}
        onClose={() => setShareTarget(null)}
        eyebrow="PUBLIC 3D SHARE LINK"
        title={shareTarget?.title || "Share design"}
        description="Anyone with this URL can inspect the card in 3D, download PNG/PDF, or remix their own copy."
      >
        {shareTarget && (
          <div className="space-y-4">
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5 text-sm font-medium">
              <span>Enable Public Share Link</span>
              <input
                type="checkbox"
                checked={shareTarget.is_public}
                onChange={(e) => updateShare({ is_public: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5 text-sm font-medium">
              <span>Allow visitors to remix in Studio</span>
              <input
                type="checkbox"
                checked={shareTarget.allow_remix}
                onChange={(e) => updateShare({ allow_remix: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
            {shareTarget.is_public && shareUrl && (
              <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-2">
                <input readOnly value={shareUrl} className="w-full bg-transparent px-2 text-xs text-[var(--text)] outline-none" />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareUrl);
                    toast("Link copied to clipboard!");
                  }}
                  className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
                >
                  Copy
                </button>
                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        eyebrow="CONFIRM DELETE"
        title="Delete design?"
        description={`This will permanently remove "${deleteTarget?.title ?? ""}" from your workspace.`}
      >
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold">
            Cancel
          </button>
          <button type="button" onClick={handleDeleteConfirm} className="rounded-xl bg-[var(--danger)] px-4 py-2 text-xs font-semibold text-white">
            Delete Design
          </button>
        </div>
      </Modal>
    </div>
  );
}
