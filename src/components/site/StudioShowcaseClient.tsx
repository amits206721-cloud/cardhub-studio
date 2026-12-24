"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  Download,
  FlipHorizontal2,
  Layers,
  Palette,
  Play,
  SlidersHorizontal,
  Sparkles,
  Type,
} from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Card3DStage, type CardFinish, type CardPose } from "@/components/ui/Card3DStage";
import { TiltCard } from "@/components/ui/TiltCard";
import { CURATED_BRAND_PALETTES } from "@/lib/config";
import type { TemplateDTO, UserDTO } from "@/types";
import { cn } from "@/lib/utils";

const FINISH_LIST: Array<{ id: CardFinish; label: string; note: string }> = [
  { id: "matte", label: "Cotton Matte", note: "350 gsm archival soft finish" },
  { id: "foil", label: "Gold Foil", note: "Warm specular sheen under orbit" },
  { id: "pearl", label: "Pearl Shimmer", note: "Iridescent angled reflection" },
  { id: "linen", label: "Linen Press", note: "Subtle woven cotton grain" },
];

export function StudioShowcaseClient({
  templates,
  currentUser,
}: {
  templates: TemplateDTO[];
  currentUser: UserDTO | null;
}) {
  const [moodIndex, setMoodIndex] = useState(0);
  const [finish, setFinish] = useState<CardFinish>("foil");
  const [pose, setPose] = useState<CardPose>("stand");
  const [flipped, setFlipped] = useState(false);

  const activeMood = CURATED_BRAND_PALETTES[moodIndex] ?? CURATED_BRAND_PALETTES[0];
  const sampleTpl = templates[0];

  return (
    <div className="space-y-20">
      <PageHero
        sectionIndex="01 / STUDIO ARCHITECTURE"
        breadcrumb="Studio"
        eyebrow="Engine & Craft"
        title="Inside the 2D/3D"
        highlight="Studio Engine."
        description="Explore the modular workspace behind CardHub—vector layers, Brand Kits with WCAG contrast checks, physical paper-finish shaders, and crisp print-ready export masters."
        actions={
          <>
            <a
              href={currentUser ? "/editor" : "/api/auth/demo"}
              className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-[var(--accent-strong)]"
            >
              {currentUser ? <Sparkles className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
              {currentUser ? "Open Studio Editor" : "Launch Live Demo"}
            </a>
            <Link
              href="/showcase"
              className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-5 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              Browse Templates
            </Link>
          </>
        }
      />

      {/* Live Finish & 3D Pose Inspector */}
      <section className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
              Spatial 3D Inspection
            </p>
            <h2 className="font-editorial mt-2 text-3xl font-semibold text-[var(--text)]">
              Inspect stock, glare &amp; balance before exporting.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Toggle between four physical paper finishes and orbit angles directly in the browser. Zero WebGL lag, zero plugin installs.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {FINISH_LIST.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFinish(f.id)}
                className={cn(
                  "glass-panel rounded-2xl p-3.5 text-left transition",
                  finish === f.id
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-soft)]"
                    : "hover:border-[var(--border-strong)]"
                )}
              >
                <strong className="block text-sm font-semibold text-[var(--text)]">{f.label}</strong>
                <span className="mt-0.5 block text-xs text-[var(--muted)]">{f.note}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(["stand", "table", "float", "front"] as CardPose[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPose(p)}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-xs font-semibold capitalize transition",
                  pose === p
                    ? "bg-[var(--text)] text-[var(--bg)]"
                    : "border border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                )}
              >
                {p === "table" ? "Tabletop" : p === "float" ? "Auto-Float" : p}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFlipped((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              {flipped ? "Show Front" : "Flip Back"}
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 sm:p-8">
          <Card3DStage
            flipped={flipped}
            finish={finish}
            pose={pose}
            className="h-[420px] w-full"
            cardClassName="w-[265px] sm:w-[290px] aspect-[5/7]"
            front={
              sampleTpl?.thumbnail ? (
                <img src={sampleTpl.thumbnail} alt={sampleTpl.name} className="h-full w-full object-cover" draggable={false} />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#faf6f0] p-6 text-center font-editorial text-2xl">
                  CardHub Studio
                </div>
              )
            }
            back={
              <div className="flex h-full flex-col items-center justify-between bg-[#faf6f0] p-7 text-center text-[#1c1917]">
                <span className="rounded-full border border-[#b45309]/30 px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#b45309]">
                  Spec Back
                </span>
                <div className="space-y-2">
                  <p className="font-editorial text-2xl font-semibold">{sampleTpl?.name || "Atelier Card"}</p>
                  <p className="text-xs text-stone-600">Finish: {finish} · Pose: {pose}</p>
                </div>
                <span className="font-editorial text-sm font-semibold text-[#b45309]">500 × 700 px</span>
              </div>
            }
          />
        </div>
      </section>

      {/* Interactive Palette Lab */}
      <section id="palette-lab" className="scroll-mt-24">
        <div className="glass-panel grid items-center gap-8 rounded-3xl p-6 sm:p-10 lg:grid-cols-2">
          <div className="space-y-5">
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
              Interactive Palette Lab
            </p>
            <h2 className="font-editorial text-3xl font-semibold text-[var(--text)]">
              One Brand Kit. Every card re-skinned.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Save colors and display/body font pairs once per workspace. Switch between curated palettes below to watch typography, accent borders, and paper stock update smoothly.
            </p>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {CURATED_BRAND_PALETTES.map((p, idx) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => setMoodIndex(idx)}
                  className={cn(
                    "flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition",
                    idx === moodIndex
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] ring-1 ring-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--surface-solid)] hover:border-[var(--border-strong)]"
                  )}
                >
                  <div className="flex gap-1">
                    <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: p.primary }} />
                    <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: p.secondary }} />
                    <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: p.bg }} />
                  </div>
                  <span className="truncate text-xs font-semibold text-[var(--text)]">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <motion.div
              layout
              transition={{ duration: 0.4 }}
              style={{
                backgroundColor: activeMood.bg,
                color: activeMood.ink,
                borderColor: activeMood.primary,
                fontFamily: `'${activeMood.body}', sans-serif`,
              }}
              className="flex w-full max-w-[360px] flex-col items-center justify-between gap-6 rounded-3xl border-2 p-8 text-center shadow-[0_24px_55px_-18px_rgba(32,20,10,0.22)] transition-colors duration-500"
            >
              <span
                className="text-[10px] font-bold tracking-[0.22em] uppercase transition-colors duration-500"
                style={{ color: activeMood.primary }}
              >
                {activeMood.name} Edition
              </span>
              <div className="space-y-2.5">
                <h3
                  className="text-4xl font-semibold leading-tight transition-colors duration-500"
                  style={{ fontFamily: `'${activeMood.heading}', serif` }}
                >
                  Autumn Soirée
                </h3>
                <div
                  className="mx-auto h-0.5 w-16 rounded-full transition-colors duration-500"
                  style={{ backgroundColor: activeMood.accent }}
                />
                <p className="text-xs leading-relaxed opacity-80">
                  {activeMood.heading} + {activeMood.body}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-1.5">
                {[activeMood.primary, activeMood.secondary, activeMood.accent].map((hex) => (
                  <span
                    key={hex}
                    className="rounded-full px-2.5 py-1 text-[10px] font-bold text-white shadow-xs transition-colors duration-500"
                    style={{ backgroundColor: hex }}
                  >
                    {hex}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Capability Architecture Grid */}
      <section className="space-y-6">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
              Studio Modules
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)]">
              Six focused creative subsystems
            </h2>
          </div>
          <Link href="/pricing" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline">
            Compare plans <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Type, title: "Editorial Typography", desc: "Paired display serifs & crisp sans-serifs with live tracking, line height, and alignment controls." },
            { icon: Layers, title: "Drag-and-Drop Layers", desc: "Powered by dnd-kit with visibility toggles, movement locks, grouping, and instant z-index ordering." },
            { icon: SlidersHorizontal, title: "Non-Destructive Photo Studio", desc: "Brightness, contrast, saturation, blur, grayscale, sepia, and horizontal/vertical flips." },
            { icon: Palette, title: "Brand Kit Sync & WCAG", desc: "Live ink contrast grading (AA / AAA) and 1-click theme re-skinning across existing layouts." },
            { icon: Box, title: "Center Snap & 3D Preview", desc: "Precision alignment toolbar with live center snap guides and instant 3D orbit overlay." },
            { icon: Download, title: "Multi-Format Exports", desc: "Export crisp 2× Retina PNG, high-quality JPEG, editable SVG vector, and print-ready PDF." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <TiltCard key={item.title} maxTilt={5} className="glass-panel rounded-3xl p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-editorial mt-4 text-xl font-semibold text-[var(--text)]">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
              </TiltCard>
            );
          })}
        </div>
      </section>
    </div>
  );
}
