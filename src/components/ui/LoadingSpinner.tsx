"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function LoadingSpinner({
  size = "lg",
  label = "Preparing your Atelier...",
  sublabel,
  fullScreen = false,
  className,
}: {
  size?: "sm" | "md" | "lg";
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  className?: string;
}) {
  const dim = size === "sm" ? "h-8 w-8" : size === "md" ? "h-12 w-12" : "h-20 w-20";
  const innerDim = size === "sm" ? "h-3.5 w-3.5" : size === "md" ? "h-5 w-5" : "h-8 w-8";

  const spinner = (
    <div className={cn("flex flex-col items-center justify-center gap-4 text-center", className)}>
      <div className={cn("relative flex items-center justify-center", dim)} role="status" aria-label={label}>
        {/* Outer architectural track */}
        <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full -rotate-90">
          <defs>
            <linearGradient id="atelierSpiralOuter" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#b45309" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#be123c" />
            </linearGradient>
          </defs>
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="3"
          />
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="url(#atelierSpiralOuter)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="150 220"
            className="atelier-spiral-outer"
          />
          <circle
            cx="40"
            cy="40"
            r="24"
            fill="none"
            stroke="#0f766e"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="60 155"
            strokeOpacity="0.65"
            className="atelier-spiral-inner"
          />
        </svg>

        {/* Matching CardHub miniature center tile */}
        <span
          className={cn(
            "relative grid grid-cols-2 grid-rows-2 gap-[2px] rounded-lg bg-gradient-to-br from-amber-700 via-amber-600 to-rose-700 p-[4px] shadow-sm atelier-spiral-pulse",
            innerDim
          )}
        >
          <span className="rounded-[1.5px] bg-[#fffaf0]" />
          <span className="rounded-[1.5px] bg-[#fde68a]" />
          <span className="rounded-[1.5px] bg-[#fecdd3]" />
          <span className="rounded-[1.5px] bg-[#fffaf0]" />
        </span>
      </div>

      {label && size !== "sm" && (
        <div className="space-y-1">
          <p className="font-editorial text-lg font-semibold text-[var(--text)]">{label}</p>
          {sublabel && <p className="text-xs text-[var(--muted)]">{sublabel}</p>}
        </div>
      )}
    </div>
  );

  if (!fullScreen) return spinner;

  return (
    <div className="flex min-h-[70dvh] w-full items-center justify-center px-6 py-16">
      {spinner}
    </div>
  );
}
