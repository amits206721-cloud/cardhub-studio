import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ui/ThemeProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "CardHub Studio v1.0 — Free 3D Card & Invitation Atelier",
    template: "%s · CardHub Studio",
  },
  description:
    "Design bespoke invitations, VIP passes, and announcements with synced Brand Kits, live 3D inspection, and instant hosted share links. Free for public launch.",
  manifest: "/manifest.webmanifest",
  verification: {
    google: "BCIG7PqEhRH3-0VhU45SYGhA4ULS88Kvr4kmBQTBnPc",
  },
  openGraph: {
    title: "CardHub Studio v1.0 — Free 3D Card & Invitation Atelier",
    description:
      "Canva-style card studio with live 3D flip previews, paper finishes, Brand Kits, and instant share links. Free public launch.",
    type: "website",
    siteName: "CardHub Studio",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: "CardHub Studio" }],
  },
  twitter: {
    card: "summary",
    title: "CardHub Studio v1.0 — Free 3D Card & Invitation Atelier",
    description: "Design, inspect in 3D, and share invitations free during public launch.",
    images: ["/icons/icon-512.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf7f2" },
    { media: "(prefers-color-scheme: dark)", color: "#12100e" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=DM+Sans:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Montserrat:wght@400;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('cardhub-theme');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t;}if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js').catch(function(){});});}}catch(e){}`,
          }}
        />
      </head>
      <body className="antialiased selection:bg-amber-200/70 selection:text-stone-900">
        <div className="atelier-ambient" aria-hidden="true" />
        <div className="atelier-ambient-dark" aria-hidden="true" />
        <div className="atelier-grain" aria-hidden="true" />
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
