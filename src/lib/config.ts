import type { BrandKit, CanvasPresetFormat, PlanTier, PlanTierKey } from "@/types";

export const PLAN_TIERS: Record<PlanTierKey, PlanTier> = {
  free: {
    name: "Starter",
    price: "$0",
    annualPrice: "$0",
    monthlyCents: 0,
    annualTotalCents: 0,
    description: "Everything to design and share personal cards & invitations.",
    max_projects: 15,
    max_templates: 5,
    max_members: 1,
    max_storage_mb: 25,
    allow_brand_kit: true,
    allow_public_share: true,
  },
  pro: {
    name: "Pro Studio",
    price: "$14/mo",
    annualPrice: "$11/mo",
    monthlyCents: 1400,
    annualTotalCents: 13200,
    description: "For independent designers, planners, and growing studios.",
    max_projects: 250,
    max_templates: 100,
    max_members: 5,
    max_storage_mb: 500,
    allow_brand_kit: true,
    allow_public_share: true,
  },
  team: {
    name: "Agency Team",
    price: "$39/mo",
    annualPrice: "$31/mo",
    monthlyCents: 3900,
    annualTotalCents: 37200,
    description: "Multi-brand collaboration, larger quotas, and client handoffs.",
    max_projects: 2000,
    max_templates: 500,
    max_members: 25,
    max_storage_mb: 2048,
    allow_brand_kit: true,
    allow_public_share: true,
  },
};

export const DEFAULT_BRAND_KIT: BrandKit = {
  brand_name: "Atelier Studio",
  tagline: "Crafted for memorable moments",
  primary_color: "#B45309",
  secondary_color: "#9F1239",
  accent_color: "#0F766E",
  background_color: "#FAF6F0",
  ink_color: "#1C1917",
  heading_font: "Playfair Display",
  body_font: "Plus Jakarta Sans",
};

export const MAX_CANVAS_DATA_BYTES = 5 * 1024 * 1024;
export const SESSION_COOKIE_NAME = "cardhub_session";
export const SESSION_TTL_DAYS = 14;

export const AVATAR_PALETTE = [
  "#B45309",
  "#9F1239",
  "#0F766E",
  "#4F46E5",
  "#7C2D12",
  "#334155",
];

export const CANVAS_PRESETS: CanvasPresetFormat[] = [
  {
    id: "invitation",
    label: "Invitation Card",
    subtitle: "500 × 700 · 5:7 Portrait",
    width: 500,
    height: 700,
    category: "Events",
    accent: "#B45309",
    icon: "mail",
  },
  {
    id: "square",
    label: "Square Card",
    subtitle: "600 × 600 · 1:1 Social",
    width: 600,
    height: 600,
    category: "Events",
    accent: "#0F766E",
    icon: "square",
  },
  {
    id: "landscape",
    label: "VIP / Business Pass",
    subtitle: "700 × 400 · Landscape",
    width: 700,
    height: 400,
    category: "Business",
    accent: "#4F46E5",
    icon: "id-card",
  },
  {
    id: "story",
    label: "Mobile Story Invite",
    subtitle: "540 × 960 · 9:16 Vertical",
    width: 540,
    height: 960,
    category: "Birthday",
    accent: "#9F1239",
    icon: "smartphone",
  },
];

export const CARD_CATEGORIES = ["General", "Wedding", "Birthday", "Business", "Events", "Thank You"] as const;

export const CURATED_BRAND_PALETTES = [
  {
    name: "Atelier Amber",
    primary: "#B45309",
    secondary: "#9F1239",
    accent: "#0F766E",
    bg: "#FAF6F0",
    ink: "#1C1917",
    heading: "Playfair Display",
    body: "Plus Jakarta Sans",
  },
  {
    name: "Botanical Sage",
    primary: "#3F624D",
    secondary: "#9B6A6C",
    accent: "#C28E5C",
    bg: "#F3F6F1",
    ink: "#223026",
    heading: "Playfair Display",
    body: "DM Sans",
  },
  {
    name: "Studio Bloom",
    primary: "#8B5CF6",
    secondary: "#EC4899",
    accent: "#14B8A6",
    bg: "#FAF7FF",
    ink: "#1E1B4B",
    heading: "Playfair Display",
    body: "Plus Jakarta Sans",
  },
  {
    name: "Champagne Press",
    primary: "#A67C52",
    secondary: "#262C3C",
    accent: "#6B8E85",
    bg: "#F7F4ED",
    ink: "#1F2430",
    heading: "Cinzel",
    body: "DM Sans",
  },
  {
    name: "Midnight Gala",
    primary: "#E5C185",
    secondary: "#C084FC",
    accent: "#5EEAD4",
    bg: "#1D1B2E",
    ink: "#FFF8EE",
    heading: "Cinzel",
    body: "Montserrat",
  },
  {
    name: "Terracotta Sun",
    primary: "#C2410C",
    secondary: "#0D9488",
    accent: "#D97706",
    bg: "#FFF7ED",
    ink: "#291811",
    heading: "Fraunces",
    body: "Plus Jakarta Sans",
  },
];

export const FONT_OPTIONS = [
  "Playfair Display",
  "Fraunces",
  "Cinzel",
  "Plus Jakarta Sans",
  "DM Sans",
  "Montserrat",
  "Georgia",
];
