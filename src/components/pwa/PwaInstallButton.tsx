"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Download, Smartphone, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallButton({
  className,
  variant = "compact",
}: {
  className?: string;
  variant?: "compact" | "full";
}) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setInstalled(true);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIos(/iphone|ipad|ipod/.test(ua));

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function handleInstall() {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
      return;
    }
    setShowGuide(true);
  }

  if (installed) {
    return variant === "full" ? (
      <span
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300",
          className
        )}
      >
        <CheckCircle2 className="h-3.5 w-3.5" />
        App Installed
      </span>
    ) : null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        className={cn(
          variant === "full"
            ? "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-strong)]"
            : "inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold text-[var(--text)] shadow-xs transition hover:bg-[var(--surface-hover)]",
          className
        )}
        title="Install CardHub Studio as a desktop or mobile app"
      >
        <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
        {variant === "full" ? "Install CardHub App" : "Install App"}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="glass-panel-strong w-full max-w-md space-y-4 rounded-3xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-editorial text-xl font-semibold text-[var(--text)]">
                    Install CardHub Studio
                  </h3>
                  <p className="text-xs text-[var(--muted)]">
                    Works offline · Native window · Free forever
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-hover)]"
                aria-label="Close install instructions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIos ? (
              <ol className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                <li>
                  1. Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                </li>
                <li>
                  2. Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong>Add</strong> to launch CardHub Studio like a native iOS app.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                <li>
                  1. In Chrome, Edge, or Brave, click the <strong>Install icon</strong> in the right side of the address bar.
                </li>
                <li>
                  2. Or open browser menu (<strong>⋮</strong>) → <strong>Cast, save, and share</strong> → <strong>Install CardHub Studio</strong>.
                </li>
                <li>
                  3. CardHub opens in its own standalone app window with offline template &amp; editor caching.
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full rounded-xl bg-[var(--text)] py-2.5 text-xs font-semibold text-[var(--bg)]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
