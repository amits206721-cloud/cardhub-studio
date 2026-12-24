"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[CardHub Error Boundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <BrandMark badge="v1.0" />
      <h1 className="font-editorial mt-6 text-4xl font-semibold text-[var(--text)]">
        Something went sideways.
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--muted)]">
        We hit an unexpected snag while rendering this view. Try refreshing or return safely to the CardHub home page.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-strong)]"
        >
          <RotateCcw className="h-4 w-4" />
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
        >
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
