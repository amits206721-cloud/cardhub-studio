"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";

export function PageHero({
  sectionIndex,
  eyebrow,
  title,
  highlight,
  description,
  breadcrumb,
  actions,
}: {
  sectionIndex?: string;
  eyebrow: string;
  title: string;
  highlight?: string;
  description: string;
  breadcrumb: string;
  actions?: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="border-b border-[var(--border)] pb-10 sm:pb-12"
    >
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--text)]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-[var(--subtle)]" />
        <span className="font-semibold text-[var(--text)]">{breadcrumb}</span>
        {sectionIndex && (
          <span className="ml-auto font-mono text-[11px] text-[var(--subtle)]">
            {sectionIndex}
          </span>
        )}
      </div>

      <div className="mt-5 grid items-end gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--surface-solid)]/85 px-3 py-1 text-[11px] font-bold tracking-[0.14em] uppercase text-[var(--accent)]">
            {eyebrow}
          </p>
          <h1 className="font-editorial text-4xl font-semibold leading-[1.05] text-[var(--text)] sm:text-5xl">
            {title}{" "}
            {highlight && <span className="italic text-[var(--accent)]">{highlight}</span>}
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        </div>

        {actions && <div className="flex flex-wrap gap-2.5 lg:justify-end">{actions}</div>}
      </div>
    </motion.section>
  );
}
