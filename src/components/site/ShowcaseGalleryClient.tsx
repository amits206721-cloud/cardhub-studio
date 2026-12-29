"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Download,
  Eye,
  FlipHorizontal2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { TiltCard } from "@/components/ui/TiltCard";
import { Modal } from "@/components/ui/Modal";
import { Card3DStage, type CardFinish } from "@/components/ui/Card3DStage";
import type { TemplateDTO, UserDTO } from "@/types";
import { cn } from "@/lib/utils";

type FormatFilter = "all" | "portrait" | "landscape" | "square" | "story";
type StyleFilter = "all" | "floral" | "luxury" | "modern" | "playful";
type ColorToneFilter = "all" | "gold" | "rose" | "sage" | "dark" | "navy";
type SortOption = "popular" | "az" | "newest";

function inferStyle(t: TemplateDTO): Exclude<StyleFilter, "all"> {
  const txt = `${t.name} ${t.description} ${t.category}`.toLowerCase();
  if (/bloom|botanical|floral|garden|olive|cloud|shower/.test(txt)) return "floral";
  if (/confetti|party|birthday|bash|pop|summer|soiree/.test(txt)) return "playful";
  if (/midnight|gold|foil|gala|jubilee|luxury|vip|champagne/.test(txt)) return "luxury";
  return "modern";
}

function inferTone(t: TemplateDTO): Exclude<ColorToneFilter, "all"> {
  const txt = `${t.name} ${t.description}`.toLowerCase();
  if (/midnight|obsidian|velvet|noir|gala/.test(txt)) return "dark";
  if (/rose|blush|bridal|bloom|pink|romance/.test(txt)) return "rose";
  if (/sage|olive|botanical|forest|emerald|cloud/.test(txt)) return "sage";
  if (/navy|founder|laurel|slate|arctic|executive/.test(txt)) return "navy";
  return "gold";
}

export function ShowcaseGalleryClient({
  templates,
  currentUser,
  initialCategory = "all",
  initialQuery = "",
  embedded = false,
}: {
  templates: TemplateDTO[];
  currentUser: UserDTO | null;
  initialCategory?: string;
  initialQuery?: string;
  embedded?: boolean;
}) {
  const [category, setCategory] = useState(initialCategory.toLowerCase());
  const [format, setFormat] = useState<FormatFilter>("all");
  const [style, setStyle] = useState<StyleFilter>("all");
  const [tone, setTone] = useState<ColorToneFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [search, setSearch] = useState(initialQuery);
  const [preview, setPreview] = useState<TemplateDTO | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [finish, setFinish] = useState<CardFinish>("foil");
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of templates) {
      const key = t.category.toLowerCase();
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [templates]);

  const categories = useMemo(
    () => ["all", ...Array.from(categoryCounts.keys()).sort()],
    [categoryCounts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = templates.filter((t) => {
      if (category !== "all" && t.category.toLowerCase() !== category) return false;
      if (format === "landscape" && !(t.width > t.height)) return false;
      if (format === "square" && t.width !== t.height) return false;
      if (format === "story" && !(t.height > t.width * 1.5)) return false;
      if (format === "portrait" && !(t.height > t.width && t.height <= t.width * 1.5)) return false;
      if (style !== "all" && inferStyle(t) !== style) return false;
      if (tone !== "all" && inferTone(t) !== tone) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });

    if (sortBy === "az") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "newest") {
      return [...list].sort((a, b) => b.id - a.id);
    }
    return list;
  }, [templates, category, format, style, tone, sortBy, search]);

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    (format !== "all" ? 1 : 0) +
    (style !== "all" ? 1 : 0) +
    (tone !== "all" ? 1 : 0) +
    (search.trim() ? 1 : 0);

  function resetFilters() {
    setCategory("all");
    setFormat("all");
    setStyle("all");
    setTone("all");
    setSearch("");
  }

  function openTemplateHref(id: number) {
    const target = `/editor?templateId=${id}`;
    return currentUser ? target : `/api/auth/demo?next=${encodeURIComponent(target)}`;
  }

  function downloadSample(tpl: TemplateDTO) {
    if (!tpl.thumbnail) return;
    const link = document.createElement("a");
    link.href = tpl.thumbnail;
    link.download = `${tpl.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-preview.svg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  return (
    <div className={cn("space-y-8", !embedded && "pb-8")}>
      {!embedded && (
        <PageHero
          sectionIndex="INVITATIONS & CARDS · 100% FREE"
          breadcrumb="Invitations"
          eyebrow="Greetings & Stationery Library"
          title="Free invitations,"
          highlight="customize & download."
          description="Browse wedding, birthday, baby shower, graduation, party, thank-you, and RSVP templates. Personalize every detail, preview in 3D, download print-ready PDFs or HD PNGs, or share online — 100% free with zero subscriptions."
        />
      )}

      {/* Top Search + Category Pill Strip (Greetings Island style) */}
      <div className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search wedding, birthday, baby shower, gold foil..."
              className="atelier-input py-2.5 pl-10 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFiltersMobile((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold text-[var(--text)] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>

            <label className="flex items-center gap-2 text-xs font-semibold text-[var(--muted)]">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold text-[var(--text)]"
              >
                <option value="popular">Most Popular</option>
                <option value="newest">Newest</option>
                <option value="az">Title A–Z</option>
              </select>
            </label>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold text-[var(--muted)] hover:text-[var(--text)]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-1.5">
          {categories.map((cat) => {
            const count = cat === "all" ? templates.length : categoryCounts.get(cat) || 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-xs font-semibold capitalize transition",
                  category === cat
                    ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text)]"
                )}
              >
                {cat === "all" ? `All Invitations (${count})` : `${cat} (${count})`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Catalog Layout: Sidebar Filters + Invitation Grid */}
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Left Filter Sidebar */}
        <aside
          className={cn(
            "space-y-5 rounded-3xl border border-[var(--border)] bg-[var(--surface-solid)] p-5 lg:block lg:self-start",
            showFiltersMobile ? "block" : "hidden"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">
              Filter Designs
            </span>
            <span className="text-[11px] font-semibold text-[var(--muted)]">
              {filtered.length} shown
            </span>
          </div>

          {/* Orientation / Format */}
          <div className="space-y-2 border-t border-[var(--border)] pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Orientation &amp; Size
            </p>
            <div className="flex flex-col gap-1">
              {(
                [
                  { id: "all", label: "All Formats" },
                  { id: "portrait", label: "Portrait (5×7 Invite)" },
                  { id: "landscape", label: "Landscape (7×4 Card)" },
                  { id: "square", label: "Square (1:1 Post/RSVP)" },
                  { id: "story", label: "Vertical Story (9:16)" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormat(f.id)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-left text-xs font-medium transition",
                    format === f.id
                      ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Style / Theme */}
          <div className="space-y-2 border-t border-[var(--border)] pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Theme &amp; Style
            </p>
            <div className="flex flex-col gap-1">
              {(
                [
                  { id: "all", label: "All Styles" },
                  { id: "floral", label: "Floral & Botanical" },
                  { id: "luxury", label: "Luxury & Gold Foil" },
                  { id: "modern", label: "Modern Minimal" },
                  { id: "playful", label: "Playful & Party" },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyle(s.id)}
                  className={cn(
                    "rounded-xl px-3 py-1.5 text-left text-xs font-medium transition",
                    style === s.id
                      ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Color Tone Swatches */}
          <div className="space-y-2.5 border-t border-[var(--border)] pt-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Color Palette
            </p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All", swatch: "linear-gradient(135deg,#d97706,#be185d,#4d7c5f)" },
                  { id: "gold", label: "Gold", swatch: "#d97706" },
                  { id: "rose", label: "Blush", swatch: "#db2777" },
                  { id: "sage", label: "Sage", swatch: "#4d7c5f" },
                  { id: "navy", label: "Navy", swatch: "#1e3a8a" },
                  { id: "dark", label: "Noir", swatch: "#1c1917" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setTone(c.id)}
                  title={c.label}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition",
                    tone === c.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-secondary)]"
                  )}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-black/10"
                    style={{ background: c.swatch }}
                  />
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Invitation Cards Grid */}
        <div>
          {filtered.length === 0 ? (
            <div className="glass-panel rounded-3xl p-14 text-center">
              <p className="text-sm font-medium text-[var(--muted)]">
                No invitations matched your current filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Show all {templates.length} invitations
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((tpl) => (
                <div key={tpl.id}>
                  <TiltCard maxTilt={4} className="glass-panel group overflow-hidden rounded-2xl">
                    <div
                      onClick={() => {
                        setPreview(tpl);
                        setFlipped(false);
                        setFinish("foil");
                      }}
                      className="relative flex aspect-[5/6] cursor-pointer items-center justify-center overflow-hidden bg-[var(--bg-alt)] p-5"
                    >
                      {tpl.thumbnail && (
                        <img
                          src={tpl.thumbnail}
                          alt={tpl.name}
                          className="max-h-full max-w-full rounded-lg object-contain shadow-md transition-transform duration-300 group-hover:scale-[1.03]"
                          loading="lazy"
                        />
                      )}
                      <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                        Free
                      </span>
                      <span className="absolute right-3 top-3 rounded-full bg-stone-950/75 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        {tpl.category}
                      </span>
                    </div>

                    <div className="space-y-3 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <strong className="block truncate text-sm font-semibold text-[var(--text)]">
                            {tpl.name}
                          </strong>
                          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--muted)]">
                            {tpl.description}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
                          {tpl.width}×{tpl.height}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPreview(tpl);
                            setFlipped(false);
                            setFinish("foil");
                          }}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </button>
                        <a
                          href={openTemplateHref(tpl.id)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-strong)]"
                        >
                          Customize
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </TiltCard>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Greetings Island-Style Quick Preview & Customize Modal */}
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        eyebrow={preview?.category || "INVITATION"}
        title={preview?.name || ""}
        className="max-w-3xl"
      >
        {preview && (
          <div className="grid gap-6 md:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-3">
              <Card3DStage
                flipped={flipped}
                finish={finish}
                pose="stand"
                className="h-[360px] w-full rounded-2xl bg-[var(--bg-alt)]/80"
                aspectStyle={{
                  width: preview.width >= preview.height ? "min(75vw, 340px)" : "215px",
                  aspectRatio: `${preview.width} / ${preview.height}`,
                }}
                front={
                  preview.thumbnail ? (
                    <img
                      src={preview.thumbnail}
                      alt={preview.name}
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-white">
                      {preview.name}
                    </div>
                  )
                }
                back={
                  <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#faf6f0] p-6 text-center text-[#1c1917]">
                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#b45309]">
                      {preview.category}
                    </p>
                    <h4 className="font-editorial text-2xl font-semibold">{preview.name}</h4>
                    <p className="text-xs leading-relaxed text-stone-600">{preview.description}</p>
                    <span className="rounded-full bg-stone-200/70 px-2.5 py-0.5 text-[10px] font-bold text-stone-700">
                      {preview.width} × {preview.height} px
                    </span>
                  </div>
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  {flipped ? "Show Front" : "Flip Back"}
                </button>
                <div className="flex gap-1">
                  {(["matte", "foil", "pearl", "linen"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFinish(f)}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize",
                        finish === f
                          ? "bg-[var(--accent)] text-white"
                          : "bg-[var(--surface-muted)] text-[var(--muted)]"
                      )}
                    >
                      {f === "matte" ? "cotton" : f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-3 w-3" />
                  100% Free · No Watermarks
                </span>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {preview.description}
                </p>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                  <li>• Edit all text, fonts, colors &amp; photos</li>
                  <li>• AI Magic Invitation Copy writer built-in</li>
                  <li>• Export 2× HD PNG, JPEG, SVG or Print PDF</li>
                  <li>• Share an interactive 3D guest invite link</li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <a
                  href={openTemplateHref(preview.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-strong)]"
                >
                  Customize This Invitation
                  <ArrowRight className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => downloadSample(preview)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-4 py-2.5 text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
                >
                  <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Download Preview Card
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
