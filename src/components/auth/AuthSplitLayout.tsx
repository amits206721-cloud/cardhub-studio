"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FlipHorizontal2, Home, Layers, Palette, Share2, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/utils";

const AUTH_SHOWCASE_CARDS = [
  {
    id: "bloom",
    eyebrow: "WEDDING",
    title: "Eternal Bloom",
    subtitle: "June 14 · Garden Ceremony",
    bg: "#fbf5f0",
    ink: "#493846",
    accent: "#bd829a",
    note: "Crafted with botanical framing and gold-foil 3D inspection.",
  },
  {
    id: "midnight",
    eyebrow: "EVENING GALA",
    title: "Midnight Social",
    subtitle: "Nov 07 · Atelier Noir",
    bg: "#222139",
    ink: "#fff8ee",
    accent: "#d4a9cf",
    note: "Moody velvet ink paired with crisp engraved serif typography.",
  },
  {
    id: "amber",
    eyebrow: "VIP SUMMIT",
    title: "Amber Atelier",
    subtitle: "Oct 18 · Villa Solana",
    bg: "#faf4ec",
    ink: "#261c15",
    accent: "#b45309",
    note: "Warm archival cotton tones ready for 2× Retina PDF print.",
  },
];

export function AuthSplitLayout({
  eyebrow,
  heroTitle,
  heroBody,
  children,
}: {
  eyebrow: string;
  heroTitle: string;
  heroBody: string;
  children: React.ReactNode;
}) {
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const activeCard = AUTH_SHOWCASE_CARDS[cardIdx] ?? AUTH_SHOWCASE_CARDS[0];

  return (
    <div className="grid min-h-dvh lg:grid-cols-[0.98fr_1.02fr]">
      {/* Interactive Architectural Showcase Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#231710] via-[#6e2d10] to-[#7c1232] p-10 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-300/18 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-6 h-72 w-72 rounded-full bg-rose-300/14 blur-3xl" />

        <div className="relative flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="grid h-8 w-8 grid-cols-2 grid-rows-2 gap-[2.5px] rounded-xl bg-white/15 p-[6px] ring-1 ring-white/25">
              <span className="rounded-[2px] bg-[#fffaf0]" />
              <span className="rounded-[2px] bg-[#fde68a]" />
              <span className="rounded-[2px] bg-[#fecdd3]" />
              <span className="rounded-[2px] bg-[#fffaf0]" />
            </span>
            <span className="font-editorial text-lg font-semibold tracking-tight text-white">
              cardhub
            </span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase text-amber-100">
              v1.0
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-1.5 text-xs font-semibold text-white/95 transition hover:bg-white/20"
          >
            <Home className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>

        <div className="relative my-auto space-y-7 py-8">
          <div className="space-y-4">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-[11px] font-bold tracking-[0.14em] uppercase text-amber-100">
              <Sparkles className="h-3 w-3" />
              {eyebrow}
            </p>
            <h1 className="font-editorial text-4xl font-semibold leading-[1.08] tracking-tight text-white xl:text-5xl">
              {heroTitle}
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-amber-50/85 sm:text-base">
              {heroBody}
            </p>
          </div>

          {/* Interactive Flip & Deck Card Preview */}
          <div className="max-w-md space-y-3 rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setFlipped((v) => !v)}
                title="Click to flip preview card"
                className="stage-3d h-32 w-[92px] shrink-0 cursor-pointer text-left"
              >
                <div
                  style={{
                    transform: flipped ? "rotateY(180deg)" : "rotateY(-8deg) rotateX(4deg)",
                    transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
                  }}
                  className="preserve-3d relative h-full w-full"
                >
                  {/* Front */}
                  <div
                    className="backface-hidden flex h-full w-full flex-col items-center justify-between rounded-xl border p-2.5 text-center shadow-lg"
                    style={{
                      backgroundColor: activeCard.bg,
                      color: activeCard.ink,
                      borderColor: `${activeCard.accent}66`,
                    }}
                  >
                    <span
                      className="text-[6px] font-bold tracking-[0.16em] uppercase"
                      style={{ color: activeCard.accent }}
                    >
                      {activeCard.eyebrow}
                    </span>
                    <div className="space-y-1">
                      <span className="mx-auto block h-px w-6" style={{ backgroundColor: activeCard.accent }} />
                      <span className="font-editorial block text-xs font-semibold leading-tight">
                        {activeCard.title}
                      </span>
                    </div>
                    <span className="text-[6px] opacity-75">{activeCard.subtitle}</span>
                  </div>

                  {/* Back */}
                  <div
                    style={{ transform: "rotateY(180deg)" }}
                    className="backface-hidden absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-amber-200/40 bg-[#faf6f0] p-2.5 text-center text-[#1c1917] shadow-lg"
                  >
                    <span className="text-[6px] font-bold tracking-[0.18em] uppercase text-[#b45309]">
                      R · S · V · P
                    </span>
                    <p className="text-[7px] leading-snug text-stone-600">{activeCard.note}</p>
                  </div>
                </div>
              </button>

              <div className="space-y-2.5 text-xs text-amber-50/90">
                <div className="flex items-center gap-2">
                  <Layers className="h-3.5 w-3.5 text-amber-300" />
                  <span>Full 2D layer editor + undo/redo</span>
                </div>
                <div className="flex items-center gap-2">
                  <Palette className="h-3.5 w-3.5 text-amber-300" />
                  <span>Synced Brand Kits &amp; WCAG checks</span>
                </div>
                <div className="flex items-center gap-2">
                  <Share2 className="h-3.5 w-3.5 text-amber-300" />
                  <span>Hosted 3D links with 1-click remix</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/15 pt-3">
              <div className="flex items-center gap-1.5">
                {AUTH_SHOWCASE_CARDS.map((card, idx) => (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => {
                      setCardIdx(idx);
                      setFlipped(false);
                    }}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-semibold transition",
                      idx === cardIdx
                        ? "bg-white text-[#1c1917]"
                        : "bg-white/10 text-white/85 hover:bg-white/20"
                    )}
                  >
                    {card.title.split(" ")[0]}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setFlipped((v) => !v)}
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-white transition hover:bg-white/25"
              >
                <FlipHorizontal2 className="h-3 w-3" />
                {flipped ? "Front" : "Flip"}
              </button>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-between text-xs text-amber-100/75">
          <span>CardHub Studio &middot; Free Public Launch</span>
          <span className="font-mono text-[11px]">v1.0</span>
        </div>
      </aside>

      {/* Crisp Form Workspace */}
      <main className="relative flex flex-col justify-between px-4 py-6 sm:px-10 sm:py-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 lg:hidden">
            <Link href="/">
              <BrandMark badge="v1.0" />
            </Link>
          </div>
          <div className="hidden lg:block">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
            >
              <Home className="h-3.5 w-3.5 text-[var(--accent)]" />
              Back to Home
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] lg:hidden"
            >
              <Home className="h-3.5 w-3.5 text-[var(--accent)]" />
              Home
            </Link>
            <ThemeToggle showLabel className="hidden sm:inline-flex" />
            <ThemeToggle className="sm:hidden" />
          </div>
        </div>

        <div className="mx-auto my-8 w-full max-w-[440px]">
          <div className="glass-panel-strong rounded-3xl p-7 sm:p-9">
            {children}
          </div>
        </div>

        <p className="text-center text-xs text-[var(--muted)]">
          Free public launch &middot; HttpOnly encrypted sessions &middot; Instant workspace isolation
        </p>
      </main>
    </div>
  );
}
