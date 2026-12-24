export const DEFAULT_TEMPLATE_WIDTH = 500;
export const DEFAULT_TEMPLATE_HEIGHT = 700;

export interface StarterTemplateSeed {
  name: string;
  category: string;
  description: string;
  background: string;
  ink: string;
  accent: string;
  accent_light: string;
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
    description: "A romantic garden wedding invitation with botanical accents and editable event details.",
    background: "#fbf5f0",
    ink: "#493846",
    accent: "#bd829a",
    accent_light: "#ead6dc",
    eyebrow: "TOGETHER WITH THEIR FAMILIES",
    headline: "Eternal Bloom",
    subheading: "request the pleasure of your company",
    details: "SATURDAY  |  JUNE 14  |  4:30 PM",
    footer: "THE GARDEN AT WILLOW CREEK",
  },
  {
    name: "Modern Romance",
    category: "Wedding",
    description: "A refined contemporary wedding announcement with a soft lavender palette and editable typography.",
    background: "#f8f6f1",
    ink: "#34313d",
    accent: "#987da9",
    accent_light: "#d9cfe0",
    eyebrow: "A CELEBRATION OF LOVE",
    headline: "Modern Romance",
    subheading: "Avery Rose  &  Jordan Lee",
    details: "OCTOBER 03  |  5:00 PM",
    footer: "THE GLASSHOUSE  ·  NEW YORK",
  },
  {
    name: "Confetti Party",
    category: "Birthday",
    description: "A joyful birthday invitation with celebratory colors and easy-to-personalize party details.",
    background: "#fff8f1",
    ink: "#483149",
    accent: "#e28191",
    accent_light: "#f5d2cb",
    eyebrow: "LET'S CELEBRATE",
    headline: "Confetti Party",
    subheading: "You're invited to a birthday bash!",
    details: "SUNDAY  |  JULY 20  |  2:00 PM",
    footer: "THE ROOFTOP CLUB  ·  RSVP BY JULY 10",
  },
  {
    name: "Pastel Wishes",
    category: "Birthday",
    description: "A fresh pastel birthday design made for an intimate brunch or afternoon celebration.",
    background: "#f5f8f5",
    ink: "#344a4b",
    accent: "#79a9a0",
    accent_light: "#d1e5dc",
    eyebrow: "MAKE A WISH",
    headline: "Pastel Wishes",
    subheading: "Come celebrate another trip around the sun",
    details: "AUGUST 09  |  1:30 PM",
    footer: "SUNROOM CAFE  ·  DOWNTOWN",
  },
  {
    name: "The Grand Opening",
    category: "Business",
    description: "A polished corporate invitation for a product launch, storefront opening, or VIP reception.",
    background: "#f7f4ed",
    ink: "#262c3c",
    accent: "#bb9860",
    accent_light: "#e8d9b8",
    eyebrow: "YOU'RE CORDIALLY INVITED",
    headline: "The Grand Opening",
    subheading: "Celebrate the opening of North & Co.",
    details: "THURSDAY  |  MAY 22  |  6:00 PM",
    footer: "48 MERCER STREET  ·  NEW YORK",
  },
  {
    name: "Creative Summit",
    category: "Business",
    description: "A modern event announcement tailored for conferences, workshops, and founder meetups.",
    background: "#f5f4fb",
    ink: "#30334c",
    accent: "#8277c5",
    accent_light: "#d9d5f1",
    eyebrow: "DESIGN  ·  IDEAS  ·  IMPACT",
    headline: "Creative Summit",
    subheading: "A day for the ideas shaping tomorrow",
    details: "WEDNESDAY  |  SEPTEMBER 17",
    footer: "THE FOUNDRY  ·  9:00 AM",
  },
  {
    name: "Midnight Social",
    category: "Events",
    description: "A dramatic midnight-toned evening invitation for a cocktail gala or formal social.",
    background: "#222139",
    ink: "#fff8ee",
    accent: "#d4a9cf",
    accent_light: "#494363",
    eyebrow: "AN EVENING UNDER THE STARS",
    headline: "Midnight Social",
    subheading: "An evening of music, cocktails & company",
    details: "FRIDAY  |  NOVEMBER 07  |  8:00 PM",
    footer: "ATELIER NOIR  ·  DRESS TO IMPRESS",
  },
  {
    name: "Summer Gathering",
    category: "Events",
    description: "A warm botanical invitation for a garden party, summer dinner, or outdoor gathering.",
    background: "#f4f8f3",
    ink: "#34433e",
    accent: "#779c80",
    accent_light: "#d8e6d5",
    eyebrow: "SUNSHINE, GOOD FOOD & GOOD COMPANY",
    headline: "Summer Gathering",
    subheading: "Join us for a relaxed garden soirée",
    details: "SATURDAY  |  JUNE 28  |  4:00 PM",
    footer: "THE MEADOW HOUSE  ·  RSVP BY JUNE 20",
  },
  {
    name: "Amber Atelier",
    category: "Wedding",
    description: "Warm archival paper tones with sculpted gold-amber framing for intimate evening vows.",
    background: "#faf4ec",
    ink: "#261c15",
    accent: "#b45309",
    accent_light: "#f0dcc4",
    eyebrow: "SAVE THE DATE",
    headline: "Amber Atelier",
    subheading: "Clara & Mateo invite you to celebrate",
    details: "SATURDAY  |  OCTOBER 18  |  5:30 PM",
    footer: "VILLA SOLANA  ·  NAPA VALLEY",
  },
  {
    name: "Terracotta Dinner",
    category: "Events",
    description: "Editorial supper club invitation framed in sunlit clay, deep espresso ink, and warm linen.",
    background: "#fbf1ea",
    ink: "#2d1a14",
    accent: "#c2410c",
    accent_light: "#f3d4c3",
    eyebrow: "CANDLELIT SUPPER CLUB",
    headline: "Harvest Table",
    subheading: "Five seasonal courses & natural wine",
    details: "FRIDAY  |  NOVEMBER 14  |  7:00 PM",
    footer: "COURTYARD STUDIO  ·  SEATING LIMITED",
  },
  {
    name: "Verbena Keynote",
    category: "Business",
    description: "Architectural summit pass combining deep forest ink, verbena sage accents, and crisp serif title.",
    background: "#f2f6f3",
    ink: "#1c2b24",
    accent: "#0f766e",
    accent_light: "#cce6e1",
    eyebrow: "ANNUAL DESIGN FORUM",
    headline: "Verbena 2027",
    subheading: "Craft, typography & spatial systems",
    details: "THURSDAY  |  MARCH 12  |  10:00 AM",
    footer: "THE CONSERVATORY  ·  VIP ACCESS",
  },
  {
    name: "Rosewater Toast",
    category: "Birthday",
    description: "Celebratory milestone card layered with soft blush orbs and refined engraved typography.",
    background: "#fdf4f5",
    ink: "#3b1c26",
    accent: "#be123c",
    accent_light: "#f9d6de",
    eyebrow: "CHEERS TO THIRTY",
    headline: "Rosewater Toast",
    subheading: "Champagne, vinyl & late-night desserts",
    details: "SATURDAY  |  APRIL 25  |  8:00 PM",
    footer: "MAISON LUNE  ·  BLACK TIE OPTIONAL",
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

export function makeTemplateCanvas(template: StarterTemplateSeed): Record<string, unknown> {
  const { ink, accent, accent_light: accentLight, background } = template;
  const dark = background === "#222139";

  const objects: Record<string, unknown>[] = [
    fabricObject("rect", {
      name: "Outer Frame",
      left: 22,
      top: 22,
      width: 456,
      height: 656,
      fill: "rgba(0,0,0,0)",
      stroke: accent,
      strokeWidth: 2,
      rx: 2,
      ry: 2,
      selectable: true,
    }),
    fabricObject("rect", {
      name: "Inner Frame",
      left: 34,
      top: 34,
      width: 432,
      height: 632,
      fill: "rgba(0,0,0,0)",
      stroke: accentLight,
      strokeWidth: 1,
      rx: 2,
      ry: 2,
      selectable: true,
    }),
    fabricObject("circle", {
      name: "Accent Orb Top",
      left: 62,
      top: 72,
      radius: 17,
      fill: accentLight,
      opacity: 0.85,
    }),
    fabricObject("circle", {
      name: "Accent Orb Bottom",
      left: 395,
      top: 570,
      radius: 23,
      fill: accentLight,
      opacity: 0.7,
    }),
    fabricObject("triangle", {
      name: "Geometric Accent",
      left: 404,
      top: 76,
      width: 30,
      height: 27,
      fill: accent,
      opacity: 0.72,
      angle: 12,
    }),
    fabricObject("line", {
      name: "Divider Line",
      left: 184,
      top: 239,
      x1: 0,
      y1: 0,
      x2: 132,
      y2: 0,
      stroke: accent,
      strokeWidth: 2,
    }),
    fabricObject("i-text", {
      name: "Eyebrow Text",
      text: template.eyebrow,
      left: 250,
      top: 192,
      originX: "center",
      fontFamily: "DM Sans",
      fontSize: 11,
      charSpacing: 150,
      textAlign: "center",
      fill: accent,
      editable: true,
    }),
    fabricObject("i-text", {
      name: "Headline",
      text: template.headline,
      left: 250,
      top: 275,
      originX: "center",
      fontFamily: "Playfair Display",
      fontSize: template.headline.length < 16 ? 38 : 31,
      fontWeight: "normal",
      textAlign: "center",
      fill: ink,
      editable: true,
    }),
    fabricObject("i-text", {
      name: "Subheading",
      text: template.subheading,
      left: 250,
      top: 352,
      originX: "center",
      fontFamily: "Playfair Display",
      fontSize: 17,
      textAlign: "center",
      fill: ink,
      editable: true,
    }),
    fabricObject("i-text", {
      name: "Event Details",
      text: template.details,
      left: 250,
      top: 430,
      originX: "center",
      fontFamily: "Plus Jakarta Sans",
      fontSize: 12,
      charSpacing: 80,
      textAlign: "center",
      fill: accent,
      editable: true,
    }),
    fabricObject("i-text", {
      name: "Venue Footer",
      text: template.footer,
      left: 250,
      top: 484,
      originX: "center",
      fontFamily: "Plus Jakarta Sans",
      fontSize: 10,
      charSpacing: 65,
      textAlign: "center",
      fill: ink,
      editable: true,
    }),
  ];

  if (dark) {
    objects.push(
      fabricObject("circle", { name: "Star 1", left: 118, top: 112, radius: 2, fill: "#fff8ee", opacity: 0.8 }),
      fabricObject("circle", { name: "Star 2", left: 350, top: 142, radius: 2, fill: "#fff8ee", opacity: 0.7 })
    );
  }

  return { version: "5.3.1", objects, background };
}

export function makeTemplateThumbnail(template: StarterTemplateSeed): string {
  const background = escapeXml(template.background);
  const ink = escapeXml(template.ink);
  const accent = escapeXml(template.accent);
  const accentLight = escapeXml(template.accent_light);
  const headline = escapeXml(template.headline);
  const eyebrow = escapeXml(template.eyebrow);
  const subheading = escapeXml(template.subheading);
  const details = escapeXml(template.details);
  const footer = escapeXml(template.footer);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${DEFAULT_TEMPLATE_WIDTH}" height="${DEFAULT_TEMPLATE_HEIGHT}" viewBox="0 0 ${DEFAULT_TEMPLATE_WIDTH} ${DEFAULT_TEMPLATE_HEIGHT}">
<rect width="500" height="700" fill="${background}"/>
<rect x="22" y="22" width="456" height="656" rx="2" fill="none" stroke="${accent}" stroke-width="2"/>
<rect x="34" y="34" width="432" height="632" rx="2" fill="none" stroke="${accentLight}" stroke-width="1"/>
<circle cx="79" cy="89" r="17" fill="${accentLight}" opacity=".85"/>
<circle cx="418" cy="593" r="23" fill="${accentLight}" opacity=".7"/>
<path d="M419 76l15 27h-30z" fill="${accent}" opacity=".72"/>
<text x="250" y="203" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="11" letter-spacing="2">${eyebrow}</text>
<line x1="184" y1="239" x2="316" y2="239" stroke="${accent}" stroke-width="2"/>
<text x="250" y="315" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="35">${headline}</text>
<text x="250" y="381" text-anchor="middle" fill="${ink}" font-family="Georgia,serif" font-size="17">${subheading}</text>
<text x="250" y="448" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="12" letter-spacing="1">${details}</text>
<text x="250" y="500" text-anchor="middle" fill="${ink}" font-family="sans-serif" font-size="10" letter-spacing="1">${footer}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
