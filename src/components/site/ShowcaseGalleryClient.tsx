"use client";

import React, { useMemo, useState } from "react";
import { ArrowRight, Eye, FlipHorizontal2, Search } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { TiltCard } from "@/components/ui/TiltCard";
import { Modal } from "@/components/ui/Modal";
import { Card3DStage, type CardFinish } from "@/components/ui/Card3DStage";
import type { TemplateDTO, UserDTO } from "@/types";
import { cn } from "@/lib/utils";

export function ShowcaseGalleryClient({
  templates,
  currentUser,
}: {
  templates: TemplateDTO[];
  currentUser: UserDTO | null;
}) {
  const [category, setCategory] = useState("all");
  const [format, setFormat] = useState<"all" | "portrait" | "landscape" | "square" | "story">("all");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<TemplateDTO | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [finish, setFinish] = useState<CardFinish>("foil");

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(templates.map((t) => t.category.toLowerCase()))).sort()],
    [templates]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (category !== "all" && t.category.toLowerCase() !== category) return false;
      if (format === "landscape" && !(t.width > t.height)) return false;
      if (format === "square" && t.width !== t.height) return false;
      if (format === "story" && !(t.height > t.width * 1.5)) return false;
      if (format === "portrait" && !(t.height > t.width && t.height <= t.width * 1.5)) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [templates, category, format, search]);

  function openTemplateHref(id: number) {
    const target = `/editor?templateId=${id}`;
    return currentUser ? target : `/api/auth/demo?next=${encodeURIComponent(target)}`;
  }

  return (
    <div className="space-y-12">
      <PageHero
        sectionIndex="03 / TEMPLATE GALLERY"
        breadcrumb="Templates"
        eyebrow="Curated Library"
        title="Heirloom layouts,"
        highlight="ready to personalize."
        description="Inspect any template in full 3D with cotton, gold foil, pearl, or linen finishes. Click Customize to launch directly inside CardHub Studio."
      />

      {/* Filter Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {categories.map((cat) => (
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
                {cat === "all" ? `All (${templates.length})` : cat}
              </button>
            ))}
          </div>

          <div className="relative md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates..."
              className="atelier-input py-2 pl-9 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All Formats" },
              { id: "portrait", label: "5:7 Invitation" },
              { id: "landscape", label: "7:4 Business & VIP" },
              { id: "square", label: "1:1 Square Card" },
              { id: "story", label: "9:16 Story" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFormat(f.id)}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-semibold transition",
                format === f.id
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border)] bg-[var(--surface-solid)] text-[var(--muted)] hover:text-[var(--text)]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid (lightweight GPU transitions — zero layout thrash) */}
      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-14 text-center text-sm text-[var(--muted)]">
          No templates matched &ldquo;{search}&rdquo;. Try another keyword or category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tpl) => (
            <div key={tpl.id}>
              <TiltCard maxTilt={5} className="glass-panel group overflow-hidden rounded-2xl">
                <div className="relative flex aspect-[5/6] items-center justify-center overflow-hidden bg-[var(--bg-alt)] p-4">
                  {tpl.thumbnail && (
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.name}
                      className="max-h-full max-w-full rounded-lg object-contain shadow-sm transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-stone-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {tpl.category}
                  </span>
                  <span className="absolute right-2.5 top-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-stone-800">
                    {tpl.width}×{tpl.height}
                  </span>
                </div>

                <div className="space-y-3 p-4">
                  <div>
                    <strong className="block truncate text-sm font-semibold text-[var(--text)]">
                      {tpl.name}
                    </strong>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[var(--muted)]">
                      {tpl.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPreview(tpl);
                        setFlipped(false);
                        setFinish("foil");
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-hover)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      3D
                    </button>
                    <a
                      href={openTemplateHref(tpl.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--text)] px-3 py-1.5 text-xs font-semibold text-[var(--bg)] hover:opacity-90"
                    >
                      Customize
                      <ArrowRight className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      )}

      {/* 3D Preview Modal */}
      <Modal
        open={Boolean(preview)}
        onClose={() => setPreview(null)}
        eyebrow={preview?.category || "TEMPLATE"}
        title={preview?.name || ""}
        className="max-w-xl"
      >
        {preview && (
          <div className="space-y-4">
            <Card3DStage
              flipped={flipped}
              finish={finish}
              pose="stand"
              className="h-[360px] w-full rounded-2xl bg-[var(--bg-alt)]/70"
              aspectStyle={{
                width: preview.width >= preview.height ? "min(80vw, 380px)" : "220px",
                aspectRatio: `${preview.width} / ${preview.height}`,
              }}
              front={
                preview.thumbnail ? (
                  <img src={preview.thumbnail} alt={preview.name} className="h-full w-full object-cover" draggable={false} />
                ) : (
                  <div className="flex h-full items-center justify-center bg-white">{preview.name}</div>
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
                onClick={() => setFlipped((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                {flipped ? "Show Front" : "Flip Back"}
              </button>
              <div className="flex gap-1">
                {(["matte", "foil", "pearl", "linen"] as CardFinish[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFinish(f)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize",
                      finish === f ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "bg-[var(--surface-muted)] text-[var(--muted)]"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <a
              href={openTemplateHref(preview.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-strong)]"
            >
              Open in Studio Editor
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        )}
      </Modal>
    </div>
  );
}
