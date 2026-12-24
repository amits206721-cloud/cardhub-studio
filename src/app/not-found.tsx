import Link from "next/link";
import { BrandMark } from "@/components/ui/BrandMark";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <BrandMark badge="404" />
      <h1 className="font-editorial mt-6 text-4xl font-semibold text-[var(--text)]">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-[var(--muted)]">
        The card, workspace, or share link you requested is no longer available or is private.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/dashboard"
          className="rounded-2xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-strong)]"
        >
          Go to Dashboard
        </Link>
        <Link
          href="/"
          className="rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-5 py-2.5 text-sm font-semibold text-[var(--text)]"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
