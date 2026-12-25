"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { TiltCard } from "@/components/ui/TiltCard";
import type { TemplateDTO, UserDTO } from "@/types";
import { cn } from "@/lib/utils";

const OCCASIONS = [
  {
    id: "wedding",
    label: "Weddings",
    category: "wedding",
    accent: "#9f1239",
    title: "Heirloom vows, botanical menus & save-the-dates.",
    body: "Craft cohesive suites with engraved Cinzel monograms, warm archival linen backgrounds, and delicate botanical accents that translate effortlessly from screen to 350 gsm cotton print.",
    highlights: ["Ceremony & Reception Suites", "Gold-Foil 3D Guest Preview", "Print-Ready 5×7 PDF Masters"],
  },
  {
    id: "birthday",
    label: "Birthdays",
    category: "birthday",
    accent: "#b45309",
    title: "Playful milestone cards ready to share in minutes.",
    body: "Swap palettes in one click, stamp custom headlines and dates, filter celebration photos directly on the canvas, and drop an interactive 3D link straight into your invite thread.",
    highlights: ["Mobile Story (9:16) & Portrait (5:7)", "Live Party Photo Filters", "1-Click Copyable RSVP Link"],
  },
  {
    id: "business",
    label: "VIP & Business",
    category: "business",
    accent: "#0f766e",
    title: "Architectural launch passes, summits & press kits.",
    body: "Keep every brand touchpoint disciplined using workspace Brand Kits with live AA/AAA contrast grading, role-based team collaboration, and crisp vector SVG/PDF exports.",
    highlights: ["Landscape VIP Passes (700×400)", "Multi-Tenant Team Workspaces", "Brand Kit Contrast Verification"],
  },
  {
    id: "events",
    label: "Evening Galas",
    category: "events",
    accent: "#4f46e5",
    title: "Candlelit supper clubs, openings & rooftop socials.",
    body: "Compose dramatic midnight inks paired with soft champagne accents, then inspect the specular foil glare inside our tabletop and floating 3D preview stages.",
    highlights: ["Dark & Candlelit Palettes", "Interactive 3D Tabletop Pose", "Guest Remix & View Analytics"],
  },
  {
    id: "thankyou",
    label: "Thank You",
    category: "thank you",
    accent: "#b45309",
    title: "Gratitude cards, client notes & keepsake squares.",
    body: "Send thoughtful 1:1 thank-you cards after weddings, studio milestones, or client launches with scalloped seals and archival cotton typography.",
    highlights: ["1:1 Square Greeting Formats", "One-Click Brand Palette Shuffle", "Instant Shareable 3D Cards"],
  },
];

export function OccasionsClient({
  templates,
  currentUser,
}: {
  templates: TemplateDTO[];
  currentUser: UserDTO | null;
}) {
  const [activeId, setActiveId] = useState("wedding");
  const active = OCCASIONS.find((o) => o.id === activeId) ?? OCCASIONS[0];

  const matchingTemplates = useMemo(() => {
    const items = templates.filter((t) => t.category.toLowerCase() === active.category);
    return items.length > 0 ? items : templates.slice(0, 3);
  }, [templates, active]);

  function openTemplateHref(id: number) {
    const target = `/editor?templateId=${id}`;
    return currentUser ? target : `/api/auth/demo?next=${encodeURIComponent(target)}`;
  }

  return (
    <div className="space-y-16">
      <PageHero
        sectionIndex="02 / OCCASIONS"
        breadcrumb="Occasions"
        eyebrow="Editorial Collections"
        title="Tailored for every"
        highlight="gathering worth saving."
        description="Browse curated design suites structured around weddings, milestone birthdays, business launches, and formal evening socials."
        actions={
          <Link
            href="/showcase"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-[var(--text)] px-5 py-3 text-sm font-semibold text-[var(--bg)] shadow-sm hover:-translate-y-0.5"
          >
            All {templates.length} Templates
            <ArrowRight className="h-4 w-4" />
          </Link>
        }
      />

      {/* Occasion Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {OCCASIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setActiveId(o.id)}
            className={cn(
              "relative rounded-2xl border px-5 py-2.5 text-sm font-semibold transition",
              activeId === o.id
                ? "border-transparent text-white shadow-sm"
                : "border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
            )}
            style={activeId === o.id ? { backgroundColor: o.accent } : undefined}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* Active Occasion Feature Band */}
      <AnimatePresence mode="wait">
        <motion.section
          key={active.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="space-y-10"
        >
          <div className="glass-panel grid gap-8 rounded-3xl p-7 sm:p-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-5">
              <span
                className="inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white"
                style={{ backgroundColor: active.accent }}
              >
                {active.label} Collection
              </span>
              <h2 className="font-editorial text-3xl font-semibold leading-tight text-[var(--text)] sm:text-4xl">
                {active.title}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {active.body}
              </p>
              <ul className="space-y-2 text-sm text-[var(--text-secondary)]">
                {active.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[var(--sage)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <a
                  href={currentUser ? "/templates" : "/api/auth/demo"}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white hover:bg-[var(--accent-strong)]"
                >
                  <Sparkles className="h-4 w-4" />
                  Start a {active.label.slice(0, -1)} Card
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {matchingTemplates.map((tpl, idx) => (
                <TiltCard
                  key={tpl.id}
                  maxTilt={6}
                  className={cn(
                    "group glass-panel overflow-hidden rounded-2xl",
                    idx === 1 && "sm:-translate-y-3"
                  )}
                >
                  <a href={openTemplateHref(tpl.id)} className="block">
                    <div className="flex aspect-[5/6] items-center justify-center overflow-hidden bg-[var(--bg-alt)] p-3">
                      {tpl.thumbnail && (
                        <img
                          src={tpl.thumbnail}
                          alt={tpl.name}
                          className="max-h-full max-w-full rounded-lg object-contain shadow-sm transition duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <div className="p-3">
                      <p className="truncate text-xs font-semibold text-[var(--text)]">{tpl.name}</p>
                      <p className="text-[11px] text-[var(--muted)]">{tpl.width}×{tpl.height}</p>
                    </div>
                  </a>
                </TiltCard>
              ))}
            </div>
          </div>
        </motion.section>
      </AnimatePresence>

      {/* Cross-Overview Grid of All 4 Occasions */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {OCCASIONS.map((o) => {
          const count = templates.filter((t) => t.category.toLowerCase() === o.category).length;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => setActiveId(o.id)}
              className={cn(
                "glass-panel rounded-2xl p-5 text-left transition hover:-translate-y-0.5",
                activeId === o.id && "border-[var(--accent)] ring-1 ring-[var(--accent-soft)]"
              )}
            >
              <span className="inline-block h-2.5 w-8 rounded-full" style={{ backgroundColor: o.accent }} />
              <h3 className="font-editorial mt-3 text-xl font-semibold text-[var(--text)]">{o.label}</h3>
              <p className="mt-1 text-xs text-[var(--muted)]">{count} curated template(s)</p>
            </button>
          );
        })}
      </section>
    </div>
  );
}
