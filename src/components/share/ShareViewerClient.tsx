"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Download,
  FileDown,
  FlipHorizontal2,
  GitFork,
  Sparkles,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Card3DStage, type CardFinish, type CardPose } from "@/components/ui/Card3DStage";
import { cn, sanitizeFilename } from "@/lib/utils";

interface ShareViewerProps {
  title: string;
  description: string;
  category: string;
  width: number;
  height: number;
  shareToken: string;
  allowRemix: boolean;
  viewCount: number;
  workspaceName: string;
  canvasData: Record<string, unknown>;
}

export function ShareViewerClient({
  title,
  description,
  category,
  width,
  height,
  shareToken,
  allowRemix,
  viewCount,
  workspaceName,
  canvasData,
}: ShareViewerProps) {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<import("fabric").fabric.StaticCanvas | null>(null);
  const [pose, setPose] = useState<CardPose>("float");
  const [finish, setFinish] = useState<CardFinish>("foil");
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    let disposed = false;
    (async () => {
      const mod = await import("fabric");
      if (disposed || !canvasElRef.current) return;
      const fabricLib = mod.fabric;
      const sc = new fabricLib.StaticCanvas(canvasElRef.current, { width, height });
      sc.loadFromJSON(canvasData, () => {
        sc.renderAll();
      });
      fabricRef.current = sc;
    })();
    return () => {
      disposed = true;
      fabricRef.current?.dispose();
      fabricRef.current = null;
    };
  }, [canvasData, width, height]);

  function downloadPng() {
    const sc = fabricRef.current;
    if (!sc) return;
    const url = sc.toDataURL({ format: "png", quality: 1, multiplier: 2 });
    const a = document.createElement("a");
    a.href = url;
    a.download = `${sanitizeFilename(title)}.png`;
    a.click();
  }

  async function downloadPdf() {
    const sc = fabricRef.current;
    if (!sc) return;
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({
      orientation: width > height ? "landscape" : "portrait",
      unit: "px",
      format: [width, height],
    });
    const url = sc.toDataURL({ format: "png", quality: 1, multiplier: 2 });
    doc.addImage(url, "PNG", 0, 0, width, height);
    doc.save(`${sanitizeFilename(title)}.pdf`);
  }

  const aspect = width / height;

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/80 px-4 py-3 backdrop-blur-xl sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <Link href="/">
            <BrandMark badge="PUBLIC CARD" />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PNG</span>
            </button>
            <button
              type="button"
              onClick={downloadPdf}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">PDF</span>
            </button>
            {allowRemix && (
              <a
                href={`/share/${shareToken}/remix`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[var(--accent-strong)]"
              >
                <GitFork className="h-3.5 w-3.5" />
                Remix in Studio
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col items-center gap-4">
          <Card3DStage
            flipped={flipped}
            finish={finish}
            pose={pose}
            className="h-[460px] w-full sm:h-[540px]"
            aspectStyle={{
              width: aspect >= 1 ? "min(88vw, 480px)" : "min(76vw, 330px)",
              aspectRatio: `${width} / ${height}`,
            }}
            front={
              <div className="h-full w-full bg-white [&_canvas]:!h-full [&_canvas]:!w-full [&_.canvas-container]:!h-full [&_.canvas-container]:!w-full">
                <canvas ref={canvasElRef} width={width} height={height} />
              </div>
            }
            back={
              <div className="flex h-full w-full flex-col items-center justify-between bg-[#faf6f0] p-7 text-center text-[#1c1917]">
                <span className="rounded-full border border-[#b45309]/30 px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#b45309]">
                  {category}
                </span>
                <div className="space-y-3">
                  <h2 className="font-editorial text-3xl font-semibold">{title}</h2>
                  {description && <p className="text-xs leading-relaxed text-stone-600">{description}</p>}
                  <p className="text-[11px] font-semibold text-stone-500">
                    Shared by {workspaceName}
                  </p>
                </div>
                <span className="font-editorial text-sm font-semibold text-[#b45309]">
                  CardHub Atelier
                </span>
              </div>
            }
          />

          <div className="glass-panel flex flex-wrap items-center justify-center gap-2 rounded-2xl px-4 py-2.5">
            <button
              type="button"
              onClick={() => setFlipped((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--text)] px-3 py-1.5 text-xs font-semibold text-[var(--bg)]"
            >
              <FlipHorizontal2 className="h-3.5 w-3.5" />
              {flipped ? "Front" : "Flip"}
            </button>
            <div className="h-4 w-px bg-[var(--border-strong)]" />
            {(["float", "stand", "table", "front"] as CardPose[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPose(p)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition",
                  pose === p ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--muted)] hover:bg-[var(--surface-hover)]"
                )}
              >
                {p === "float" ? "Float" : p === "table" ? "Tabletop" : p}
              </button>
            ))}
            <div className="h-4 w-px bg-[var(--border-strong)]" />
            {(["matte", "foil", "pearl", "linen"] as CardFinish[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFinish(f)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition",
                  finish === f ? "bg-[var(--sage-soft)] text-[var(--sage)]" : "text-[var(--muted)] hover:bg-[var(--surface-hover)]"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <aside className="glass-panel-strong space-y-6 rounded-3xl p-7">
          <div>
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
              {category}
            </p>
            <h1 className="font-editorial mt-1 text-3xl font-semibold text-[var(--text)]">
              {title}
            </h1>
            {description && (
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {description}
              </p>
            )}
          </div>

          <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 text-sm">
            {[
              { k: "Workspace", v: workspaceName },
              { k: "Dimensions", v: `${width} × ${height} px` },
              { k: "Total Views", v: String(viewCount) },
            ].map((row) => (
              <div key={row.k} className="flex items-center justify-between py-3">
                <span className="text-[var(--muted)]">{row.k}</span>
                <strong className="text-[var(--text)]">{row.v}</strong>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {allowRemix && (
              <a
                href={`/share/${shareToken}/remix`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-strong)]"
              >
                <Sparkles className="h-4 w-4" />
                Customize This Card
              </a>
            )}
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-2xl border border-[var(--border-strong)] px-5 py-3 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
            >
              Explore CardHub Studio
            </Link>
          </div>
        </aside>
      </main>
    </div>
  );
}
