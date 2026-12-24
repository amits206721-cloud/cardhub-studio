"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { BrandMark } from "@/components/ui/BrandMark";
import { TiltCard } from "@/components/ui/TiltCard";
import type { UserDTO } from "@/types";

export function AboutClient({ currentUser }: { currentUser: UserDTO | null }) {
  return (
    <div className="space-y-20">
      <PageHero
        sectionIndex="05 / THE ATELIER"
        breadcrumb="Atelier"
        eyebrow="Design Philosophy"
        title="Crafted like print."
        highlight="Engineered for the web."
        description="CardHub Studio treats digital invitations and launch passes like tactile printed architecture—balanced margins, expressive serifs, honest paper tones, and effortless motion."
        actions={
          <a
            href={currentUser ? "/dashboard" : "/api/auth/demo"}
            className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:bg-[var(--accent-strong)]"
          >
            {currentUser ? <Sparkles className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            {currentUser ? "Open Dashboard" : "Try Live Demo"}
          </a>
        }
      />

      {/* Manifesto Grid */}
      <section className="grid gap-6 lg:grid-cols-3">
        {[
          {
            num: "I",
            title: "Tactile Calm",
            body: "No cramped toolbars or visual noise. Elevated Atelier pairs warm archival parchment surfaces with crisp hairline glass panels and generous whitespace.",
          },
          {
            num: "II",
            title: "Cohesive Identity",
            body: "From our browser tab mark to your exported 2× print PDF, every surface shares one disciplined token language—burnished amber, velvet rose, and verbena sage.",
          },
          {
            num: "III",
            title: "Physicality in 3D",
            body: "Cards are meant to be turned in the light. Every template and share link ships with real-time tilt, flip, and paper-finish specular glare right in the browser.",
          },
        ].map((p) => (
          <TiltCard key={p.num} maxTilt={5} className="glass-panel rounded-3xl p-7">
            <span className="font-editorial text-4xl font-semibold text-[var(--accent)]/80">{p.num}</span>
            <h2 className="font-editorial mt-4 text-2xl font-semibold text-[var(--text)]">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{p.body}</p>
          </TiltCard>
        ))}
      </section>

      {/* Design System Spec Sheet */}
      <section id="specs" className="scroll-mt-24 space-y-6">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
            System Tokens
          </p>
          <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)]">
            Brand mark, palette &amp; typography
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass-panel flex flex-col justify-between gap-6 rounded-3xl p-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Identity Lockup</span>
              <span className="font-mono text-[11px] text-[var(--subtle)]">SVG + ICO + PNG</span>
            </div>
            <div className="flex items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] py-10">
              <BrandMark badge="ATELIER 3D" className="scale-125" />
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[
                { name: "Amber", hex: "#B45309" },
                { name: "Rose", hex: "#9F1239" },
                { name: "Sage", hex: "#0F766E" },
                { name: "Paper", hex: "#FAF7F2" },
                { name: "Ink", hex: "#1C1917" },
              ].map((sw) => (
                <div key={sw.name} className="space-y-1 text-center">
                  <div className="h-10 rounded-xl border border-black/10" style={{ backgroundColor: sw.hex }} />
                  <p className="text-[10px] font-bold text-[var(--text)]">{sw.name}</p>
                  <p className="font-mono text-[9px] text-[var(--muted)]">{sw.hex}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel flex flex-col justify-between gap-5 rounded-3xl p-7">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">Typography Stack</span>
            <div className="space-y-4">
              <div className="border-b border-[var(--border)] pb-3">
                <p className="font-mono text-[11px] text-[var(--accent)]">Display · Fraunces</p>
                <p className="font-editorial text-3xl font-semibold text-[var(--text)]">
                  Timeless invitations &amp; spatial craft.
                </p>
              </div>
              <div className="border-b border-[var(--border)] pb-3">
                <p className="font-mono text-[11px] text-[var(--accent)]">Editorial Serif · Playfair Display</p>
                <p className="text-2xl italic text-[var(--text)]" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                  Together with their families
                </p>
              </div>
              <div>
                <p className="font-mono text-[11px] text-[var(--accent)]">Interface · Plus Jakarta Sans</p>
                <p className="text-sm text-[var(--text-secondary)]">
                  Crisp, balanced hierarchy across controls, forms, specs, and collaborative workspaces.
                </p>
              </div>
            </div>
            <Link href="/studio" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
              Explore the interactive Studio Engine <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
