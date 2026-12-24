export const SOLID_SWATCHES = [
  "#FAF6F0",
  "#FFFFFF",
  "#F5EFE6",
  "#FBF5F0",
  "#F4F8F3",
  "#F2F6F3",
  "#FDF4F5",
  "#F5F4FB",
  "#222139",
  "#1C1917",
  "#1E293B",
  "#B45309",
  "#9F1239",
  "#0F766E",
  "#8B5CF6",
  "#E28191",
  "#C28E5C",
  "#79A9A0",
];

export const GRADIENT_PRESETS = [
  { name: "Warm Linen", c1: "#FAF6F0", c2: "#F0DFC8", angle: 135 },
  { name: "Rosewater Dawn", c1: "#FFF1F2", c2: "#FCE7F3", angle: 135 },
  { name: "Botanical Mist", c1: "#ECFDF5", c2: "#D1FAE5", angle: 135 },
  { name: "Amber Dusk", c1: "#FDE68A", c2: "#F59E0B", angle: 145 },
  { name: "Twilight Ink", c1: "#1E1B4B", c2: "#3B0764", angle: 135 },
  { name: "Midnight Pine", c1: "#0F172A", c2: "#134E4A", angle: 145 },
];

export interface VectorElementPreset {
  id: string;
  name: string;
  category: "basic" | "decorative" | "wedding" | "birthday" | "business";
  svgPath: string;
  fill: string;
}

export const VECTOR_ELEMENTS: VectorElementPreset[] = [
  {
    id: "heart",
    name: "Heart",
    category: "wedding",
    svgPath: "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z",
    fill: "#be123c",
  },
  {
    id: "star",
    name: "Star",
    category: "birthday",
    svgPath: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
    fill: "#d97706",
  },
  {
    id: "sparkle",
    name: "Sparkle",
    category: "decorative",
    svgPath: "M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z",
    fill: "#b45309",
  },
  {
    id: "diamond",
    name: "Diamond",
    category: "wedding",
    svgPath: "M12 2L22 12L12 22L2 12Z",
    fill: "#0f766e",
  },
  {
    id: "seal",
    name: "Wax Seal",
    category: "business",
    svgPath: "M12 2l2.4 1.9 3.1-.4.9 3 2.8 1.5-.8 3 1.3 2.8-2.4 1.9-.4 3.1-3 .9-1.5 2.8-3-.8L8.6 23l-1.9-2.4-3.1-.4-.9-3L-.1 15.7l.8-3L-.6 9.9 1.8 8l.4-3.1 3-.9L6.7 1.2l3 .8L12 2z",
    fill: "#9f1239",
  },
  {
    id: "crown",
    name: "Crown",
    category: "birthday",
    svgPath: "M3 18L1 7l5.5 4L12 4l5.5 7L23 7l-2 11H3zm2 2h14v2H5v-2z",
    fill: "#b45309",
  },
  {
    id: "leaf",
    name: "Botanical",
    category: "wedding",
    svgPath: "M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z",
    fill: "#3f624d",
  },
  {
    id: "ribbon",
    name: "Shield Badge",
    category: "business",
    svgPath: "M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z",
    fill: "#1e293b",
  },
  {
    id: "arch",
    name: "Minimal Arch",
    category: "decorative",
    svgPath: "M5 22V11a7 7 0 0 1 14 0v11h-2V11a5 5 0 0 0-10 0v11H5z",
    fill: "#a67c52",
  },
  {
    id: "hex",
    name: "Hexagon",
    category: "basic",
    svgPath: "M12 2l9 5v10l-9 5-9-5V7l9-5z",
    fill: "#4f46e5",
  },
  {
    id: "moon",
    name: "Crescent",
    category: "decorative",
    svgPath: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
    fill: "#6366f1",
  },
  {
    id: "check-badge",
    name: "Bookmark",
    category: "business",
    svgPath: "M6 2h12a2 2 0 0 1 2 2v18l-8-4-8 4V4a2 2 0 0 1 2-2z",
    fill: "#0f766e",
  },
];

export interface BorderFramePreset {
  id: string;
  label: string;
  inset: number;
  strokeWidth: number;
  dash?: number[];
  rx: number;
  double?: boolean;
}

export const FRAME_PRESETS: BorderFramePreset[] = [
  { id: "classic", label: "Classic Hairline", inset: 22, strokeWidth: 2, rx: 2 },
  { id: "double", label: "Double Atelier", inset: 20, strokeWidth: 2, rx: 2, double: true },
  { id: "bold", label: "Gallery Bold", inset: 16, strokeWidth: 8, rx: 4 },
  { id: "rounded", label: "Soft Rounded", inset: 22, strokeWidth: 3, rx: 32 },
  { id: "dashed", label: "Stitched Dash", inset: 24, strokeWidth: 2, dash: [8, 6], rx: 6 },
  { id: "minimal", label: "Tight Margin", inset: 12, strokeWidth: 1.5, rx: 0 },
];
