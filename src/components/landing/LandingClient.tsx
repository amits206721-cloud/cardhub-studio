"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Compass,
  FlipHorizontal2,
  Layers,
  LayoutGrid,
  Palette,
  Play,
  Quote,
  Share2,
  Sparkles,
  SwatchBook,
  Wand2,
} from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { ShowcaseGalleryClient } from "@/components/site/ShowcaseGalleryClient";
import { Card3DStage, type CardFinish, type CardPose } from "@/components/ui/Card3DStage";
import type { TemplateDTO, UserDTO } from "@/types";
import { cn } from "@/lib/utils";

const FINISH_OPTIONS: Array<{ id: CardFinish; label: string; swatch: string }> = [
  { id: "matte", label: "Cotton", swatch: "#f5efe6" },
  { id: "foil", label: "Gold Foil", swatch: "linear-gradient(135deg,#fde68a,#b45309,#fef3c7)" },
  { id: "pearl", label: "Pearl", swatch: "linear-gradient(135deg,#fbcfe8,#bae6fd,#bbf7d0)" },
  { id: "linen", label: "Linen", swatch: "#e7e0d2" },
];

const SITE_CHAPTERS = [
  {
    num: "01",
    href: "/studio",
    title: "Studio & Palette Lab",
    desc: "Inspect paper finishes, test Brand Kit moods live, and explore our 2D/3D canvas modules.",
    icon: Palette,
    meta: "Interactive Sandbox",
  },
  {
    num: "02",
    href: "/occasions",
    title: "Occasions",
    desc: "Tailored collections for weddings, birthdays, VIP business passes, and evening galas.",
    icon: Compass,
    meta: "4 Editorial Suites",
  },
  {
    num: "03",
    href: "/showcase",
    title: "Template Gallery",
    desc: "Browse curated Canva-style card layouts across 5:7, 7:4 business, 1:1 square, and 9:16 story formats.",
    icon: SwatchBook,
    meta: "18+ Curated Layouts",
  },
  {
    num: "04",
    href: "/showcase",
    title: "All Invitations",
    desc: "Browse every free invitation & card layout by occasion, format, style, and color.",
    icon: Layers,
    meta: "100% Free Forever",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Pick a format or heirloom template",
    body: "Start from a 5:7 invitation, 1:1 square post, wide VIP pass, 9:16 story, or any of our curated Canva-style templates.",
    icon: SwatchBook,
  },
  {
    num: "02",
    title: "Compose layers & inspect in 3D",
    body: "Style typography, sync Brand Kits, drag-reorder layers, and flip between 2D editing and tactile 3D preview.",
    icon: Box,
  },
  {
    num: "03",
    title: "Export 2× print or share live",
    body: "Download Retina PNG, SVG, or PDF print masters — or share an interactive 3D guest link with optional remix.",
    icon: Share2,
  },
];

const OCCASION_FILTERS = [
  { id: "wedding", label: "Weddings" },
  { id: "birthday", label: "Birthdays" },
  { id: "business", label: "Business" },
  { id: "events", label: "Galas" },
  { id: "thank you", label: "Thank You" },
];

export function LandingClient({
  templates,
  currentUser = null,
}: {
  templates: TemplateDTO[];
  currentUser?: UserDTO | null;
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [finish, setFinish] = useState<CardFinish>("foil");
  const [pose, setPose] = useState<CardPose>("stand");
  const [customTitle, setCustomTitle] = useState("");
  const [occasionTab, setOccasionTab] = useState("wedding");

  const activeTemplate = templates[selectedIdx] ?? templates[0];

  const occasionCards = useMemo(() => {
    const matches = templates.filter((t) => t.category.toLowerCase() === occasionTab);
    return matches.length > 0 ? matches.slice(0, 4) : templates.slice(0, 4);
  }, [templates, occasionTab]);

  function openTemplateHref(tplId: number) {
    const target = `/editor?templateId=${tplId}`;
    return currentUser ? target : `/api/auth/demo?next=${encodeURIComponent(target)}`;
  }

  return (
    <SiteShell currentUser={currentUser}>
      {/* Hero — Clean, Calm, High-Contrast, Zero Idle Lag */}
      <section className="grid items-center gap-12 pt-2 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[var(--sage)]" />
            CardHub v1.0 &middot; Free Public Launch
          </div>

          <h1 className="font-editorial text-4xl font-semibold leading-[1.03] tracking-tight text-[var(--text)] sm:text-6xl">
            Design invitations that feel{" "}
            <span className="italic text-[var(--accent)]">worth keeping.</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            A calm Canva-inspired card studio built for expressive typography, synced Brand Kits,
            real-time 3D inspection, and effortless print or link sharing.
          </p>

          {/* Live occasion stamper */}
          <div className="glass-panel flex max-w-md items-center gap-2.5 rounded-2xl p-2 pl-4">
            <Wand2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="Try stamping your event name live..."
              className="w-full bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--subtle)]"
            />
            {customTitle && (
              <button
                type="button"
                onClick={() => setCustomTitle("")}
                className="rounded-lg px-2 py-1 text-xs font-semibold text-[var(--muted)] hover:bg-[var(--surface-hover)]"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {currentUser ? (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)]"
                >
                  <LayoutGrid className="h-4 w-4" />
                  Open Dashboard
                </Link>
                <Link
                  href="/editor"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-6 py-3.5 text-sm font-semibold text-[var(--text)] shadow-xs transition hover:bg-[var(--surface-hover)]"
                >
                  Launch Editor
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <>
                <a
                  href="/api/auth/demo"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Launch Live Demo
                </a>
                <Link
                  href="/auth/register"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-6 py-3.5 text-sm font-semibold text-[var(--text)] shadow-xs transition hover:bg-[var(--surface-hover)]"
                >
                  Start Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[var(--border)] pt-6 sm:grid-cols-4">
            {[
              { value: "3D Flip", label: "Interactive preview" },
              { value: `${templates.length}+`, label: "Curated templates" },
              { value: "2× PDF", label: "PNG, SVG & Print" },
              { value: "1-Click", label: "Share & remix link" },
            ].map((stat) => (
              <div key={stat.value}>
                <p className="font-editorial text-xl font-semibold text-[var(--text)]">{stat.value}</p>
                <p className="text-xs text-[var(--muted)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sculpted Interactive 3D Hero Stage (Zero blur inside preserve-3d, idle when settled) */}
        <div className="flex flex-col items-center">
          <div className="w-full max-w-[430px] rounded-[2rem] border border-[var(--border)] bg-[var(--surface-muted)]/60 p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-[var(--muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Box className="h-3.5 w-3.5 text-[var(--accent)]" />
                Drag card to rotate in 3D
              </span>
              <span className="rounded-full bg-[var(--surface-solid)] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text)]">
                {finish}
              </span>
            </div>

            <Card3DStage
              flipped={flipped}
              finish={finish}
              pose={pose}
              className="h-[380px] w-full sm:h-[400px]"
              aspectStyle={{
                width:
                  activeTemplate && activeTemplate.width > activeTemplate.height
                    ? "min(82vw, 350px)"
                    : "256px",
                aspectRatio: activeTemplate
                  ? `${activeTemplate.width} / ${activeTemplate.height}`
                  : "5 / 7",
              }}
              front={
                <div className="relative h-full w-full bg-[#fbf5f0]">
                  {activeTemplate?.thumbnail && (
                    <img
                      src={activeTemplate.thumbnail}
                      alt={activeTemplate.name}
                      className="h-full w-full object-cover"
                      draggable={false}
                    />
                  )}
                  {customTitle.trim() && (
                    <div className="absolute inset-x-5 top-[36%] rounded-xl bg-white/95 px-3 py-2 text-center shadow-sm">
                      <p className="font-editorial text-lg font-semibold text-stone-900">
                        {customTitle.trim()}
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-xl bg-stone-900/85 px-3 py-1.5 text-white">
                    <span className="truncate text-xs font-semibold">
                      {customTitle.trim() || activeTemplate?.name || "CardHub Card"}
                    </span>
                    <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                      {activeTemplate?.category || "Studio"}
                    </span>
                  </div>
                </div>
              }
              back={
                <div className="flex h-full w-full flex-col items-center justify-between bg-[#faf6f0] p-6 text-center text-[#2c221b]">
                  <div className="w-full rounded-xl border border-[#b45309]/25 px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#b45309]">
                    R · S · V · P
                  </div>
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-stone-500">
                      {activeTemplate?.category || "Invitation"}
                    </p>
                    <h3 className="font-editorial text-2xl font-semibold leading-tight">
                      {customTitle.trim() || activeTemplate?.name || "CardHub Studio"}
                    </h3>
                    <div className="mx-auto h-px w-14 bg-[#b45309]/40" />
                    <p className="text-xs leading-relaxed text-stone-600">
                      {activeTemplate?.description ||
                        "Crafted in CardHub Studio with archival typography and print-ready vector framing."}
                    </p>
                  </div>
                  <p className="font-editorial text-xs font-semibold text-[#b45309]">
                    CardHub Atelier
                  </p>
                </div>
              }
            />

            {/* Clean Control Dock */}
            <div className="glass-panel mt-3 space-y-3 rounded-2xl p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFlipped((v) => !v)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--text)] px-3 py-1.5 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" />
                    {flipped ? "Front" : "Flip"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPose((p) => (p === "float" ? "stand" : "float"))}
                    className={cn(
                      "rounded-xl px-2.5 py-1.5 text-xs font-semibold transition",
                      pose === "float"
                        ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                        : "bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                    )}
                  >
                    {pose === "float" ? "Float On" : "Auto-Float"}
                  </button>
                </div>

                <div className="flex items-center gap-1.5" role="group" aria-label="Paper finish">
                  {FINISH_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      title={`${opt.label} finish`}
                      onClick={() => setFinish(opt.id)}
                      className={cn(
                        "h-6 w-6 rounded-full border transition-transform",
                        finish === opt.id
                          ? "scale-110 border-[var(--accent)] ring-2 ring-[var(--accent-soft)]"
                          : "border-black/15 opacity-75 hover:opacity-100"
                      )}
                      style={{ background: opt.swatch }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {templates.slice(0, 5).map((tpl, idx) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setSelectedIdx(idx);
                        setFlipped(false);
                      }}
                      className={cn(
                        "h-10 w-7 overflow-hidden rounded-md border transition",
                        idx === selectedIdx
                          ? "border-[var(--accent)] ring-2 ring-[var(--accent-soft)]"
                          : "border-[var(--border)] opacity-70 hover:opacity-100"
                      )}
                      title={tpl.name}
                    >
                      {tpl.thumbnail && (
                        <img src={tpl.thumbnail} alt={tpl.name} className="h-full w-full object-cover" />
                      )}
                    </button>
                  ))}
                </div>
                {activeTemplate && (
                  <a
                    href={openTemplateHref(activeTemplate.id)}
                    className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
                  >
                    Customize
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean 3-Step Process Strip */}
      <section className="mt-24 grid gap-4 md:grid-cols-3">
        {PROCESS_STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <div key={step.num} className="glass-panel rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[var(--accent)]">{step.num}</span>
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <h2 className="font-editorial mt-4 text-xl font-semibold text-[var(--text)]">{step.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{step.body}</p>
            </div>
          );
        })}
      </section>

      {/* Instant Zero-Lag Occasion Gallery Preview */}
      <section className="mt-24 space-y-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
              Curated Collections
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
              Crafted for every occasion
            </h2>
          </div>

          <div className="flex flex-wrap gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-1">
            {OCCASION_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOccasionTab(f.id)}
                className={cn(
                  "rounded-xl px-3.5 py-1.5 text-xs font-semibold transition",
                  occasionTab === f.id
                    ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {occasionCards.map((tpl) => (
            <a
              key={tpl.id}
              href={openTemplateHref(tpl.id)}
              className="glass-panel group overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md"
            >
              <div className="flex aspect-[5/6] items-center justify-center overflow-hidden bg-[var(--surface-muted)] p-3.5">
                {tpl.thumbnail && (
                  <img
                    src={tpl.thumbnail}
                    alt={tpl.name}
                    loading="lazy"
                    className="max-h-full max-w-full rounded-lg object-contain shadow-sm transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </div>
              <div className="flex items-center justify-between gap-2 p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text)]">{tpl.name}</p>
                  <p className="text-xs text-[var(--muted)]">{tpl.category}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)] transition group-hover:translate-x-0.5 group-hover:text-[var(--accent)]" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Architectural 4-Wing Site Directory */}
      <section className="mt-24 space-y-6">
        <div className="flex flex-col items-start justify-between gap-3 border-b border-[var(--border)] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
              Explore the Atelier
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
              Every page, built with purpose
            </h2>
          </div>
          <Link href="/about" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline">
            Design philosophy <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SITE_CHAPTERS.map((ch) => {
            const Icon = ch.icon;
            return (
              <Link
                key={ch.href}
                href={ch.href}
                className="glass-panel group flex flex-col justify-between gap-6 rounded-3xl p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--subtle)]">{ch.num}</span>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] transition group-hover:bg-[var(--accent)] group-hover:text-white">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                  </div>
                  <h3 className="font-editorial mt-5 text-xl font-semibold text-[var(--text)]">{ch.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{ch.desc}</p>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-semibold">
                  <span className="text-[var(--muted)]">{ch.meta}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--accent)]">
                    Visit <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Embedded Greetings Island-Style Invitations Marketplace */}
      <section className="mt-20 space-y-6">
        <div className="flex flex-col justify-between gap-2 border-b border-[var(--border)] pb-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
              Browse &amp; Customize · Zero Subscriptions
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)] sm:text-4xl">
              Free Invitations &amp; Cards Marketplace
            </h2>
          </div>
          <Link href="/showcase" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--accent)] hover:underline">
            Full catalog view <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <ShowcaseGalleryClient templates={templates} currentUser={currentUser} embedded />
      </section>

      {/* Editorial Craft Notes */}
      <section className="mt-24 grid gap-4 md:grid-cols-3">
        {[
          { quote: "The 3D flip preview made our wedding invitations feel tangible before a single card went to print.", author: "Maya & Rohan", role: "Couple · Jaipur" },
          { quote: "Having Brand Kits synced right beside the canvas keeps every VIP summit pass cohesive across our team.", author: "Elena Park", role: "Creative Lead · Studio North" },
          { quote: "Clean, fast, and calm—like Canva stripped of clutter and rebuilt for people who care about typography.", author: "Devon Brooks", role: "Event Designer" },
        ].map((item) => (
          <div key={item.author} className="glass-panel flex flex-col justify-between gap-5 rounded-3xl p-6">
            <div className="space-y-3">
              <Quote className="h-5 w-5 text-[var(--accent)]/60" />
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">&ldquo;{item.quote}&rdquo;</p>
            </div>
            <div className="border-t border-[var(--border)] pt-3">
              <p className="text-xs font-bold text-[var(--text)]">{item.author}</p>
              <p className="text-[11px] text-[var(--muted)]">{item.role}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Dramatic Closing CTA Banner (Matches Canva-Style Dashboard Aesthetic) */}
      <section className="mt-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2b1d14] via-[#7c3411] to-[#881337] px-7 py-14 text-center text-white shadow-[0_24px_60px_-18px_rgba(68,26,12,0.4)] sm:px-12">
          <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-rose-300/15 blur-3xl" />
          <p className="relative text-xs font-bold uppercase tracking-[0.18em] text-amber-200">
            Ready to Compose
          </p>
          <h2 className="font-editorial relative mx-auto mt-3 max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
            Make your next invitation feel unmistakable.
          </h2>
          <p className="relative mx-auto mt-3 max-w-lg text-sm text-amber-50/85 sm:text-base">
            Launch the Canva-style dashboard, open a blank 5:7 card, or customize any template in seconds.
          </p>
          <div className="relative mt-7 flex flex-wrap justify-center gap-3">
            <a
              href={currentUser ? "/dashboard" : "/api/auth/demo"}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-[#1c1917] shadow-md transition hover:bg-amber-50"
            >
              <Sparkles className="h-4 w-4 text-[#b45309]" />
              {currentUser ? "Open Dashboard" : "Launch Live Demo Free"}
            </a>
            <Link
              href={currentUser ? "/editor" : "/auth/register"}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              {currentUser ? "Open Studio Canvas" : "Create Free Workspace"}
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
