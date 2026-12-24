"use client";

import React, { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  maxTilt?: number;
  glare?: boolean;
  children: React.ReactNode;
}

/**
 * Zero-re-render 3D tilt card — mutates CSS transform directly via ref inside rAF
 * for silky 60-120fps scrolling with zero React state thrashing.
 */
export function TiltCard({
  maxTilt = 4.5,
  glare = false,
  className,
  children,
  onMouseMove,
  onMouseLeave,
  ...props
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseMove?.(e);
      const el = ref.current;
      if (!el) return;
      const clientX = e.clientX;
      const clientY = e.clientY;
      if (rafRef.current) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const target = ref.current;
        if (!target) return;
        const rect = target.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const px = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
        const py = Math.min(Math.max((clientY - rect.top) / rect.height, 0), 1);
        const ry = (px - 0.5) * (maxTilt * 2);
        const rx = (0.5 - py) * (maxTilt * 2);
        target.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0,-2px,0)`;
        if (glare) {
          target.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
          target.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
          target.style.setProperty("--glare-o", "0.65");
        }
      });
    },
    [maxTilt, glare, onMouseMove]
  );

  const handleLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseLeave?.(e);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const el = ref.current;
      if (!el) return;
      el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)";
      if (glare) el.style.setProperty("--glare-o", "0");
    },
    [glare, onMouseLeave]
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transition: "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, border-color 0.22s ease",
      }}
      className={cn("relative", className)}
      {...props}
    >
      {children}
      {glare && (
        <div
          className="card-glare"
          style={{ opacity: "var(--glare-o, 0)" as unknown as number }}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
