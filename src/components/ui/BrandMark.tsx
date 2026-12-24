"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  showLabel = true,
  badge,
}: {
  className?: string;
  showLabel?: boolean;
  badge?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span className="relative grid h-8 w-8 shrink-0 grid-cols-2 grid-rows-2 gap-[2.5px] rounded-xl bg-gradient-to-br from-amber-700 via-amber-600 to-rose-700 p-[6px] shadow-sm shadow-amber-900/20">
        <span className="rounded-[2.5px] bg-[#fffaf0]" />
        <span className="rounded-[2.5px] bg-[#fde68a]/90" />
        <span className="rounded-[2.5px] bg-[#fecdd3]/85" />
        <span className="rounded-[2.5px] bg-[#fffaf0]" />
      </span>
      {showLabel && (
        <span className="font-editorial text-lg font-semibold tracking-tight text-[var(--text)]">
          cardhub
        </span>
      )}
      {badge && (
        <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] uppercase text-[var(--accent)]">
          {badge}
        </span>
      )}
    </span>
  );
}
