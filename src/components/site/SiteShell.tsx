"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  LayoutGrid,
  Menu,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { PwaInstallButton } from "@/components/pwa/PwaInstallButton";
import type { UserDTO } from "@/types";
import { cn } from "@/lib/utils";

const PUBLIC_NAV = [
  { href: "/", label: "Invitations" },
  { href: "/showcase", label: "Templates" },
  { href: "/occasions", label: "Categories" },
  { href: "/studio", label: "Studio" },
  { href: "/about", label: "Atelier" },
];

export function SiteShell({
  currentUser = null,
  children,
}: {
  currentUser?: UserDTO | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Lightweight Sticky Architectural Header */}
      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-3.5">
        <div className="glass-nav mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl px-4 py-2.5 sm:px-5">
          <Link href="/" className="shrink-0 transition-opacity hover:opacity-85">
            <BrandMark badge="ATELIER 3D" />
          </Link>

          <nav className="isolate hidden items-center gap-0.5 lg:flex" aria-label="Primary site navigation">
            {PUBLIC_NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "font-semibold text-[var(--text)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                  )}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 z-0 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <PwaInstallButton className="hidden sm:inline-flex" />
            <ThemeToggle showLabel className="hidden md:inline-flex" />
            <ThemeToggle className="md:hidden" />

            {currentUser ? (
              <>
                <Link
                  href="/editor"
                  className="hidden items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3.5 py-2 text-sm font-semibold text-[var(--text)] shadow-xs transition hover:bg-[var(--surface-hover)] xl:inline-flex"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Editor
                </Link>
                <Link
                  href="/dashboard"
                  className="hidden items-center gap-1.5 rounded-xl bg-[var(--text)] px-4 py-2 text-sm font-semibold text-[var(--bg)] shadow-sm transition hover:opacity-90 sm:inline-flex"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="hidden rounded-xl px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)] md:inline-flex"
                >
                  Sign in
                </Link>
                <a
                  href="/api/auth/demo"
                  className="hidden items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3.5 py-2 text-sm font-semibold text-[var(--text)] shadow-xs transition hover:bg-[var(--surface-hover)] xl:inline-flex"
                >
                  <Play className="h-3.5 w-3.5 fill-current text-[var(--accent)]" />
                  Live Demo
                </a>
                <Link
                  href="/auth/register"
                  className="hidden items-center gap-1.5 rounded-xl bg-[var(--text)] px-4 py-2 text-sm font-semibold text-[var(--bg)] shadow-sm transition hover:opacity-90 sm:inline-flex"
                >
                  Start free
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] text-[var(--text)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[70] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-stone-950/40"
            />
            <motion.nav
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel-strong fixed inset-y-0 right-0 z-10 flex w-[288px] flex-col p-5"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-4">
                <BrandMark badge="MENU" />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--surface-hover)]"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-1 flex-col gap-1">
                {PUBLIC_NAV.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
                        active
                          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                      )}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-60" />
                    </Link>
                  );
                })}
              </div>

              <div className="space-y-2 border-t border-[var(--border)] pt-4">
                {currentUser ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      Open Dashboard
                    </Link>
                    <Link
                      href="/editor"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-semibold"
                    >
                      Studio Canvas
                    </Link>
                  </>
                ) : (
                  <>
                    <a
                      href="/api/auth/demo"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Launch Live Demo
                    </a>
                    <Link
                      href="/auth/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-semibold"
                    >
                      Create Free Workspace
                    </Link>
                  </>
                )}
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-10 sm:px-6 sm:pt-12">
        {children}
      </main>

      {/* Architectural 4-Column Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface-card)] py-14 text-xs text-[var(--muted)]">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3.5">
            <BrandMark showLabel badge="ATELIER 3D" />
            <p className="max-w-xs leading-relaxed">
              An architectural card &amp; invitation studio built for expressive typography, tactile 3D inspection, and effortless sharing.
            </p>
            <div className="pt-1">
              <ThemeToggle showLabel />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text)]">
              Architecture
            </p>
            <div className="flex flex-col gap-2">
              <Link href="/" className="hover:text-[var(--text)]">Home Flagship</Link>
              <Link href="/studio" className="hover:text-[var(--text)]">Studio &amp; Palette Lab</Link>
              <Link href="/occasions" className="hover:text-[var(--text)]">Occasions</Link>
              <Link href="/showcase" className="hover:text-[var(--text)]">Template Gallery</Link>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text)]">
              Free &amp; Unlimited
            </p>
            <div className="flex flex-col gap-2">
              <Link href="/showcase" className="hover:text-[var(--text)]">All Invitations</Link>
              <Link href="/occasions" className="hover:text-[var(--text)]">Browse Categories</Link>
              <Link href="/about" className="hover:text-[var(--text)]">The Atelier Story</Link>
              <Link href="/about#specs" className="hover:text-[var(--text)]">Design System Specs</Link>
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--text)]">
              Workspace
            </p>
            <div className="flex flex-col gap-2">
              <Link href="/dashboard" className="hover:text-[var(--text)]">My Designs</Link>
              <Link href="/editor" className="hover:text-[var(--text)]">Studio Canvas</Link>
              <Link href="/brand-kit" className="hover:text-[var(--text)]">Brand Kit</Link>
              <a href="/api/auth/demo" className="hover:text-[var(--text)]">Launch Live Demo</a>
            </div>
          </div>
        </div>
        <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-[var(--border)] px-6 pt-6 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} CardHub Studio · Elevated 3D Card &amp; Invitation Atelier.</p>
          <p className="font-mono text-[11px] text-[var(--subtle)]">Next.js · TypeScript · Prisma · Fabric.js</p>
        </div>
      </footer>
    </div>
  );
}
