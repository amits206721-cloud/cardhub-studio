export const DEFAULT_TEMPLATE_WIDTH = 500;
export const DEFAULT_TEMPLATE_HEIGHT = 700;

export type TemplateLayout =
  | "arch-luxury"
  | "split-editorial"
  | "confetti-pop"
  | "botanical-corner"
  | "midnight-gala"
  | "landscape-exec"
  | "landscape-vip"
  | "square-swiss"
  | "square-gratitude"
  | "story-poster";

export interface StarterTemplateSeed {
  name: string;
  category: string;
  layout: TemplateLayout;
  width: number;
  height: number;
  description: string;
  background: string;
  surface?: string;
  ink: string;
  accent: string;
  accent_light: string;
  badge?: string;
  eyebrow: string;
  headline: string;
  subheading: string;
  details: string;
  footer: string;
}

export const STARTER_TEMPLATES: StarterTemplateSeed[] = [
  {
    name: "Eternal Bloom",
    category: "Wedding",
    layout: "arch-luxury",
    width: 500,
    height: 700,
    description: "Arch-framed garden wedding invitation with botanical halo, monogram pill, and editorial serif type.",
    background: "#fbf5f0",
    surface: "#ffffff",
    ink: "#493846",
    accent: "#bd829a",
    accent_light: "#ead6dc",
    badge: "E & J",
    eyebrow: "TOGETHER WITH THEIR FAMILIES",
    headline: "Eternal Bloom",
    subheading: "request the pleasure of your company",
    details: "SATURDAY  |  JUNE 14  |  4:30 PM",
    footer: "THE GARDEN AT WILLOW CREEK",
  },
  {
    name: "Modern Romance",
    category: "Wedding",
    layout: "split-editorial",
    width: 500,
    height: 700,
    description: "Canva-style asymmetric split-panel wedding suite with soft lavender sidebar and engraved seal.",
    background: "#f8f6f1",
    surface: "#34313d",
    ink: "#34313d",
    accent: "#987da9",
    accent_light: "#e5dce9",
    badge: "A & J",
    eyebrow: "A CELEBRATION OF LOVE",
    headline: "Modern Romance",
    subheading: "Avery Rose & Jordan Lee",
    details: "OCTOBER 03  |  5:00 PM",
    footer: "THE GLASSHOUSE · NEW YORK",
  },
  {
    name: "Confetti Party",
    category: "Birthday",
    layout: "confetti-pop",
    width: 500,
    height: 700,
    description: "Playful confetti-dotted birthday card with pill header, celebratory color pops, and party details.",
    background: "#fff8f1",
    surface: "#ffffff",
    ink: "#483149",
    accent: "#e28191",
    accent_light: "#f5d2cb",
    badge: "PARTY TIME",
    eyebrow: "LET'S CELEBRATE",
    headline: "Confetti Party",
    subheading: "You're invited to a birthday bash!",
    details: "SUNDAY  |  JULY 20  |  2:00 PM",
    footer: "THE ROOFTOP CLUB · RSVP JULY 10",
  },
  {
    name: "Pastel Wishes",
    category: "Birthday",
    layout: "square-gratitude",
    width: 600,
    height: 600,
    description: "1:1 square celebration card with pastel botanical mat, crest badge, and warm brunch invitation.",
    background: "#e7f1ec",
    surface: "#fcfdfb",
    ink: "#2b4243",
    accent: "#5b9389",
    accent_light: "#cde3db",
    badge: "MAKE A WISH",
    eyebrow: "BIRTHDAY BRUNCH",
    headline: "Pastel Wishes",
    subheading: "Celebrate another sunlit year together",
    details: "AUGUST 09  |  1:30 PM",
    footer: "SUNROOM CAFE · DOWNTOWN",
  },
  {
    name: "The Grand Opening",
    category: "Business",
    layout: "split-editorial",
    width: 500,
    height: 700,
    description: "Architectural launch invitation featuring champagne gold accents and high-contrast editorial spine.",
    background: "#f7f4ed",
    surface: "#262c3c",
    ink: "#262c3c",
    accent: "#bb9860",
    accent_light: "#e8d9b8",
    badge: "N & CO",
    eyebrow: "YOU'RE CORDIALLY INVITED",
    headline: "Grand Opening",
    subheading: "Celebrate the launch of North & Co.",
    details: "THURSDAY  |  MAY 22  |  6:00 PM",
    footer: "48 MERCER STREET · NEW YORK",
  },
  {
    name: "Creative Summit",
    category: "Business",
    layout: "square-swiss",
    width: 600,
    height: 600,
    description: "Bold 1:1 Swiss-grid conference card built for social announcements, speaker spotlights, and meetups.",
    background: "#f5f4fb",
    surface: "#30334c",
    ink: "#30334c",
    accent: "#6d5fd3",
    accent_light: "#dcd8f6",
    badge: "2027 EDITION",
    eyebrow: "DESIGN · IDEAS · IMPACT",
    headline: "Creative Summit",
    subheading: "A full day for ideas shaping tomorrow",
    details: "WEDNESDAY  |  SEPTEMBER 17  |  9:00 AM",
    footer: "THE FOUNDRY · SAN FRANCISCO",
  },
  {
    name: "Midnight Social",
    category: "Events",
    layout: "midnight-gala",
    width: 500,
    height: 700,
    description: "Dramatic evening gala card with gold corner brackets, starfield speckles, and diamond crest.",
    background: "#1d1b31",
    surface: "#292643",
    ink: "#fff8ee",
    accent: "#e5c185",
    accent_light: "#494363",
    badge: "BLACK TIE",
    eyebrow: "AN EVENING UNDER THE STARS",
    headline: "Midnight Social",
    subheading: "Music, cocktails & late-night company",
    details: "FRIDAY  |  NOVEMBER 07  |  8:00 PM",
    footer: "ATELIER NOIR · DRESS TO IMPRESS",
  },
  {
    name: "Summer Gathering",
    category: "Events",
    layout: "botanical-corner",
    width: 500,
    height: 700,
    description: "Sunlit botanical garden soirée framed by layered sage corners and airy archival typography.",
    background: "#f4f8f3",
    surface: "#ffffff",
    ink: "#2d3d37",
    accent: "#5e8b69",
    accent_light: "#d4e4d2",
    badge: "GARDEN PARTY",
    eyebrow: "SUNSHINE & GOOD COMPANY",
    headline: "Summer Gathering",
    subheading: "Join us for an outdoor twilight soirée",
    details: "SATURDAY  |  JUNE 28  |  4:00 PM",
    footer: "THE MEADOW HOUSE · RSVP JUNE 20",
  },
  {
    name: "Amber Atelier",
    category: "Wedding",
    layout: "arch-luxury",
    width: 500,
    height: 700,
    description: "Warm archival paper tones with sculpted amber arch framing for intimate evening vows.",
    background: "#faf4ec",
    surface: "#fffdf9",
    ink: "#261c15",
    accent: "#b45309",
    accent_light: "#f0dcc4",
    badge: "C & M",
    eyebrow: "SAVE THE DATE",
    headline: "Amber Atelier",
    subheading: "Clara & Mateo invite you to celebrate",
    details: "SATURDAY  |  OCTOBER 18  |  5:30 PM",
    footer: "VILLA SOLANA · NAPA VALLEY",
  },
  {
    name: "Terracotta Dinner",
    category: "Events",
    layout: "botanical-corner",
    width: 500,
    height: 700,
    description: "Editorial supper club invitation layered in sunlit terracotta, espresso ink, and warm linen.",
    background: "#fbf1ea",
    surface: "#fffaf6",
    ink: "#2d1a14",
    accent: "#c2410c",
    accent_light: "#f3d4c3",
    badge: "SUPPER CLUB",
    eyebrow: "CANDLELIT TASTING MENU",
    headline: "Harvest Table",
    subheading: "Five seasonal courses & natural wine",
    details: "FRIDAY  |  NOVEMBER 14  |  7:00 PM",
    footer: "COURTYARD STUDIO · SEATING LIMITED",
  },
  {
    name: "Verbena Keynote",
    category: "Business",
    layout: "landscape-vip",
    width: 700,
    height: 400,
    description: "7:4 landscape conference credential pass with crisp verbena ribbon, speaker badge, and event details.",
    background: "#192822",
    surface: "#233930",
    ink: "#f4faf7",
    accent: "#34d399",
    accent_light: "#0f766e",
    badge: "SPEAKER PASS",
    eyebrow: "ANNUAL DESIGN FORUM",
    headline: "Verbena 2027",
    subheading: "Craft, typography & spatial systems",
    details: "THU MAR 12 · 10:00 AM · HALL A",
    footer: "THE CONSERVATORY · ALL ACCESS",
  },
  {
    name: "Rosewater Toast",
    category: "Birthday",
    layout: "confetti-pop",
    width: 500,
    height: 700,
    description: "Celebratory milestone card layered with soft blush confetti and engraved serif typography.",
    background: "#fdf4f5",
    surface: "#ffffff",
    ink: "#3b1c26",
    accent: "#be123c",
    accent_light: "#f9d6de",
    badge: "THIRTY & THRIVING",
    eyebrow: "CHEERS TO THIRTY",
    headline: "Rosewater Toast",
    subheading: "Champagne, vinyl & late-night desserts",
    details: "SATURDAY  |  APRIL 25  |  8:00 PM",
    footer: "MAISON LUNE · BLACK TIE OPTIONAL",
  },
  {
    name: "Atelier Executive",
    category: "Business",
    layout: "landscape-exec",
    width: 700,
    height: 400,
    description: "Canva-style 7:4 luxury landscape business card with dark monogram spine and clean contact typography.",
    background: "#faf7f2",
    surface: "#1c1917",
    ink: "#1c1917",
    accent: "#b45309",
    accent_light: "#f3e4cd",
    badge: "EC",
    eyebrow: "CREATIVE DIRECTOR",
    headline: "Elena Vance",
    subheading: "Atelier Visual Systems & Print",
    details: "elena@atelierstudio.co · +1 (212) 555-0194",
    footer: "NEW YORK · LONDON · CARDHUB.STUDIO",
  },
  {
    name: "Noir VIP Pass",
    category: "Business",
    layout: "landscape-vip",
    width: 700,
    height: 400,
    description: "High-contrast 7:4 obsidian backstage & VIP press pass with gold foil accent stripe and credential ID.",
    background: "#121117",
    surface: "#1e1b29",
    ink: "#fffaf0",
    accent: "#f59e0b",
    accent_light: "#3f3626",
    badge: "VIP ALL ACCESS",
    eyebrow: "BACKSTAGE & PRESS CREDENTIAL",
    headline: "Studio Live 2027",
    subheading: "Priority lounge, keynote & studio tour",
    details: "PASS #0482  ·  MAIN STAGE + LOUNGE",
    footer: "PRESENT AT CHECK-IN · NON-TRANSFERABLE",
  },
  {
    name: "Golden Gratitude",
    category: "Thank You",
    layout: "square-gratitude",
    width: 600,
    height: 600,
    description: "Warm 1:1 square thank-you card with scalloped seal, archival mat, and personal appreciation note.",
    background: "#f4eadb",
    surface: "#fffdf9",
    ink: "#291e14",
    accent: "#b45309",
    accent_light: "#ecd6b9",
    badge: "WITH THANKS",
    eyebrow: "FROM ALL OF US",
    headline: "Thank You",
    subheading: "Your presence & kindness meant the world",
    details: "WARMLY, CLARA & THE STUDIO TEAM",
    footer: "HANDCRAFTED WITH APPRECIATION",
  },
  {
    name: "Sage & Linen Note",
    category: "Thank You",
    layout: "square-swiss",
    width: 600,
    height: 600,
    description: "Clean modern 1:1 client appreciation & post-wedding thank-you card with sage color block.",
    background: "#f3f6f1",
    surface: "#223026",
    ink: "#223026",
    accent: "#3f624d",
    accent_light: "#d4e2d7",
    badge: "GRATEFUL",
    eyebrow: "A NOTE OF THANKS",
    headline: "So Grateful",
    subheading: "Thank you for celebrating this milestone",
    details: "WITH WARMTH · AVERY & JORDAN",
    footer: "CARDHUB ATELIER COLLECTION",
  },
  {
    name: "Velvet Story Invite",
    category: "Events",
    layout: "story-poster",
    width: 540,
    height: 960,
    description: "9:16 vertical mobile story invite built for WhatsApp Status, Instagram Stories, and instant RSVP links.",
    background: "#1b1426",
    surface: "#2b1f3d",
    ink: "#fff8f0",
    accent: "#e879f9",
    accent_light: "#4c2d6e",
    badge: "TAP TO RSVP",
    eyebrow: "AFTER HOURS · ROOFTOP",
    headline: "Velvet Night",
    subheading: "Vinyl sets, candlelight & rooftop views",
    details: "SATURDAY  |  DEC 12  |  9:00 PM",
    footer: "SKYLINE TERRACE · DRESS FESTIVE",
  },
  {
    name: "Founder Studio Card",
    category: "Business",
    layout: "landscape-exec",
    width: 700,
    height: 400,
    description: "Modern navy & teal 7:4 personal calling card ready for brand kits, QR swaps, and 2x print PDFs.",
    background: "#f6faf9",
    surface: "#0f2926",
    ink: "#102a27",
    accent: "#0f766e",
    accent_light: "#cce9e4",
    badge: "MH",
    eyebrow: "PRODUCT & BRAND ARCHITECT",
    headline: "Maya Lin",
    subheading: "Northstar Digital Foundry",
    details: "maya@northstar.design · @mayalin",
    footer: "SAN FRANCISCO · NORTHSTAR.DESIGN",
  },
  {
    name: "Little Cloud Shower",
    category: "Baby Shower",
    layout: "arch-luxury",
    width: 500,
    height: 700,
    description: "Soft sage & buttercream arch invitation for baby showers, gender reveals, and welcome-baby brunches.",
    background: "#f4f7f2",
    surface: "#ffffff",
    ink: "#223026",
    accent: "#4d7c5f",
    accent_light: "#d7e7dc",
    badge: "OH BABY",
    eyebrow: "JOIN US TO CELEBRATE",
    headline: "Baby Olivia",
    subheading: "a sweet baby shower honoring Mia & Leo",
    details: "SUNDAY  |  MAY 18  |  1:30 PM",
    footer: "WILLOW HOUSE CONSERVATORY · RSVP",
  },
  {
    name: "Champagne Bridal Brunch",
    category: "Bridal Shower",
    layout: "botanical-corner",
    width: 500,
    height: 700,
    description: "Romantic blush & champagne botanical corner invitation for bridal showers, bachelorettes, and tea parties.",
    background: "#fdf6f4",
    surface: "#ffffff",
    ink: "#4a2531",
    accent: "#be185d",
    accent_light: "#fce7f3",
    badge: "BRIDE TO BE",
    eyebrow: "SIP & CELEBRATE",
    headline: "Sophia",
    subheading: "warmly invited to a bridal brunch",
    details: "SATURDAY  |  JULY 12  |  11:00 AM",
    footer: "THE ORANGERY TERRACE · DRESS PASTEL",
  },
  {
    name: "Class of 2026 Laurel",
    category: "Graduation",
    layout: "split-editorial",
    width: 500,
    height: 700,
    description: "Editorial ivory & navy graduation announcement and open-house party invite with bold serif honors.",
    background: "#f7f8fb",
    surface: "#172554",
    ink: "#0f172a",
    accent: "#b45309",
    accent_light: "#fef3c7",
    badge: "CLASS OF 26",
    eyebrow: "HATS OFF TO",
    headline: "Daniel Cho",
    subheading: "B.S. Architecture · Graduation Open House",
    details: "SATURDAY  |  JUNE 6  |  4:00 PM",
    footer: "742 OAKWOOD LANE · DINNER & TOASTS",
  },
  {
    name: "Silver Jubilee Toast",
    category: "Anniversary",
    layout: "midnight-gala",
    width: 500,
    height: 700,
    description: "Gold-trimmed obsidian & ivory dinner invitation for 10th, 25th, and 50th wedding anniversaries.",
    background: "#161412",
    surface: "#221e1a",
    ink: "#faf6f0",
    accent: "#d97706",
    accent_light: "#452d14",
    badge: "25 YEARS",
    eyebrow: "CHEERS TO",
    headline: "Nadia & Amir",
    subheading: "twenty-five years of love & laughter",
    details: "FRIDAY  |  OCT 10  |  7:00 PM",
    footer: "THE GRAND VERANDA · COCKTAIL ATTIRE",
  },
  {
    name: "Poolside Summer Bash",
    category: "Party",
    layout: "confetti-pop",
    width: 500,
    height: 700,
    description: "Playful confetti-dotted backyard BBQ, cocktail party, and summer housewarming invitation.",
    background: "#fffbeb",
    surface: "#ffffff",
    ink: "#1c1917",
    accent: "#ea580c",
    accent_light: "#fed7aa",
    badge: "LET'S PARTY",
    eyebrow: "SUN, TUNES & DRINKS",
    headline: "Summer Soiree",
    subheading: "backyard tacos, spritzes & sunset beats",
    details: "SATURDAY  |  AUG 2  |  5:30 PM",
    footer: "214 PALM COURT · BRING A SWIMSUIT",
  },
  {
    name: "Classic Arch RSVP",
    category: "RSVP",
    layout: "square-gratitude",
    width: 600,
    height: 600,
    description: "Crisp 1:1 square RSVP reply & meal-choice enclosure card matching wedding & gala suites.",
    background: "#f8f4ee",
    surface: "#ffffff",
    ink: "#292524",
    accent: "#92400e",
    accent_light: "#fde68a",
    badge: "R.S.V.P.",
    eyebrow: "KINDLY REPLY BY AUGUST 15",
    headline: "Will You Join Us?",
    subheading: "Joyfully accepts · Regretfully declines",
    details: "GUEST NAME(S)  ·  DIETARY NOTES",
    footer: "ONLINE RSVP AT CARDHUB STUDIO",
  },
  {
    name: "Golden 30th Milestone",
    category: "Birthday",
    layout: "midnight-gala",
    width: 500,
    height: 700,
    description: "Chic evening milestone birthday dinner invitation with champagne gold border and modern type.",
    background: "#1c1917",
    surface: "#292524",
    ink: "#fefce8",
    accent: "#eab308",
    accent_light: "#422006",
    badge: "TURNING 30",
    eyebrow: "DINNER & DANCING",
    headline: "Thirty & Thriving",
    subheading: "celebrating Elena's 30th birthday",
    details: "FRIDAY  |  NOV 14  |  8:00 PM",
    footer: "BAR MARIGOLD · RSVP BY NOV 1",
  },
  {
    name: "Olive Grove Suite",
    category: "Wedding",
    layout: "botanical-corner",
    width: 500,
    height: 700,
    description: "Mediterranean olive-green & warm linen wedding suite with delicate corner florals.",
    background: "#f6f7f2",
    surface: "#ffffff",
    ink: "#1f2d21",
    accent: "#4d7c0f",
    accent_light: "#ecfccb",
    badge: "SAVE THE DATE",
    eyebrow: "FOREVER BEGINS",
    headline: "Clara & Mateo",
    subheading: "are getting married in Tuscany",
    details: "SEPTEMBER 19  |  VILLA SERENA",
    footer: "FORMAL INVITATION TO FOLLOW",
  },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fabricObject(objectType: string, props: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = { type: objectType, version: "5.3.1", ...props };
  if (objectType === "i-text" && !result.styles) {
    result.styles = {};
  }
  return result;
}

export function makeTemplateCanvas(tpl: StarterTemplateSeed): Record<string, unknown> {
  const w = tpl.width || DEFAULT_TEMPLATE_WIDTH;
  const h = tpl.height || DEFAULT_TEMPLATE_HEIGHT;
  const { background, ink, accent, accent_light: accentLight } = tpl;
  const surface = tpl.surface || "#ffffff";
  const badge = tpl.badge || "ATELIER";
  const objects: Record<string, unknown>[] = [];

  switch (tpl.layout) {
    case "arch-luxury": {
      objects.push(
        fabricObject("rect", {
          name: "Outer Frame",
          left: 24,
          top: 24,
          width: w - 48,
          height: h - 48,
          fill: "rgba(0,0,0,0)",
          stroke: accent,
          strokeWidth: 1.5,
          rx: 2,
          ry: 2,
        }),
        fabricObject("rect", {
          name: "Arch Canopy",
          left: 56,
          top: 56,
          width: w - 112,
          height: h - 112,
          fill: surface,
          stroke: accentLight,
          strokeWidth: 2,
          rx: 194,
          ry: 194,
        }),
        fabricObject("circle", {
          name: "Monogram Halo",
          left: w / 2 - 28,
          top: 96,
          radius: 28,
          fill: accentLight,
        }),
        fabricObject("i-text", {
          name: "Monogram",
          text: badge,
          left: w / 2,
          top: 114,
          originX: "center",
          fontFamily: "Cinzel",
          fontSize: 15,
          fontWeight: "bold",
          charSpacing: 100,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Eyebrow Text",
          text: tpl.eyebrow,
          left: w / 2,
          top: 194,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 11,
          charSpacing: 140,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("line", {
          name: "Divider Line",
          left: w / 2 - 58,
          top: 226,
          x1: 0,
          y1: 0,
          x2: 116,
          y2: 0,
          stroke: accent,
          strokeWidth: 1.5,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: w / 2,
          top: 268,
          originX: "center",
          fontFamily: "Playfair Display",
          fontSize: 38,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: w / 2,
          top: 342,
          originX: "center",
          fontFamily: "Playfair Display",
          fontSize: 16,
          fontStyle: "italic",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("rect", {
          name: "Details Pill",
          left: w / 2 - 135,
          top: 422,
          width: 270,
          height: 36,
          rx: 18,
          ry: 18,
          fill: accentLight,
          opacity: 0.7,
        }),
        fabricObject("i-text", {
          name: "Event Details",
          text: tpl.details,
          left: w / 2,
          top: 433,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 11,
          fontWeight: "bold",
          charSpacing: 70,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Venue Footer",
          text: tpl.footer,
          left: w / 2,
          top: 500,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 10,
          charSpacing: 90,
          textAlign: "center",
          fill: accent,
          editable: true,
        })
      );
      break;
    }

    case "split-editorial": {
      objects.push(
        fabricObject("rect", {
          name: "Editorial Spine",
          left: 0,
          top: 0,
          width: 146,
          height: h,
          fill: surface,
        }),
        fabricObject("rect", {
          name: "Accent Stripe",
          left: 146,
          top: 0,
          width: 6,
          height: h,
          fill: accent,
        }),
        fabricObject("circle", {
          name: "Spine Seal",
          left: 41,
          top: 72,
          radius: 32,
          fill: accent,
        }),
        fabricObject("i-text", {
          name: "Monogram Badge",
          text: badge,
          left: 73,
          top: 94,
          originX: "center",
          fontFamily: "Cinzel",
          fontSize: 14,
          fontWeight: "bold",
          textAlign: "center",
          fill: "#ffffff",
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Spine Category",
          text: tpl.category.toUpperCase(),
          left: 73,
          top: h - 90,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 10,
          charSpacing: 180,
          textAlign: "center",
          fill: accentLight,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Eyebrow Text",
          text: tpl.eyebrow,
          left: 184,
          top: 158,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 11,
          charSpacing: 130,
          textAlign: "left",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: 184,
          top: 204,
          originX: "left",
          fontFamily: "Playfair Display",
          fontSize: 34,
          fontWeight: "bold",
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Accent Rule",
          left: 184,
          top: 282,
          x1: 0,
          y1: 0,
          x2: 96,
          y2: 0,
          stroke: accent,
          strokeWidth: 3,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: 184,
          top: 318,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 16,
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Event Details",
          text: tpl.details,
          left: 184,
          top: 430,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 12,
          fontWeight: "bold",
          charSpacing: 70,
          textAlign: "left",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Venue Footer",
          text: tpl.footer,
          left: 184,
          top: 472,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 11,
          textAlign: "left",
          fill: ink,
          editable: true,
        })
      );
      break;
    }

    case "confetti-pop": {
      const dots: Array<[number, number, number, string]> = [
        [68, 72, 12, accent],
        [124, 52, 7, accentLight],
        [418, 86, 14, accentLight],
        [390, 130, 6, accent],
        [86, 566, 15, accentLight],
        [416, 610, 11, accent],
        [356, 588, 7, accentLight],
      ];
      for (const [x, y, r, color] of dots) {
        objects.push(
          fabricObject("circle", {
            name: "Confetti Dot",
            left: x,
            top: y,
            radius: r,
            fill: color,
            opacity: 0.85,
          })
        );
      }
      objects.push(
        fabricObject("rect", {
          name: "Inner Celebration Card",
          left: 42,
          top: 96,
          width: w - 84,
          height: h - 192,
          rx: 28,
          ry: 28,
          fill: surface,
          stroke: accentLight,
          strokeWidth: 3,
        }),
        fabricObject("rect", {
          name: "Badge Pill",
          left: w / 2 - 86,
          top: 146,
          width: 172,
          height: 30,
          rx: 15,
          ry: 15,
          fill: accent,
        }),
        fabricObject("i-text", {
          name: "Badge Text",
          text: badge,
          left: w / 2,
          top: 154,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 10,
          fontWeight: "bold",
          charSpacing: 120,
          textAlign: "center",
          fill: "#ffffff",
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Eyebrow Text",
          text: tpl.eyebrow,
          left: w / 2,
          top: 212,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 12,
          fontWeight: "bold",
          charSpacing: 140,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: w / 2,
          top: 262,
          originX: "center",
          fontFamily: "Fraunces",
          fontSize: 38,
          fontWeight: "bold",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: w / 2,
          top: 342,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 16,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Divider Line",
          left: w / 2 - 80,
          top: 406,
          x1: 0,
          y1: 0,
          x2: 160,
          y2: 0,
          stroke: accentLight,
          strokeWidth: 2,
        }),
        fabricObject("i-text", {
          name: "Event Details",
          text: tpl.details,
          left: w / 2,
          top: 434,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 12,
          fontWeight: "bold",
          charSpacing: 70,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Venue Footer",
          text: tpl.footer,
          left: w / 2,
          top: 486,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 10,
          charSpacing: 80,
          textAlign: "center",
          fill: ink,
          editable: true,
        })
      );
      break;
    }

    case "botanical-corner": {
      objects.push(
        fabricObject("circle", {
          name: "Botanical Wash Top",
          left: -46,
          top: -46,
          radius: 96,
          fill: accentLight,
          opacity: 0.75,
        }),
        fabricObject("circle", {
          name: "Botanical Wash Bottom",
          left: w - 134,
          top: h - 134,
          radius: 106,
          fill: accentLight,
          opacity: 0.75,
        }),
        fabricObject("rect", {
          name: "Outer Frame",
          left: 24,
          top: 24,
          width: w - 48,
          height: h - 48,
          fill: "rgba(0,0,0,0)",
          stroke: accent,
          strokeWidth: 2,
          rx: 8,
          ry: 8,
        }),
        fabricObject("rect", {
          name: "Inner Mat",
          left: 40,
          top: 40,
          width: w - 80,
          height: h - 80,
          fill: surface,
          opacity: 0.85,
          stroke: accentLight,
          strokeWidth: 1,
          rx: 6,
          ry: 6,
        }),
        fabricObject("i-text", {
          name: "Badge Label",
          text: badge,
          left: w / 2,
          top: 132,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 10,
          fontWeight: "bold",
          charSpacing: 190,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Eyebrow Text",
          text: tpl.eyebrow,
          left: w / 2,
          top: 186,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 11,
          charSpacing: 120,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: w / 2,
          top: 256,
          originX: "center",
          fontFamily: "Playfair Display",
          fontSize: 38,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: w / 2,
          top: 334,
          originX: "center",
          fontFamily: "Fraunces",
          fontSize: 17,
          fontStyle: "italic",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Divider Line",
          left: w / 2 - 50,
          top: 396,
          x1: 0,
          y1: 0,
          x2: 100,
          y2: 0,
          stroke: accent,
          strokeWidth: 2,
        }),
        fabricObject("i-text", {
          name: "Event Details",
          text: tpl.details,
          left: w / 2,
          top: 432,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 12,
          fontWeight: "bold",
          charSpacing: 80,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Venue Footer",
          text: tpl.footer,
          left: w / 2,
          top: 486,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 10,
          charSpacing: 70,
          textAlign: "center",
          fill: ink,
          editable: true,
        })
      );
      break;
    }

    case "midnight-gala": {
      const stars: Array<[number, number, number]> = [
        [88, 92, 2.5],
        [140, 128, 1.8],
        [374, 108, 2.5],
        [412, 162, 1.8],
        [102, 560, 2],
        [390, 588, 2.4],
      ];
      for (const [sx, sy, sr] of stars) {
        objects.push(
          fabricObject("circle", {
            name: "Starlight",
            left: sx,
            top: sy,
            radius: sr,
            fill: accent,
            opacity: 0.85,
          })
        );
      }
      objects.push(
        fabricObject("rect", {
          name: "Outer Gold Frame",
          left: 24,
          top: 24,
          width: w - 48,
          height: h - 48,
          fill: "rgba(0,0,0,0)",
          stroke: accent,
          strokeWidth: 1.5,
        }),
        fabricObject("rect", {
          name: "Inner Panel",
          left: 40,
          top: 40,
          width: w - 80,
          height: h - 80,
          fill: surface,
          opacity: 0.55,
          stroke: accentLight,
          strokeWidth: 1,
        }),
        fabricObject("rect", {
          name: "Diamond Crest",
          left: w / 2,
          top: 132,
          originX: "center",
          originY: "center",
          width: 24,
          height: 24,
          angle: 45,
          fill: accent,
        }),
        fabricObject("i-text", {
          name: "Eyebrow Text",
          text: tpl.eyebrow,
          left: w / 2,
          top: 186,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 11,
          charSpacing: 160,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: w / 2,
          top: 254,
          originX: "center",
          fontFamily: "Cinzel",
          fontSize: 36,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: w / 2,
          top: 334,
          originX: "center",
          fontFamily: "Playfair Display",
          fontSize: 16,
          fontStyle: "italic",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Gold Rule",
          left: w / 2 - 70,
          top: 398,
          x1: 0,
          y1: 0,
          x2: 140,
          y2: 0,
          stroke: accent,
          strokeWidth: 1.5,
        }),
        fabricObject("i-text", {
          name: "Event Details",
          text: tpl.details,
          left: w / 2,
          top: 432,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 12,
          charSpacing: 90,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Venue Footer",
          text: tpl.footer,
          left: w / 2,
          top: 500,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 10,
          charSpacing: 120,
          textAlign: "center",
          fill: ink,
          editable: true,
        })
      );
      break;
    }

    case "landscape-exec": {
      objects.push(
        fabricObject("rect", {
          name: "Brand Spine Panel",
          left: 0,
          top: 0,
          width: 235,
          height: h,
          fill: surface,
        }),
        fabricObject("rect", {
          name: "Gold Edge Line",
          left: 235,
          top: 0,
          width: 5,
          height: h,
          fill: accent,
        }),
        fabricObject("circle", {
          name: "Monogram Ring",
          left: 69,
          top: 112,
          radius: 48,
          fill: "rgba(0,0,0,0)",
          stroke: accent,
          strokeWidth: 2,
        }),
        fabricObject("i-text", {
          name: "Monogram",
          text: badge,
          left: 117,
          top: 142,
          originX: "center",
          fontFamily: "Cinzel",
          fontSize: 28,
          fontWeight: "bold",
          textAlign: "center",
          fill: "#ffffff",
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Brand Submark",
          text: "ATELIER STUDIO",
          left: 117,
          top: 244,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 10,
          charSpacing: 180,
          textAlign: "center",
          fill: accentLight,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Role Eyebrow",
          text: tpl.eyebrow,
          left: 284,
          top: 86,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 11,
          fontWeight: "bold",
          charSpacing: 140,
          textAlign: "left",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Full Name",
          text: tpl.headline,
          left: 284,
          top: 116,
          originX: "left",
          fontFamily: "Playfair Display",
          fontSize: 36,
          fontWeight: "bold",
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Company Title",
          text: tpl.subheading,
          left: 284,
          top: 170,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 15,
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Contact Divider",
          left: 284,
          top: 224,
          x1: 0,
          y1: 0,
          x2: 340,
          y2: 0,
          stroke: accentLight,
          strokeWidth: 2,
        }),
        fabricObject("i-text", {
          name: "Contact Details",
          text: tpl.details,
          left: 284,
          top: 252,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 13,
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Location Footer",
          text: tpl.footer,
          left: 284,
          top: 292,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 11,
          fontWeight: "bold",
          charSpacing: 90,
          textAlign: "left",
          fill: accent,
          editable: true,
        })
      );
      break;
    }

    case "landscape-vip": {
      objects.push(
        fabricObject("rect", {
          name: "Top Accent Ribbon",
          left: 0,
          top: 0,
          width: w,
          height: 12,
          fill: accent,
        }),
        fabricObject("rect", {
          name: "Credential Border",
          left: 24,
          top: 32,
          width: w - 48,
          height: h - 56,
          rx: 14,
          ry: 14,
          fill: surface,
          stroke: accent,
          strokeWidth: 1.5,
        }),
        fabricObject("rect", {
          name: "VIP Pill",
          left: 52,
          top: 62,
          width: 158,
          height: 30,
          rx: 15,
          ry: 15,
          fill: accent,
        }),
        fabricObject("i-text", {
          name: "VIP Badge",
          text: badge,
          left: 131,
          top: 70,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 10,
          fontWeight: "bold",
          charSpacing: 110,
          textAlign: "center",
          fill: "#111827",
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Eyebrow Text",
          text: tpl.eyebrow,
          left: 230,
          top: 70,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 11,
          charSpacing: 130,
          textAlign: "left",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Event Title",
          text: tpl.headline,
          left: 52,
          top: 128,
          originX: "left",
          fontFamily: "Playfair Display",
          fontSize: 42,
          fontWeight: "bold",
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Pass Subtitle",
          text: tpl.subheading,
          left: 52,
          top: 192,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 16,
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Ticket Perforation",
          left: 52,
          top: 258,
          x1: 0,
          y1: 0,
          x2: w - 104,
          y2: 0,
          stroke: accent,
          strokeWidth: 1.5,
          strokeDashArray: [6, 6],
        }),
        fabricObject("i-text", {
          name: "Credential Code",
          text: tpl.details,
          left: 52,
          top: 282,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 13,
          fontWeight: "bold",
          charSpacing: 80,
          textAlign: "left",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Check-in Note",
          text: tpl.footer,
          left: 52,
          top: 316,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 10,
          charSpacing: 90,
          textAlign: "left",
          fill: ink,
          editable: true,
        })
      );
      break;
    }

    case "square-swiss": {
      objects.push(
        fabricObject("rect", {
          name: "Header Band",
          left: 0,
          top: 0,
          width: w,
          height: 112,
          fill: surface,
        }),
        fabricObject("i-text", {
          name: "Top Eyebrow",
          text: tpl.eyebrow,
          left: 44,
          top: 48,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 12,
          fontWeight: "bold",
          charSpacing: 160,
          textAlign: "left",
          fill: "#ffffff",
          editable: true,
        }),
        fabricObject("rect", {
          name: "Edition Pill",
          left: w - 178,
          top: 40,
          width: 134,
          height: 30,
          rx: 15,
          ry: 15,
          fill: accent,
        }),
        fabricObject("i-text", {
          name: "Edition Label",
          text: badge,
          left: w - 111,
          top: 48,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 10,
          fontWeight: "bold",
          charSpacing: 100,
          textAlign: "center",
          fill: "#ffffff",
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: 44,
          top: 172,
          originX: "left",
          fontFamily: "Fraunces",
          fontSize: 48,
          fontWeight: "bold",
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: 44,
          top: 254,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 20,
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Swiss Grid Rule",
          left: 44,
          top: 344,
          x1: 0,
          y1: 0,
          x2: w - 88,
          y2: 0,
          stroke: accent,
          strokeWidth: 3,
        }),
        fabricObject("rect", {
          name: "Detail Mat",
          left: 44,
          top: 384,
          width: w - 88,
          height: 118,
          rx: 18,
          ry: 18,
          fill: accentLight,
          opacity: 0.75,
        }),
        fabricObject("i-text", {
          name: "Details",
          text: tpl.details,
          left: 72,
          top: 416,
          originX: "left",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 14,
          fontWeight: "bold",
          charSpacing: 70,
          textAlign: "left",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Footer",
          text: tpl.footer,
          left: 72,
          top: 454,
          originX: "left",
          fontFamily: "DM Sans",
          fontSize: 12,
          charSpacing: 90,
          textAlign: "left",
          fill: accent,
          editable: true,
        })
      );
      break;
    }

    case "square-gratitude": {
      objects.push(
        fabricObject("rect", {
          name: "Inner Card Mat",
          left: 44,
          top: 44,
          width: w - 88,
          height: h - 88,
          rx: 20,
          ry: 20,
          fill: surface,
          stroke: accentLight,
          strokeWidth: 2,
        }),
        fabricObject("circle", {
          name: "Wax Seal Halo",
          left: w / 2 - 34,
          top: 94,
          radius: 34,
          fill: accentLight,
        }),
        fabricObject("rect", {
          name: "Pill Badge",
          left: w / 2 - 84,
          top: 114,
          width: 168,
          height: 28,
          rx: 14,
          ry: 14,
          fill: accent,
        }),
        fabricObject("i-text", {
          name: "Badge Label",
          text: badge,
          left: w / 2,
          top: 121,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 10,
          fontWeight: "bold",
          charSpacing: 110,
          textAlign: "center",
          fill: "#ffffff",
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Eyebrow",
          text: tpl.eyebrow,
          left: w / 2,
          top: 196,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 11,
          charSpacing: 140,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: w / 2,
          top: 238,
          originX: "center",
          fontFamily: "Playfair Display",
          fontSize: 48,
          fontWeight: "bold",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: w / 2,
          top: 320,
          originX: "center",
          fontFamily: "Playfair Display",
          fontSize: 18,
          fontStyle: "italic",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Divider",
          left: w / 2 - 60,
          top: 386,
          x1: 0,
          y1: 0,
          x2: 120,
          y2: 0,
          stroke: accent,
          strokeWidth: 2,
        }),
        fabricObject("i-text", {
          name: "Details",
          text: tpl.details,
          left: w / 2,
          top: 416,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 12,
          fontWeight: "bold",
          charSpacing: 80,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Footer",
          text: tpl.footer,
          left: w / 2,
          top: 462,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 10,
          charSpacing: 90,
          textAlign: "center",
          fill: ink,
          editable: true,
        })
      );
      break;
    }

    case "story-poster": {
      objects.push(
        fabricObject("circle", {
          name: "Ambient Story Glow",
          left: w / 2 - 170,
          top: 170,
          radius: 170,
          fill: accentLight,
          opacity: 0.55,
        }),
        fabricObject("rect", {
          name: "Outer Frame",
          left: 26,
          top: 28,
          width: w - 52,
          height: h - 56,
          rx: 28,
          ry: 28,
          fill: "rgba(0,0,0,0)",
          stroke: accent,
          strokeWidth: 2,
        }),
        fabricObject("i-text", {
          name: "Eyebrow Text",
          text: tpl.eyebrow,
          left: w / 2,
          top: 136,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 13,
          fontWeight: "bold",
          charSpacing: 180,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Headline",
          text: tpl.headline,
          left: w / 2,
          top: 286,
          originX: "center",
          fontFamily: "Cinzel",
          fontSize: 52,
          fontWeight: "bold",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Subheading",
          text: tpl.subheading,
          left: w / 2,
          top: 392,
          originX: "center",
          fontFamily: "Playfair Display",
          fontSize: 20,
          fontStyle: "italic",
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("line", {
          name: "Divider",
          left: w / 2 - 70,
          top: 486,
          x1: 0,
          y1: 0,
          x2: 140,
          y2: 0,
          stroke: accent,
          strokeWidth: 2,
        }),
        fabricObject("i-text", {
          name: "Event Details",
          text: tpl.details,
          left: w / 2,
          top: 536,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 14,
          fontWeight: "bold",
          charSpacing: 90,
          textAlign: "center",
          fill: ink,
          editable: true,
        }),
        fabricObject("i-text", {
          name: "Venue Footer",
          text: tpl.footer,
          left: w / 2,
          top: 590,
          originX: "center",
          fontFamily: "DM Sans",
          fontSize: 12,
          charSpacing: 90,
          textAlign: "center",
          fill: accent,
          editable: true,
        }),
        fabricObject("rect", {
          name: "RSVP Pill CTA",
          left: w / 2 - 110,
          top: 748,
          width: 220,
          height: 46,
          rx: 23,
          ry: 23,
          fill: accent,
        }),
        fabricObject("i-text", {
          name: "RSVP Label",
          text: badge,
          left: w / 2,
          top: 763,
          originX: "center",
          fontFamily: "Plus Jakarta Sans",
          fontSize: 13,
          fontWeight: "bold",
          charSpacing: 140,
          textAlign: "center",
          fill: "#111827",
          editable: true,
        })
      );
      break;
    }
  }

  return { version: "5.3.1", objects, background };
}

export function makeTemplateThumbnail(tpl: StarterTemplateSeed): string {
  const w = tpl.width || DEFAULT_TEMPLATE_WIDTH;
  const h = tpl.height || DEFAULT_TEMPLATE_HEIGHT;
  const bg = escapeXml(tpl.background);
  const surface = escapeXml(tpl.surface || "#ffffff");
  const ink = escapeXml(tpl.ink);
  const accent = escapeXml(tpl.accent);
  const accentLight = escapeXml(tpl.accent_light);
  const badge = escapeXml(tpl.badge || "ATELIER");
  const eyebrow = escapeXml(tpl.eyebrow);
  const headline = escapeXml(tpl.headline);
  const subheading = escapeXml(tpl.subheading);
  const details = escapeXml(tpl.details);
  const footer = escapeXml(tpl.footer);

  let body = "";

  switch (tpl.layout) {
    case "arch-luxury":
      body = `
<rect x="24" y="24" width="${w - 48}" height="${h - 48}" rx="2" fill="none" stroke="${accent}" stroke-width="1.5"/>
<rect x="56" y="56" width="${w - 112}" height="${h - 112}" rx="194" fill="${surface}" stroke="${accentLight}" stroke-width="2"/>
<circle cx="${w / 2}" cy="124" r="28" fill="${accentLight}"/>
<text x="${w / 2}" y="129" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="14" font-weight="bold" letter-spacing="1.5">${badge}</text>
<text x="${w / 2}" y="206" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="11" letter-spacing="2">${eyebrow}</text>
<line x1="${w / 2 - 58}" y1="226" x2="${w / 2 + 58}" y2="226" stroke="${accent}" stroke-width="1.5"/>
<text x="${w / 2}" y="302" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="38">${headline}</text>
<text x="${w / 2}" y="358" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-style="italic" font-size="16">${subheading}</text>
<rect x="${w / 2 - 135}" y="422" width="270" height="36" rx="18" fill="${accentLight}" opacity="0.7"/>
<text x="${w / 2}" y="444" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="11" font-weight="bold" letter-spacing="1">${details}</text>
<text x="${w / 2}" y="510" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="10" letter-spacing="1.2">${footer}</text>`;
      break;

    case "split-editorial":
      body = `
<rect x="0" y="0" width="146" height="${h}" fill="${surface}"/>
<rect x="146" y="0" width="6" height="${h}" fill="${accent}"/>
<circle cx="73" cy="104" r="32" fill="${accent}"/>
<text x="73" y="109" text-anchor="middle" fill="#ffffff" font-family="Georgia,serif" font-size="14" font-weight="bold">${badge}</text>
<text x="73" y="${h - 76}" text-anchor="middle" fill="${accentLight}" font-family="sans-serif" font-size="10" letter-spacing="2">${escapeXml(tpl.category.toUpperCase())}</text>
<text x="184" y="170" fill="${accent}" font-family="sans-serif" font-size="11" letter-spacing="1.8">${eyebrow}</text>
<text x="184" y="236" fill="${ink}" font-family="Georgia,serif" font-size="34" font-weight="bold">${headline}</text>
<line x1="184" y1="282" x2="280" y2="282" stroke="${accent}" stroke-width="3"/>
<text x="184" y="336" fill="${ink}" font-family="sans-serif" font-size="15">${subheading}</text>
<text x="184" y="444" fill="${accent}" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="1">${details}</text>
<text x="184" y="484" fill="${ink}" font-family="sans-serif" font-size="11">${footer}</text>`;
      break;

    case "confetti-pop":
      body = `
<circle cx="80" cy="84" r="12" fill="${accent}" opacity="0.85"/>
<circle cx="131" cy="59" r="7" fill="${accentLight}" opacity="0.85"/>
<circle cx="432" cy="100" r="14" fill="${accentLight}" opacity="0.85"/>
<circle cx="396" cy="136" r="6" fill="${accent}" opacity="0.85"/>
<circle cx="101" cy="581" r="15" fill="${accentLight}" opacity="0.85"/>
<circle cx="427" cy="621" r="11" fill="${accent}" opacity="0.85"/>
<rect x="42" y="96" width="${w - 84}" height="${h - 192}" rx="28" fill="${surface}" stroke="${accentLight}" stroke-width="3"/>
<rect x="${w / 2 - 86}" y="146" width="172" height="30" rx="15" fill="${accent}"/>
<text x="${w / 2}" y="165" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="1.5">${badge}</text>
<text x="${w / 2}" y="226" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="2">${eyebrow}</text>
<text x="${w / 2}" y="298" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="38" font-weight="bold">${headline}</text>
<text x="${w / 2}" y="358" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="16">${subheading}</text>
<line x1="${w / 2 - 80}" y1="406" x2="${w / 2 + 80}" y2="406" stroke="${accentLight}" stroke-width="2"/>
<text x="${w / 2}" y="446" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="1">${details}</text>
<text x="${w / 2}" y="498" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="10" letter-spacing="1.2">${footer}</text>`;
      break;

    case "botanical-corner":
      body = `
<circle cx="50" cy="50" r="96" fill="${accentLight}" opacity="0.75"/>
<circle cx="${w - 28}" cy="${h - 28}" r="106" fill="${accentLight}" opacity="0.75"/>
<rect x="24" y="24" width="${w - 48}" height="${h - 48}" rx="8" fill="none" stroke="${accent}" stroke-width="2"/>
<rect x="40" y="40" width="${w - 80}" height="${h - 80}" rx="6" fill="${surface}" opacity="0.85" stroke="${accentLight}" stroke-width="1"/>
<text x="${w / 2}" y="144" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="2.2">${badge}</text>
<text x="${w / 2}" y="198" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="11" letter-spacing="1.8">${eyebrow}</text>
<text x="${w / 2}" y="292" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="38">${headline}</text>
<text x="${w / 2}" y="352" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-style="italic" font-size="17">${subheading}</text>
<line x1="${w / 2 - 50}" y1="396" x2="${w / 2 + 50}" y2="396" stroke="${accent}" stroke-width="2"/>
<text x="${w / 2}" y="446" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="1">${details}</text>
<text x="${w / 2}" y="498" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="10" letter-spacing="1">${footer}</text>`;
      break;

    case "midnight-gala":
      body = `
<circle cx="90" cy="94" r="2.5" fill="${accent}"/><circle cx="142" cy="130" r="2" fill="${accent}"/>
<circle cx="376" cy="110" r="2.5" fill="${accent}"/><circle cx="414" cy="164" r="2" fill="${accent}"/>
<rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="${accent}" stroke-width="1.5"/>
<rect x="40" y="40" width="${w - 80}" height="${h - 80}" fill="${surface}" opacity="0.55" stroke="${accentLight}" stroke-width="1"/>
<rect x="${w / 2 - 12}" y="120" width="24" height="24" transform="rotate(45 ${w / 2} 132)" fill="${accent}"/>
<text x="${w / 2}" y="198" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="11" letter-spacing="2">${eyebrow}</text>
<text x="${w / 2}" y="290" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="36">${headline}</text>
<text x="${w / 2}" y="352" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-style="italic" font-size="16">${subheading}</text>
<line x1="${w / 2 - 70}" y1="398" x2="${w / 2 + 70}" y2="398" stroke="${accent}" stroke-width="1.5"/>
<text x="${w / 2}" y="446" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="12" letter-spacing="1.2">${details}</text>
<text x="${w / 2}" y="512" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="10" letter-spacing="1.6">${footer}</text>`;
      break;

    case "landscape-exec":
      body = `
<rect x="0" y="0" width="235" height="${h}" fill="${surface}"/>
<rect x="235" y="0" width="5" height="${h}" fill="${accent}"/>
<circle cx="117" cy="160" r="48" fill="none" stroke="${accent}" stroke-width="2"/>
<text x="117" y="170" text-anchor="middle" fill="#ffffff" font-family="Georgia,serif" font-size="28" font-weight="bold">${badge}</text>
<text x="117" y="256" text-anchor="middle" fill="${accentLight}" font-family="sans-serif" font-size="10" letter-spacing="2">ATELIER STUDIO</text>
<text x="284" y="98" fill="${accent}" font-family="sans-serif" font-size="11" font-weight="bold" letter-spacing="1.8">${eyebrow}</text>
<text x="284" y="150" fill="${ink}" font-family="Georgia,serif" font-size="36" font-weight="bold">${headline}</text>
<text x="284" y="186" fill="${ink}" font-family="sans-serif" font-size="15">${subheading}</text>
<line x1="284" y1="224" x2="624" y2="224" stroke="${accentLight}" stroke-width="2"/>
<text x="284" y="266" fill="${ink}" font-family="sans-serif" font-size="13">${details}</text>
<text x="284" y="304" fill="${accent}" font-family="sans-serif" font-size="11" font-weight="bold" letter-spacing="1.2">${footer}</text>`;
      break;

    case "landscape-vip":
      body = `
<rect x="0" y="0" width="${w}" height="12" fill="${accent}"/>
<rect x="24" y="32" width="${w - 48}" height="${h - 56}" rx="14" fill="${surface}" stroke="${accent}" stroke-width="1.5"/>
<rect x="52" y="62" width="158" height="30" rx="15" fill="${accent}"/>
<text x="131" y="81" text-anchor="middle" fill="#111827" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="1.5">${badge}</text>
<text x="230" y="81" fill="${accent}" font-family="sans-serif" font-size="11" letter-spacing="1.8">${eyebrow}</text>
<text x="52" y="168" fill="${ink}" font-family="Georgia,serif" font-size="42" font-weight="bold">${headline}</text>
<text x="52" y="208" fill="${ink}" font-family="sans-serif" font-size="16">${subheading}</text>
<line x1="52" y1="258" x2="${w - 52}" y2="258" stroke="${accent}" stroke-width="1.5" stroke-dasharray="6 6"/>
<text x="52" y="295" fill="${accent}" font-family="sans-serif" font-size="13" font-weight="bold" letter-spacing="1">${details}</text>
<text x="52" y="328" fill="${ink}" font-family="sans-serif" font-size="10" letter-spacing="1.2">${footer}</text>`;
      break;

    case "square-swiss":
      body = `
<rect x="0" y="0" width="${w}" height="112" fill="${surface}"/>
<text x="44" y="60" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="2">${eyebrow}</text>
<rect x="${w - 178}" y="40" width="134" height="30" rx="15" fill="${accent}"/>
<text x="${w - 111}" y="59" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="1.2">${badge}</text>
<text x="44" y="218" fill="${ink}" font-family="Georgia,serif" font-size="46" font-weight="bold">${headline}</text>
<text x="44" y="274" fill="${ink}" font-family="sans-serif" font-size="20">${subheading}</text>
<line x1="44" y1="344" x2="${w - 44}" y2="344" stroke="${accent}" stroke-width="3"/>
<rect x="44" y="384" width="${w - 88}" height="118" rx="18" fill="${accentLight}" opacity="0.75"/>
<text x="72" y="432" fill="${ink}" font-family="sans-serif" font-size="14" font-weight="bold" letter-spacing="1">${details}</text>
<text x="72" y="468" fill="${accent}" font-family="sans-serif" font-size="12" letter-spacing="1.2">${footer}</text>`;
      break;

    case "square-gratitude":
      body = `
<rect x="44" y="44" width="${w - 88}" height="${h - 88}" rx="20" fill="${surface}" stroke="${accentLight}" stroke-width="2"/>
<circle cx="${w / 2}" cy="128" r="34" fill="${accentLight}"/>
<rect x="${w / 2 - 84}" y="114" width="168" height="28" rx="14" fill="${accent}"/>
<text x="${w / 2}" y="132" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="10" font-weight="bold" letter-spacing="1.4">${badge}</text>
<text x="${w / 2}" y="208" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="11" letter-spacing="1.8">${eyebrow}</text>
<text x="${w / 2}" y="286" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="48" font-weight="bold">${headline}</text>
<text x="${w / 2}" y="338" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-style="italic" font-size="18">${subheading}</text>
<line x1="${w / 2 - 60}" y1="386" x2="${w / 2 + 60}" y2="386" stroke="${accent}" stroke-width="2"/>
<text x="${w / 2}" y="430" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="12" font-weight="bold" letter-spacing="1">${details}</text>
<text x="${w / 2}" y="474" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="10" letter-spacing="1.2">${footer}</text>`;
      break;

    case "story-poster":
      body = `
<circle cx="${w / 2}" cy="340" r="170" fill="${accentLight}" opacity="0.55"/>
<rect x="26" y="28" width="${w - 52}" height="${h - 56}" rx="28" fill="none" stroke="${accent}" stroke-width="2"/>
<text x="${w / 2}" y="150" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="13" font-weight="bold" letter-spacing="2.2">${eyebrow}</text>
<text x="${w / 2}" y="338" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="52" font-weight="bold">${headline}</text>
<text x="${w / 2}" y="414" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-style="italic" font-size="20">${subheading}</text>
<line x1="${w / 2 - 70}" y1="486" x2="${w / 2 + 70}" y2="486" stroke="${accent}" stroke-width="2"/>
<text x="${w / 2}" y="552" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="14" font-weight="bold" letter-spacing="1.2">${details}</text>
<text x="${w / 2}" y="604" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="12" letter-spacing="1.2">${footer}</text>
<rect x="${w / 2 - 110}" y="748" width="220" height="46" rx="23" fill="${accent}"/>
<text x="${w / 2}" y="776" text-anchor="middle" fill="#111827" font-family="sans-serif" font-size="13" font-weight="bold" letter-spacing="1.8">${badge}</text>`;
      break;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
