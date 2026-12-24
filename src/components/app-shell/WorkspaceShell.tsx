"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  ChevronRight,
  Command,
  Compass,
  CreditCard,
  Home,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  Palette,
  Plus,
  Search,
  Settings,
  Smartphone,
  Sparkles,
  Square,
  SwatchBook,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { CANVAS_PRESETS } from "@/lib/config";
import type { DesignDTO, MemberRole, TemplateDTO, UserDTO, WorkspaceDTO, WorkspaceUsageDTO } from "@/types";
import { cn } from "@/lib/utils";

interface WorkspaceShellProps {
  user: UserDTO;
  workspace: WorkspaceDTO;
  workspaces: WorkspaceDTO[];
  usage: WorkspaceUsageDTO;
  role: MemberRole;
  designCount: number;
  templateCount: number;
  spotlightDesigns: DesignDTO[];
  spotlightTemplates: TemplateDTO[];
  children: React.ReactNode;
}

const WORKSPACE_NAV = [
  { href: "/dashboard", label: "Designs", icon: LayoutGrid, key: "dashboard" },
  { href: "/templates", label: "Templates", icon: SwatchBook, key: "templates" },
  { href: "/brand-kit", label: "Brand Kit", icon: Palette, key: "brand-kit" },
  { href: "/shares", label: "Shares", icon: BarChart3, key: "shares" },
  { href: "/settings", label: "Settings", icon: Settings, key: "settings" },
];

const SITE_LINKS = [
  { href: "/", label: "Home Flagship", icon: Home },
  { href: "/studio", label: "Studio Tour", icon: Sparkles },
  { href: "/occasions", label: "Occasions", icon: Compass },
  { href: "/showcase", label: "Public Gallery", icon: SwatchBook },
  { href: "/pricing", label: "Plans & FAQ", icon: CreditCard },
  { href: "/about", label: "The Atelier", icon: LayoutGrid },
];

const PRESET_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  mail: Mail,
  square: Square,
  "id-card": CreditCard,
  smartphone: Smartphone,
};

/**
 * Canva-inspired Full-Width SaaS Workspace Shell:
 * - Sidebar is HIDDEN by default so designs get 100% full-width breathing room
 * - Prominent Home button & unified top horizontal workspace tabs
 * - Clicking [Menu] slides out the Workspace + Multi-Page Site drawer
 */
export function WorkspaceShell({
  user,
  workspace,
  workspaces,
  usage,
  designCount,
  templateCount,
  spotlightDesigns,
  spotlightTemplates,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newDesignOpen, setNewDesignOpen] = useState(false);
  const [newWsOpen, setNewWsOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState("");
  const [customW, setCustomW] = useState(500);
  const [customH, setCustomH] = useState(700);
  const [newWsName, setNewWsName] = useState("");
  const [switchingWs, setSwitchingWs] = useState(false);
  const [creatingWs, setCreatingWs] = useState(false);

  const quotaPct = usage.max_projects ? Math.min(100, (usage.projects / usage.max_projects) * 100) : 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  async function handleSwitchWorkspace(workspaceId: number) {
    setSwitchingWs(true);
    try {
      const res = await fetch("/api/workspace/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspace_id: workspaceId }),
      });
      if (!res.ok) {
        const d = await res.json();
        toast(d.message || "Could not switch workspace", "error");
        return;
      }
      toast("Switched workspace", "info");
      router.refresh();
    } finally {
      setSwitchingWs(false);
    }
  }

  async function handleCreateWorkspace(e: React.FormEvent) {
    e.preventDefault();
    if (!newWsName.trim()) return;
    setCreatingWs(true);
    try {
      const res = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newWsName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.message || "Failed to create workspace", "error");
        return;
      }
      toast(`Created workspace "${data.workspace.name}"`);
      setNewWsName("");
      setNewWsOpen(false);
      router.refresh();
    } finally {
      setCreatingWs(false);
    }
  }

  const spotlightResults = useMemo(() => {
    const q = spotlightQuery.trim().toLowerCase();
    const pages = [
      ...SITE_LINKS.map((l) => ({ type: "Site", title: l.label, subtitle: `Public page · ${l.href}`, href: l.href })),
      ...WORKSPACE_NAV.map((item) => ({ type: "Workspace", title: item.label, subtitle: `Manage ${item.label}`, href: item.href })),
    ];
    const designs = spotlightDesigns.map((d) => ({
      type: "Design",
      title: d.title,
      subtitle: `${d.category} · ${d.width}×${d.height}`,
      href: `/editor?id=${d.id}`,
    }));
    const templates = spotlightTemplates.map((t) => ({
      type: "Template",
      title: t.name,
      subtitle: `${t.category} template`,
      href: `/editor?templateId=${t.id}`,
    }));
    const all = [
      { type: "Action", title: "Create Blank Canvas", subtitle: "Open 500×700 Studio Editor", href: "/editor" },
      ...pages,
      ...designs,
      ...templates,
    ];
    if (!q) return all.slice(0, 12);
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [spotlightQuery, spotlightDesigns, spotlightTemplates]);

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Canva-Style Full-Width Top Navigation Bar */}
      <header className="glass-nav sticky top-0 z-40 rounded-none border-x-0 border-t-0 px-3 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          {/* Left: Collapsible Drawer Toggle + Brand + Explicit Home Button */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open workspace sidebar"
              title="Open sidebar menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text)] transition hover:bg-[var(--surface-hover)]"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link href="/" className="hidden shrink-0 transition-opacity hover:opacity-85 sm:inline-flex">
              <BrandMark showLabel />
            </Link>
            <Link href="/" className="inline-flex shrink-0 sm:hidden" aria-label="CardHub Home">
              <BrandMark showLabel={false} />
            </Link>

            <div className="hidden h-5 w-px bg-[var(--border-strong)] sm:block" />

            <Link
              href="/"
              title="Back to Home website"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow-xs transition hover:bg-[var(--surface-hover)]"
            >
              <Home className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Home</span>
            </Link>
          </div>

          {/* Center: Unified Horizontal SaaS Workspace Tabs (never wraps or collides) */}
          <nav className="hidden shrink-0 items-center gap-0.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-1 lg:flex" aria-label="Workspace navigation">
            {WORKSPACE_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition",
                    active
                      ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                  )}
                >
                  <Icon className={cn("h-3.5 w-3.5 shrink-0", active ? "text-[var(--accent)]" : "text-[var(--muted)]")} />
                  <span>{item.label}</span>
                  {item.key === "dashboard" && (
                    <span className="rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[var(--accent)]">
                      {designCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Spotlight, Theme, Workspace Pill, Create Design */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSpotlightOpen(true)}
              title="Search & jump (Ctrl/Cmd+K)"
              aria-label="Search workspace"
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-2.5 text-xs font-semibold text-[var(--muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden 2xl:inline">Quick jump</span>
              <kbd className="hidden items-center gap-0.5 rounded bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-bold md:inline-flex">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              title={`Active workspace: ${workspace.name}`}
              aria-label={`Workspace ${workspace.name}`}
              className="hidden h-9 items-center gap-2 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-1.5 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--border-strong)] sm:inline-flex 2xl:px-2.5"
            >
              <span
                className="flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-bold text-white"
                style={{ backgroundColor: user.avatar_color }}
              >
                {user.initials}
              </span>
              <span className="hidden max-w-[120px] truncate 2xl:inline">{workspace.name}</span>
            </button>

            <button
              type="button"
              onClick={() => setNewDesignOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent)] px-3 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-strong)] sm:px-3.5"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Create</span>
              <span className="hidden xl:inline">a design</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hidden-by-Default Slide-Over Sidebar Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[80]">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-stone-950/40"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel-strong fixed inset-y-0 left-0 z-10 flex w-[300px] max-w-[86vw] flex-col gap-5 overflow-y-auto p-5"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <Link href="/" onClick={() => setDrawerOpen(false)}>
                  <BrandMark badge="STUDIO" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-hover)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Workspace Switcher */}
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted)]">
                  <span>Active Workspace</span>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[var(--accent)]">
                    {usage.plan_name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={workspace.id}
                    disabled={switchingWs}
                    onChange={(e) => handleSwitchWorkspace(Number(e.target.value))}
                    aria-label="Switch active workspace"
                    className="w-full min-w-0 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-2 text-xs font-semibold text-[var(--text)] outline-none"
                  >
                    {workspaces.map((ws) => (
                      <option key={ws.id} value={ws.id}>
                        {ws.name} ({ws.role || "owner"})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      setNewWsOpen(true);
                    }}
                    title="Create new workspace"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] text-[var(--text)] hover:bg-[var(--accent)] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Workspace Section */}
              <div className="space-y-1">
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Workspace
                </p>
                {WORKSPACE_NAV.map((item) => {
                  const Icon = item.icon;
                  const active = pathname.startsWith(item.href);
                  const count =
                    item.key === "dashboard"
                      ? designCount
                      : item.key === "templates"
                      ? templateCount
                      : item.key === "shares"
                      ? usage.public_shares
                      : null;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                        active
                          ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {count !== null && (
                        <span className="rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold text-[var(--muted)]">
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
                <Link
                  href="/editor"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-1 flex items-center gap-3 rounded-xl bg-[var(--text)] px-3 py-2.5 text-sm font-semibold text-[var(--bg)]"
                >
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>Open Studio Canvas</span>
                </Link>
              </div>

              {/* Multi-Page Website Navigation */}
              <div className="space-y-1 border-t border-[var(--border)] pt-4">
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Explore Website
                </p>
                {SITE_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 text-[var(--muted)]" />
                        {item.label}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 opacity-40" />
                    </Link>
                  );
                })}
              </div>

              {/* Bottom Quota & Profile */}
              <div className="mt-auto space-y-3 pt-2">
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                  <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)]">
                    <span>Design Quota</span>
                    <span>
                      {usage.projects} / {usage.max_projects}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-600 to-rose-600 transition-all duration-500"
                      style={{ width: `${quotaPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] text-[var(--muted)]">
                    <span>{usage.storage_mb} MB used</span>
                    <span>{usage.max_storage_mb} MB max</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white"
                    style={{ backgroundColor: user.avatar_color }}
                  >
                    {user.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-[var(--text)]">{user.full_name}</p>
                    <p className="truncate text-[11px] text-[var(--muted)]">{user.email}</p>
                  </div>
                  <a
                    href="/api/auth/logout"
                    title="Sign out"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Full-Width Canva-Style Workspace Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-14">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile quick navigation"
        className="glass-nav fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-2xl px-2 py-2 lg:hidden"
      >
        {[
          { href: "/", icon: Home, label: "Home" },
          { href: "/dashboard", icon: LayoutGrid, label: "Designs" },
        ].map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold",
                active ? "text-[var(--accent)]" : "text-[var(--muted)]"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setNewDesignOpen(true)}
          aria-label="Create new design"
          className="inline-flex h-11 w-11 -translate-y-1 items-center justify-center rounded-2xl bg-[var(--accent)] text-white shadow-md shadow-amber-900/25"
        >
          <Plus className="h-5 w-5" />
        </button>
        {[
          { href: "/templates", icon: SwatchBook, label: "Templates" },
          { href: "/brand-kit", icon: Palette, label: "Brand" },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-semibold",
                active ? "text-[var(--accent)]" : "text-[var(--muted)]"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* New Design Format Modal */}
      <Modal
        open={newDesignOpen}
        onClose={() => setNewDesignOpen(false)}
        eyebrow="CREATE A DESIGN"
        title="Choose canvas format"
        description="Start from a calibrated card size or enter custom dimensions."
      >
        <div className="grid grid-cols-2 gap-3">
          {CANVAS_PRESETS.map((preset) => {
            const Icon = PRESET_ICONS[preset.icon] ?? Mail;
            return (
              <Link
                key={preset.id}
                href={`/editor?w=${preset.width}&h=${preset.height}&category=${encodeURIComponent(preset.category)}`}
                onClick={() => setNewDesignOpen(false)}
                className="flex flex-col gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 transition hover:border-[var(--accent)] hover:bg-[var(--surface-solid)] hover:shadow-sm"
              >
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: preset.accent }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[var(--text)]">{preset.label}</p>
                  <p className="text-xs text-[var(--muted)]">{preset.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setNewDesignOpen(false);
            router.push(`/editor?w=${customW}&h=${customH}&category=General`);
          }}
          className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5"
        >
          <label className="min-w-[90px] flex-1 space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
            Width (px)
            <input
              type="number"
              min={200}
              max={2000}
              value={customW}
              onChange={(e) => setCustomW(Number(e.target.value) || 500)}
              className="atelier-input py-2"
            />
          </label>
          <label className="min-w-[90px] flex-1 space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
            Height (px)
            <input
              type="number"
              min={200}
              max={2000}
              value={customH}
              onChange={(e) => setCustomH(Number(e.target.value) || 700)}
              className="atelier-input py-2"
            />
          </label>
          <button
            type="submit"
            className="rounded-xl bg-[var(--text)] px-4 py-2.5 text-xs font-semibold text-[var(--bg)] hover:opacity-90"
          >
            Launch Custom
          </button>
        </form>
      </Modal>

      {/* New Workspace Modal */}
      <Modal
        open={newWsOpen}
        onClose={() => setNewWsOpen(false)}
        eyebrow="MULTI-TENANT WORKSPACE"
        title="Create a workspace"
        description="Separate brand kits, collaborators, and designs by client or occasion."
      >
        <form onSubmit={handleCreateWorkspace} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="ws-name" className="text-xs font-semibold text-[var(--text-secondary)]">
              Workspace name
            </label>
            <input
              id="ws-name"
              type="text"
              required
              value={newWsName}
              onChange={(e) => setNewWsName(e.target.value)}
              placeholder="e.g. Client Events Studio"
              className="atelier-input"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNewWsOpen(false)}
              className="rounded-xl border border-[var(--border-strong)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingWs}
              className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-strong)] disabled:opacity-60"
            >
              {creatingWs ? "Creating..." : "Create Workspace"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Spotlight Command Palette */}
      <Modal open={spotlightOpen} onClose={() => setSpotlightOpen(false)} className="max-w-xl p-4">
        <div className="flex items-center gap-2.5 border-b border-[var(--border)] pb-3 pr-8">
          <Search className="h-4 w-4 text-[var(--accent)]" />
          <input
            autoFocus
            type="search"
            value={spotlightQuery}
            onChange={(e) => setSpotlightQuery(e.target.value)}
            placeholder="Jump to website page, design, or template..."
            className="w-full bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--subtle)]"
          />
        </div>
        <div className="mt-2 max-h-[55vh] space-y-1 overflow-y-auto">
          {spotlightResults.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--muted)]">No matching results found.</p>
          ) : (
            spotlightResults.map((item) => (
              <button
                key={`${item.type}-${item.href}-${item.title}`}
                type="button"
                onClick={() => {
                  setSpotlightOpen(false);
                  setSpotlightQuery("");
                  router.push(item.href);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[var(--surface-hover)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">{item.title}</p>
                  <p className="truncate text-xs text-[var(--muted)]">{item.subtitle}</p>
                </div>
                <span className="shrink-0 rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  {item.type}
                </span>
              </button>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
