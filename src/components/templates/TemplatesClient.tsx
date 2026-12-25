"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, FlipHorizontal2, Plus, Search, Trash2 } from "lucide-react";
import { TiltCard } from "@/components/ui/TiltCard";
import { Modal } from "@/components/ui/Modal";
import { Card3DStage, type CardFinish } from "@/components/ui/Card3DStage";
import { useToast } from "@/components/ui/ToastProvider";
import type { TemplateDTO } from "@/types";
import { cn } from "@/lib/utils";

export function TemplatesClient({
  initialTemplates,
  categories,
}: {
  initialTemplates: TemplateDTO[];
  categories: string[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [templates, setTemplates] = useState<TemplateDTO[]>(initialTemplates);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [format, setFormat] = useState<"all" | "portrait" | "landscape" | "square" | "story">("all");
  const [scope, setScope] = useState<"all" | "system" | "workspace">("all");
  const [preview, setPreview] = useState<TemplateDTO | null>(null);
  const [previewFlipped, setPreviewFlipped] = useState(false);
  const [previewFinish, setPreviewFinish] = useState<CardFinish>("matte");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      if (scope === "system" && t.workspace_id !== null) return false;
      if (scope === "workspace" && t.workspace_id === null) return false;
      if (category !== "all" && t.category.toLowerCase() !== category.toLowerCase()) return false;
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
  }, [templates, search, category, format, scope]);

  async function handleDelete(tpl: TemplateDTO) {
    const res = await fetch(`/api/templates/${tpl.id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      toast(data.message || "Could not delete template", "error");
      return;
    }
    setTemplates((prev) => prev.filter((item) => item.id !== tpl.id));
    toast(`Deleted custom template "${tpl.name}"`, "info");
    router.refresh();
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
            Template Marketplace
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
            Curated &amp; Workspace Templates
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
            Inspect any design in 3D before launching, or customize every font, layer, and color in Studio.
          </p>
        </div>
        <Link
          href="/editor"
          className="inline-flex items-center gap-1.5 rounded-2xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[var(--accent-strong)]"
        >
          <Plus className="h-4 w-4" />
          Create Custom Template
        </Link>
      </section>

      <div className="space-y-2.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {["all", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat.toLowerCase())}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition",
                  category === cat.toLowerCase()
                    ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                    : "border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                )}
              >
                {cat === "all" ? "All templates" : cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-52 sm:flex-none">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates..."
                className="atelier-input py-1.5 pl-8 text-xs"
              />
            </div>
            <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-0.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "system", label: "Curated" },
                  { id: "workspace", label: "Custom" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScope(opt.id)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-semibold transition",
                    scope === opt.id ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--muted)]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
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

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl px-6 py-14 text-center">
          <p className="font-editorial text-xl font-semibold text-[var(--text)]">
            No templates match your filters
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Switch to All templates or clear your search query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((tpl) => (
            <div key={tpl.id}>
              <TiltCard maxTilt={5} className="glass-panel group overflow-hidden rounded-2xl">
                <div className="relative flex aspect-[5/6] items-center justify-center overflow-hidden bg-[var(--bg-alt)] p-3.5">
                  {tpl.thumbnail && (
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.name}
                      className="max-h-full max-w-full rounded-lg object-contain shadow-sm transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                    <span className="rounded-full bg-stone-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {tpl.category}
                    </span>
                    <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-stone-800">
                      {tpl.workspace_id ? "Custom" : "Curated"}
                    </span>
                  </div>
                </div>
                <div className="space-y-2.5 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <strong className="truncate text-sm font-semibold text-[var(--text)]">
                      {tpl.name}
                    </strong>
                    <span className="shrink-0 rounded-full bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
                      {tpl.width}×{tpl.height}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-[var(--muted)]">
                    {tpl.description || "Fully editable vector & typography card layout."}
                  </p>
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPreview(tpl);
                        setPreviewFlipped(false);
                        setPreviewFinish("matte");
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      3D
                    </button>
                    {tpl.workspace_id && (
                      <button
                        type="button"
                        onClick={() => handleDelete(tpl)}
                        title="Delete custom template"
                        className="inline-flex items-center justify-center rounded-xl bg-[var(--danger-soft)] p-1.5 text-[var(--danger)] hover:opacity-85"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <Link
                      href={`/editor?templateId=${tpl.id}`}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--text)] px-3 py-1.5 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
                    >
                      Use Template
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      )}

      {/* Interactive 3D Preview Modal */}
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
              flipped={previewFlipped}
              finish={previewFinish}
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
                onClick={() => setPreviewFlipped((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                {previewFlipped ? "Show Front" : "Flip Back"}
              </button>
              <div className="flex items-center gap-1.5">
                {(["matte", "foil", "pearl", "linen"] as CardFinish[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setPreviewFinish(f)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition",
                      previewFinish === f
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "bg-[var(--surface-muted)] text-[var(--muted)]"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <Link
              href={`/editor?templateId=${preview.id}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-strong)]"
            >
              Open in Studio Editor
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </Modal>
    </div>
  );
}
