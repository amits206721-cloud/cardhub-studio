"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, FlipHorizontal2, Loader2, Sparkles } from "lucide-react";
import { Card3DStage, type CardFinish } from "@/components/ui/Card3DStage";
import { TiltCard } from "@/components/ui/TiltCard";
import { useToast } from "@/components/ui/ToastProvider";
import { CURATED_BRAND_PALETTES, FONT_OPTIONS } from "@/lib/config";
import type { BrandKit } from "@/types";
import { cn, getContrastGrade, getContrastRatio } from "@/lib/utils";

export function BrandKitClient({ initialKit }: { initialKit: BrandKit }) {
  const router = useRouter();
  const { toast } = useToast();
  const [kit, setKit] = useState<BrandKit>(initialKit);
  const [saving, setSaving] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [finish, setFinish] = useState<CardFinish>("foil");

  const contrast = useMemo(
    () => getContrastGrade(getContrastRatio(kit.ink_color, kit.background_color)),
    [kit.ink_color, kit.background_color]
  );

  function updateField<K extends keyof BrandKit>(key: K, value: BrandKit[K]) {
    setKit((prev) => ({ ...prev, [key]: value }));
  }

  function applyPalette(p: (typeof CURATED_BRAND_PALETTES)[number]) {
    setKit((prev) => ({
      ...prev,
      primary_color: p.primary,
      secondary_color: p.secondary,
      accent_color: p.accent,
      background_color: p.bg,
      ink_color: p.ink,
      heading_font: p.heading,
      body_font: p.body,
    }));
    toast(`Loaded "${p.name}" palette`, "info");
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand_kit: kit }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.message || "Could not save Brand Kit", "error");
        return;
      }
      toast("Brand Kit saved to workspace!");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
            Brand Identity System
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
            Workspace Brand Kit
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[var(--text-secondary)]">
            Define your palette and typography once, inspect live 3D mockups, and apply everything in one click inside the Studio Editor.
          </p>
        </div>
        <Link
          href="/editor"
          className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] shadow-xs hover:bg-[var(--surface-hover)]"
        >
          <Sparkles className="h-4 w-4 text-[var(--accent)]" />
          Test in Studio
        </Link>
      </section>

      {/* Curated Palettes */}
      <section className="space-y-3">
        <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
          1-Click Curated Palettes
        </p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {CURATED_BRAND_PALETTES.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => applyPalette(p)}
              className="glass-panel flex flex-col items-start gap-2 rounded-2xl p-3 text-left transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
            >
              <div className="flex items-center gap-1">
                <span className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: p.primary }} />
                <span className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: p.secondary }} />
                <span className="h-5 w-5 rounded-full border border-black/10" style={{ backgroundColor: p.bg }} />
              </div>
              <span className="truncate text-xs font-semibold text-[var(--text)]">{p.name}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        {/* Form */}
        <form onSubmit={handleSave} className="glass-panel space-y-5 rounded-3xl p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              Brand Name
              <input
                type="text"
                value={kit.brand_name}
                onChange={(e) => updateField("brand_name", e.target.value)}
                className="atelier-input"
              />
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              Tagline
              <input
                type="text"
                value={kit.tagline}
                onChange={(e) => updateField("tagline", e.target.value)}
                className="atelier-input"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3">
            {(
              [
                { key: "primary_color", label: "Primary" },
                { key: "secondary_color", label: "Secondary" },
                { key: "accent_color", label: "Accent" },
                { key: "background_color", label: "Paper BG" },
                { key: "ink_color", label: "Ink Text" },
              ] as const
            ).map((item) => (
              <label key={item.key} className="space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                {item.label}
                <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-1.5">
                  <input
                    type="color"
                    value={kit[item.key]}
                    onChange={(e) => updateField(item.key, e.target.value.toUpperCase())}
                    className="h-8 w-8 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent"
                  />
                  <input
                    type="text"
                    value={kit[item.key]}
                    onChange={(e) => updateField(item.key, e.target.value)}
                    className="w-full bg-transparent font-mono text-xs uppercase outline-none"
                  />
                </div>
              </label>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              Heading Font
              <select
                value={kit.heading_font}
                onChange={(e) => updateField("heading_font", e.target.value)}
                className="atelier-input"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              Body Font
              <select
                value={kit.body_font}
                onChange={(e) => updateField("body_font", e.target.value)}
                className="atelier-input"
              >
                {FONT_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-bold",
                contrast.tone === "emerald"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : contrast.tone === "amber"
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
              )}
            >
              Ink Contrast: {contrast.label}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Save Brand Kit
            </button>
          </div>
        </form>

        {/* Live 3D Mockup Stage */}
        <div className="glass-panel flex flex-col gap-4 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent)]">
              Live 3D Brand Preview
            </span>
            <span className="rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
              {kit.heading_font} + {kit.body_font}
            </span>
          </div>

          <Card3DStage
            flipped={flipped}
            finish={finish}
            pose="stand"
            className="h-[290px] w-full rounded-2xl bg-[var(--bg-alt)]/60"
            cardClassName="w-[310px] sm:w-[340px] h-[215px]"
            front={
              <div
                className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-6 text-center"
                style={{
                  backgroundColor: kit.background_color,
                  color: kit.ink_color,
                  fontFamily: `'${kit.body_font}', sans-serif`,
                }}
              >
                <span
                  className="text-[10px] font-bold tracking-[0.2em] uppercase"
                  style={{ color: kit.primary_color }}
                >
                  {kit.tagline || "Bespoke Atelier"}
                </span>
                <h3
                  className="text-3xl font-semibold leading-tight"
                  style={{ fontFamily: `'${kit.heading_font}', serif` }}
                >
                  {kit.brand_name || "Your Brand"}
                </h3>
                <p className="max-w-[230px] text-xs opacity-75">
                  You&apos;re warmly invited to an unforgettable celebration together.
                </p>
                <div className="mt-1 flex gap-1.5">
                  <span className="h-3 w-8 rounded-full" style={{ backgroundColor: kit.primary_color }} />
                  <span className="h-3 w-8 rounded-full" style={{ backgroundColor: kit.secondary_color }} />
                  <span className="h-3 w-8 rounded-full" style={{ backgroundColor: kit.accent_color }} />
                </div>
              </div>
            }
            back={
              <div
                className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center"
                style={{
                  backgroundColor: kit.primary_color,
                  color: "#FFFFFF",
                  fontFamily: `'${kit.body_font}', sans-serif`,
                }}
              >
                <span className="rounded-full bg-white/20 px-3 py-0.5 text-[10px] font-bold tracking-[0.18em] uppercase">
                  Identity Back
                </span>
                <h4
                  className="text-2xl font-semibold"
                  style={{ fontFamily: `'${kit.heading_font}', serif` }}
                >
                  {kit.brand_name}
                </h4>
                <p className="text-xs opacity-85">{kit.tagline}</p>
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
              {flipped ? "Front" : "Flip Back"}
            </button>
            <div className="flex gap-1">
              {(["matte", "foil", "pearl", "linen"] as CardFinish[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFinish(f)}
                  className={cn(
                    "rounded-lg px-2 py-1 text-[11px] font-semibold capitalize",
                    finish === f
                      ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                      : "bg-[var(--surface-muted)] text-[var(--muted)]"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <TiltCard
              maxTilt={6}
              className="flex flex-col justify-between rounded-2xl p-4 text-white shadow-sm"
              style={{ backgroundColor: kit.primary_color }}
            >
              <span className="text-[9px] font-bold tracking-[0.16em] uppercase opacity-80">VIP PASS</span>
              <strong
                className="mt-3 truncate text-lg font-semibold"
                style={{ fontFamily: `'${kit.heading_font}', serif` }}
              >
                {kit.brand_name}
              </strong>
            </TiltCard>
            <TiltCard
              maxTilt={6}
              className="flex flex-col justify-between rounded-2xl p-4 shadow-sm"
              style={{
                backgroundColor: kit.background_color,
                color: kit.ink_color,
                border: `2px solid ${kit.secondary_color}`,
              }}
            >
              <span
                className="text-[9px] font-bold tracking-[0.16em] uppercase"
                style={{ color: kit.accent_color }}
              >
                RSVP CARD
              </span>
              <strong className="mt-3 line-clamp-2 text-xs font-semibold leading-snug">
                {kit.tagline}
              </strong>
            </TiltCard>
          </div>
        </div>
      </div>
    </div>
  );
}
