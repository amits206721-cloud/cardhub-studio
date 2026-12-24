"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type CardFinish = "matte" | "foil" | "pearl" | "linen";
export type CardPose = "float" | "stand" | "table" | "front";

interface Card3DStageProps {
  front: React.ReactNode;
  back?: React.ReactNode;
  flipped?: boolean;
  finish?: CardFinish;
  pose?: CardPose;
  className?: string;
  cardClassName?: string;
  aspectStyle?: React.CSSProperties;
}

export function Card3DStage({
  front,
  back,
  flipped = false,
  finish = "matte",
  pose = "float",
  className,
  cardClassName,
  aspectStyle,
}: Card3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const stateRef = useRef({
    rotX: 6,
    rotY: -10,
    targetRx: pose === "front" ? 0 : pose === "table" ? 24 : 6,
    targetRy: pose === "front" ? 0 : pose === "table" ? -8 : -10,
    dragging: false,
    lastX: 0,
    lastY: 0,
    phase: 0,
    flipped: false,
    pose,
    inView: true,
    active: true,
  });

  useEffect(() => {
    stateRef.current.flipped = flipped;
    stateRef.current.active = true;
  }, [flipped]);

  useEffect(() => {
    stateRef.current.pose = pose;
    stateRef.current.active = true;
    if (pose === "front") {
      stateRef.current.targetRx = 0;
      stateRef.current.targetRy = 0;
    } else if (pose === "stand") {
      stateRef.current.targetRx = 9;
      stateRef.current.targetRy = -14;
    } else if (pose === "table") {
      stateRef.current.targetRx = 28;
      stateRef.current.targetRy = -10;
    }
  }, [pose]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        stateRef.current.inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(el);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const tick = () => {
      const s = stateRef.current;
      if (s.inView) {
        if (s.pose === "float" && !s.dragging && !reduced) {
          s.phase += 0.015;
          s.targetRy = Math.sin(s.phase) * 12;
          s.targetRx = 4.5 + Math.cos(s.phase * 0.78) * 4.5;
          s.active = true;
        }

        const targetFlipY = s.flipped ? 180 : 0;
        const dx = s.targetRx - s.rotX;
        const dy = s.targetRy + targetFlipY - s.rotY;

        if (s.active || Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
          s.rotX += dx * 0.14;
          s.rotY += dy * 0.14;

          const card = cardRef.current;
          if (card) {
            card.style.transform = `translate3d(0,0,0) rotateX(${s.rotX.toFixed(2)}deg) rotateY(${s.rotY.toFixed(2)}deg)`;
            const relY = s.rotY - targetFlipY;
            const gx = Math.min(Math.max(50 + relY * 1.35, 8), 92);
            const gy = Math.min(Math.max(50 - s.rotX * 1.35, 8), 92);
            card.style.setProperty("--glare-x", `${gx.toFixed(1)}%`);
            card.style.setProperty("--glare-y", `${gy.toFixed(1)}%`);
          }

          if (s.pose !== "float" && !s.dragging && Math.abs(dx) <= 0.05 && Math.abs(dy) <= 0.05) {
            s.active = false;
          }
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    stateRef.current.dragging = true;
    stateRef.current.active = true;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.dragging) return;
    const dx = e.clientX - stateRef.current.lastX;
    const dy = e.clientY - stateRef.current.lastY;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    if (stateRef.current.pose === "float") {
      stateRef.current.pose = "stand";
    }
    stateRef.current.targetRy = Math.min(Math.max(stateRef.current.targetRy + dx * 0.45, -52), 52);
    stateRef.current.targetRx = Math.min(Math.max(stateRef.current.targetRx - dy * 0.45, -42), 42);
    stateRef.current.active = true;
  };

  const handlePointerUp = () => {
    stateRef.current.dragging = false;
    setDragging(false);
  };

  const finishClass =
    finish === "foil"
      ? "finish-foil"
      : finish === "pearl"
      ? "finish-pearl"
      : finish === "linen"
      ? "finish-linen"
      : "";

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "stage-3d relative flex select-none items-center justify-center touch-none",
        dragging ? "cursor-grabbing" : "cursor-grab",
        className
      )}
    >
      <div
        ref={cardRef}
        style={aspectStyle}
        className={cn(
          "preserve-3d relative rounded-[20px] will-change-transform",
          cardClassName
        )}
      >
        {/* Front Face */}
        <div
          className={cn(
            "backface-hidden relative h-full w-full overflow-hidden rounded-[20px] shadow-[0_26px_54px_-16px_rgba(38,24,10,0.24),0_8px_20px_-8px_rgba(38,24,10,0.14)] ring-1 ring-black/5",
            finishClass
          )}
        >
          {front}
          <div className="card-glare" style={{ opacity: 0.65 }} aria-hidden="true" />
        </div>

        {/* Back Face */}
        {back && (
          <div
            style={{ transform: "rotateY(180deg)" }}
            className={cn(
              "backface-hidden absolute inset-0 overflow-hidden rounded-[20px] shadow-[0_26px_54px_-16px_rgba(38,24,10,0.24),0_8px_20px_-8px_rgba(38,24,10,0.14)] ring-1 ring-black/5",
              finishClass
            )}
          >
            {back}
            <div className="card-glare" style={{ opacity: 0.55 }} aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
