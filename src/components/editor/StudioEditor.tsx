"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpToLine,
  Bold,
  Box,
  CheckCircle2,
  ChevronDown,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FlipHorizontal2,
  FlipVertical2,
  Frame,
  Group,
  Image as ImageIcon,
  Italic,
  Layers,
  LayoutGrid,
  Loader2,
  Minus,
  Palette,
  PenTool,
  Redo2,
  Search,
  Share2,
  Shapes,
  Sparkles,
  SwatchBook,
  Trash2,
  Type,
  Underline,
  Undo2,
  Ungroup,
  ZoomIn,
  ZoomOut,
  Minimize2,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Modal } from "@/components/ui/Modal";
import { Card3DStage, type CardFinish, type CardPose } from "@/components/ui/Card3DStage";
import { useToast } from "@/components/ui/ToastProvider";
import { LayersPanel, type LayerItem } from "./LayersPanel";
import {
  FRAME_PRESETS,
  GRADIENT_PRESETS,
  SOLID_SWATCHES,
  VECTOR_ELEMENTS,
  type BorderFramePreset,
} from "./editorPresets";
import { CARD_CATEGORIES, CANVAS_PRESETS, CURATED_BRAND_PALETTES, FONT_OPTIONS } from "@/lib/config";
import type { BrandKit, DesignDTO, TemplateDTO } from "@/types";
import { cn, sanitizeFilename } from "@/lib/utils";

type DrawerTab =
  | "templates"
  | "text"
  | "background"
  | "elements"
  | "images"
  | "borders"
  | "brand"
  | "layers";

type FabricModule = typeof import("fabric");
type FabricObject = import("fabric").fabric.Object;
type FabricCanvas = import("fabric").fabric.Canvas;

interface ActiveProps {
  type: string;
  name: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  angle: number;
  rx: number;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  underline?: boolean;
  textAlign?: string;
  charSpacing?: number;
  lineHeight?: number;
  isImage?: boolean;
  isText?: boolean;
  isGroup?: boolean;
  isMulti?: boolean;
}

const SERIALIZED_PROPS = [
  "name",
  "selectable",
  "evented",
  "lockMovementX",
  "lockMovementY",
  "isCardFrame",
];

function safeHex(value: unknown, fallback = "#1c1917"): string {
  if (typeof value !== "string" || !value.trim()) return fallback;
  if (/^#[0-9a-fA-F]{6}$/.test(value.trim())) return value.trim();
  if (/^#[0-9a-fA-F]{3}$/.test(value.trim())) {
    const c = value.trim().slice(1);
    return `#${c[0]}${c[0]}${c[1]}${c[1]}${c[2]}${c[2]}`;
  }
  return fallback;
}

const DRAWER_TABS: Array<{ id: DrawerTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "templates", label: "Templates", icon: LayoutGrid },
  { id: "text", label: "Text", icon: Type },
  { id: "background", label: "Canvas", icon: Palette },
  { id: "elements", label: "Shapes", icon: Shapes },
  { id: "images", label: "Images", icon: ImageIcon },
  { id: "borders", label: "Borders", icon: Frame },
  { id: "brand", label: "Styles", icon: SwatchBook },
  { id: "layers", label: "Layers", icon: Layers },
];

export function StudioEditor({
  workspaceName,
  brandKit,
  initialDesignId,
  initialDesignMeta,
  initialTitle,
  initialCategory,
  canvasWidth,
  canvasHeight,
  initialCanvasData,
  initialTemplates = [],
}: {
  workspaceName: string;
  brandKit: BrandKit;
  initialDesignId: number | null;
  initialDesignMeta: DesignDTO | null;
  initialTitle: string;
  initialCategory: string;
  canvasWidth: number;
  canvasHeight: number;
  initialCanvasData: Record<string, unknown> | null;
  initialTemplates?: TemplateDTO[];
}) {
  const { toast } = useToast();

  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricModule["fabric"] | null>(null);
  const canvasRef = useRef<FabricCanvas | null>(null);
  const historyRef = useRef<string[]>([]);
  const redoRef = useRef<string[]>([]);
  const isRestoringRef = useRef(false);
  const autoSaveTimerRef = useRef<number | null>(null);

  const [ready, setReady] = useState(false);
  const [designId, setDesignId] = useState<number | null>(initialDesignId);
  const [title, setTitle] = useState(initialTitle);
  const [category, setCategory] = useState(initialCategory || "General");
  const [docWidth, setDocWidth] = useState(canvasWidth);
  const [docHeight, setDocHeight] = useState(canvasHeight);
  const docWidthRef = useRef(canvasWidth);
  const docHeightRef = useRef(canvasHeight);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "dirty">("saved");
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [snapGuides, setSnapGuides] = useState(true);
  const snapGuidesRef = useRef(true);

  const [activeTab, setActiveTab] = useState<DrawerTab>(
    !initialDesignId && !initialCanvasData ? "templates" : "text"
  );
  const [tplSearch, setTplSearch] = useState("");
  const [tplCat, setTplCat] = useState("all");
  const [tplLoadingId, setTplLoadingId] = useState<number | null>(null);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [bgMode, setBgMode] = useState<"solid" | "gradient">("solid");
  const [bgColor, setBgColor] = useState("#FAF6F0");
  const [gradC1, setGradC1] = useState("#FAF6F0");
  const [gradC2, setGradC2] = useState("#F0DFC8");
  const [gradAngle, setGradAngle] = useState(135);
  const [gradType, setGradType] = useState<"linear" | "radial">("linear");

  const [elSearch, setElSearch] = useState("");
  const [elCat, setElCat] = useState("all");

  const [layers, setLayers] = useState<LayerItem[]>([]);
  const [activeProps, setActiveProps] = useState<ActiveProps | null>(null);

  // Image adjustments
  const [imgBrightness, setImgBrightness] = useState(0);
  const [imgContrast, setImgContrast] = useState(0);
  const [imgSaturation, setImgSaturation] = useState(0);
  const [imgBlur, setImgBlur] = useState(0);
  const [imgGrayscale, setImgGrayscale] = useState(false);
  const [imgSepia, setImgSepia] = useState(false);

  // Border frame controls
  const [frameColor, setFrameColor] = useState(brandKit.primary_color || "#B45309");
  const [frameThickness, setFrameThickness] = useState(2);
  const [frameRadius, setFrameRadius] = useState(2);

  // Export & Share & 3D Preview
  const [exportOpen, setExportOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [sharePublic, setSharePublic] = useState(Boolean(initialDesignMeta?.is_public));
  const [shareRemix, setShareRemix] = useState(initialDesignMeta?.allow_remix ?? true);
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  useEffect(() => {
    if (initialDesignMeta?.is_public && initialDesignMeta?.share_token) {
      setShareUrl(`${window.location.origin}/share/${initialDesignMeta.share_token}`);
    }
  }, [initialDesignMeta]);

  const [show3D, setShow3D] = useState(false);
  const [preview3DUrl, setPreview3DUrl] = useState("");
  const [pose3D, setPose3D] = useState<CardPose>("stand");
  const [finish3D, setFinish3D] = useState<CardFinish>("foil");
  const [flipped3D, setFlipped3D] = useState(false);

  // Mobile drawers
  const [mobilePanel, setMobilePanel] = useState<"none" | "tools" | "inspector">("none");

  useEffect(() => {
    snapGuidesRef.current = snapGuides;
  }, [snapGuides]);

  useEffect(() => {
    docWidthRef.current = docWidth;
    docHeightRef.current = docHeight;
  }, [docWidth, docHeight]);

  const fitZoomForSize = useCallback((w: number, h: number) => {
    const maxFitW = Math.max(320, window.innerWidth - 680);
    const maxFitH = Math.max(400, window.innerHeight - 200);
    const fit = Math.min(1, maxFitW / w, maxFitH / h);
    setZoom(fit < 0.96 ? Math.max(0.35, Number(fit.toFixed(2))) : 1);
  }, []);

  const serializeCanvas = useCallback((): Record<string, unknown> => {
    const c = canvasRef.current;
    if (!c) return { version: "5.3.1", objects: [] };
    return c.toJSON(SERIALIZED_PROPS) as unknown as Record<string, unknown>;
  }, []);

  const syncLayers = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const objects = c.getObjects();
    const active = c.getActiveObject();
    const next: LayerItem[] = objects
      .map((obj, idx) => {
        const anyObj = obj as FabricObject & { name?: string };
        const fallbackLabel =
          obj.type === "i-text" || obj.type === "text" || obj.type === "textbox"
            ? ((obj as import("fabric").fabric.IText).text || "Text").slice(0, 22)
            : obj.type === "image"
            ? "Image"
            : obj.type === "line"
            ? "Divider"
            : obj.type === "path"
            ? "Vector"
            : obj.type
            ? obj.type.charAt(0).toUpperCase() + obj.type.slice(1)
            : "Layer";
        return {
          id: `layer-${idx}-${anyObj.name || obj.type || "obj"}`,
          index: idx,
          name: anyObj.name || fallbackLabel,
          type: obj.type || "object",
          visible: obj.visible !== false,
          locked: Boolean(obj.lockMovementX && obj.lockMovementY),
          selected: active === obj,
        };
      })
      .reverse();
    setLayers(next);
  }, []);

  const syncInspector = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const obj = c.getActiveObject();
    if (!obj) {
      setActiveProps(null);
      return;
    }
    const anyObj = obj as FabricObject & { name?: string };
    const isText = obj.type === "i-text" || obj.type === "text" || obj.type === "textbox";
    const isImage = obj.type === "image";
    const isGroup = obj.type === "group";
    const isMulti = obj.type === "activeSelection";
    const textObj = obj as import("fabric").fabric.IText;
    const rectObj = obj as import("fabric").fabric.Rect;

    setActiveProps({
      type: obj.type || "object",
      name: anyObj.name || (isText ? "Text Layer" : isImage ? "Image" : "Element"),
      fill: safeHex(typeof obj.fill === "string" ? obj.fill : "#1c1917", "#1c1917"),
      stroke: safeHex(typeof obj.stroke === "string" ? obj.stroke : "#b45309", "#b45309"),
      strokeWidth: Number(obj.strokeWidth || 0),
      opacity: Math.round((obj.opacity ?? 1) * 100),
      angle: Math.round(obj.angle || 0),
      rx: Number(rectObj.rx || 0),
      isText,
      isImage,
      isGroup,
      isMulti,
      ...(isText
        ? {
            text: textObj.text || "",
            fontFamily: textObj.fontFamily || "Playfair Display",
            fontSize: Math.round(textObj.fontSize || 24),
            fontWeight: String(textObj.fontWeight || "normal"),
            fontStyle: String(textObj.fontStyle || "normal"),
            underline: Boolean(textObj.underline),
            textAlign: textObj.textAlign || "center",
            charSpacing: Number(textObj.charSpacing || 0),
            lineHeight: Number(textObj.lineHeight || 1.2),
          }
        : {}),
    });
  }, []);

  const saveCurrentDesign = useCallback(
    async (opts: { silent?: boolean; forceId?: number | null } = {}): Promise<number | null> => {
      const c = canvasRef.current;
      if (!c) return null;
      setSaveState("saving");
      try {
        const currentBg = c.getObjects();
        void currentBg;
        const thumbnail = c.toDataURL({ format: "png", quality: 0.78, multiplier: 0.55 });
        const payload = {
          design_id: opts.forceId !== undefined ? opts.forceId : designId,
          title: title.trim() || "Untitled Invitation",
          category: category || "General",
          width: docWidth,
          height: docHeight,
          thumbnail,
          canvas_data: serializeCanvas(),
        };
        const res = await fetch("/api/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          setSaveState("dirty");
          if (!opts.silent) toast(data.message || "Failed to save design", "error");
          return null;
        }
        setDesignId(data.id);
        setSaveState("saved");
        if (window.location.search.indexOf(`id=${data.id}`) === -1) {
          window.history.replaceState({}, "", `/editor?id=${data.id}`);
        }
        if (!opts.silent) toast("Saved to workspace!");
        return data.id as number;
      } catch {
        setSaveState("dirty");
        if (!opts.silent) toast("Network error while saving", "error");
        return null;
      }
    },
    [designId, title, category, docWidth, docHeight, serializeCanvas, toast]
  );

  const scheduleAutoSave = useCallback(() => {
    if (!designId) return;
    if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = window.setTimeout(() => {
      void saveCurrentDesign({ silent: true });
    }, 2400);
  }, [designId, saveCurrentDesign]);

  const recordHistory = useCallback(
    (markDirty = true) => {
      if (isRestoringRef.current || !canvasRef.current) return;
      const json = JSON.stringify(serializeCanvas());
      const stack = historyRef.current;
      if (stack[stack.length - 1] !== json) {
        stack.push(json);
        if (stack.length > 50) stack.shift();
        redoRef.current = [];
        setCanUndo(stack.length > 1);
        setCanRedo(false);
      }
      if (markDirty) {
        setSaveState("dirty");
        scheduleAutoSave();
      }
      syncLayers();
      syncInspector();
    },
    [serializeCanvas, scheduleAutoSave, syncLayers, syncInspector]
  );

  const applyHistory = useCallback(
    (json: string) => {
      const c = canvasRef.current;
      if (!c) return;
      isRestoringRef.current = true;
      c.loadFromJSON(JSON.parse(json), () => {
        c.renderAll();
        isRestoringRef.current = false;
        syncLayers();
        syncInspector();
        setSaveState("dirty");
      });
    },
    [syncLayers, syncInspector]
  );

  const handleUndo = useCallback(() => {
    if (historyRef.current.length <= 1) return;
    const current = historyRef.current.pop()!;
    redoRef.current.push(current);
    const prev = historyRef.current[historyRef.current.length - 1];
    applyHistory(prev);
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(true);
  }, [applyHistory]);

  const handleRedo = useCallback(() => {
    if (redoRef.current.length === 0) return;
    const next = redoRef.current.pop()!;
    historyRef.current.push(next);
    applyHistory(next);
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(redoRef.current.length > 0);
  }, [applyHistory]);

  // Initialize Fabric.js canvas
  useEffect(() => {
    let disposed = false;
    (async () => {
      const mod = await import("fabric");
      if (disposed || !canvasElRef.current) return;
      const fabricLib = mod.fabric;
      fabricRef.current = fabricLib;

      const canvas = new fabricLib.Canvas(canvasElRef.current, {
        width: canvasWidth,
        height: canvasHeight,
        backgroundColor: "#FAF6F0",
        preserveObjectStacking: true,
        selectionColor: "rgba(180, 83, 9, 0.14)",
        selectionBorderColor: "#B45309",
        selectionLineWidth: 1.5,
      });
      canvasRef.current = canvas;

      // Subtle center snap guides
      let vGuide = false;
      let hGuide = false;
      canvas.on("object:moving", (e) => {
        if (!snapGuidesRef.current || !e.target) {
          vGuide = false;
          hGuide = false;
          return;
        }
        const obj = e.target;
        const center = obj.getCenterPoint();
        const midX = docWidthRef.current / 2;
        const midY = docHeightRef.current / 2;
        vGuide = Math.abs(center.x - midX) < 7;
        hGuide = Math.abs(center.y - midY) < 7;
        if (vGuide) obj.setPositionByOrigin(new fabricLib.Point(midX, center.y), "center", "center");
        if (hGuide) obj.setPositionByOrigin(new fabricLib.Point(obj.getCenterPoint().x, midY), "center", "center");
      });

      canvas.on("after:render", () => {
        if (!vGuide && !hGuide) return;
        const ctx = canvas.getContext();
        const cw = docWidthRef.current;
        const ch = docHeightRef.current;
        ctx.save();
        ctx.strokeStyle = "rgba(180, 83, 9, 0.65)";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        if (vGuide) {
          ctx.beginPath();
          ctx.moveTo(cw / 2, 0);
          ctx.lineTo(cw / 2, ch);
          ctx.stroke();
        }
        if (hGuide) {
          ctx.beginPath();
          ctx.moveTo(0, ch / 2);
          ctx.lineTo(cw, ch / 2);
          ctx.stroke();
        }
        ctx.restore();
      });

      canvas.on("mouse:up", () => {
        if (vGuide || hGuide) {
          vGuide = false;
          hGuide = false;
          canvas.requestRenderAll();
        }
      });

      const onChange = () => {
        if (!isRestoringRef.current) recordHistory(true);
      };
      canvas.on("selection:created", () => {
        syncInspector();
        syncLayers();
      });
      canvas.on("selection:updated", () => {
        syncInspector();
        syncLayers();
      });
      canvas.on("selection:cleared", () => {
        setActiveProps(null);
        syncLayers();
      });
      canvas.on("object:modified", onChange);
      canvas.on("text:changed", onChange);

      if (initialCanvasData) {
        isRestoringRef.current = true;
        canvas.loadFromJSON(initialCanvasData, () => {
          if (typeof canvas.backgroundColor === "string") {
            setBgColor(safeHex(canvas.backgroundColor, "#FAF6F0"));
          }
          canvas.renderAll();
          isRestoringRef.current = false;
          historyRef.current = [JSON.stringify(serializeCanvas())];
          setCanUndo(false);
          setCanRedo(false);
          syncLayers();
          setReady(true);
        });
      } else {
        historyRef.current = [JSON.stringify(serializeCanvas())];
        setCanUndo(false);
        syncLayers();
        setReady(true);
      }

      // Compute friendly initial zoom for viewport
      const maxFitW = Math.max(320, window.innerWidth - 680);
      const maxFitH = Math.max(400, window.innerHeight - 200);
      const fit = Math.min(1, maxFitW / canvasWidth, maxFitH / canvasHeight);
      if (fit < 0.96) {
        setZoom(Math.max(0.4, Number(fit.toFixed(2))));
      }
    })();

    return () => {
      disposed = true;
      if (autoSaveTimerRef.current) window.clearTimeout(autoSaveTimerRef.current);
      canvasRef.current?.dispose();
      canvasRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typingInInput =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT");
      const activeObj = canvasRef.current?.getActiveObject() as (FabricObject & { isEditing?: boolean }) | null;
      const editingText = Boolean(activeObj?.isEditing);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveCurrentDesign();
        return;
      }
      if (typingInInput || editingText) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateActive();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        deleteActive();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // ---- Canvas Authoring Actions ----
  function addTextPreset(kind: "heading" | "subheading" | "body" | "monogram" | "brand-heading" | "brand-body") {
    const fabricLib = fabricRef.current;
    const c = canvasRef.current;
    if (!fabricLib || !c) return;

    const presets = {
      heading: { text: "Your Headline", fontFamily: "Playfair Display", fontSize: 40, fontWeight: "bold", fill: brandKit.ink_color || "#1c1917", charSpacing: 0 },
      subheading: { text: "Save the date & celebrate", fontFamily: "Plus Jakarta Sans", fontSize: 20, fontWeight: "normal", fill: brandKit.primary_color || "#b45309", charSpacing: 20 },
      body: { text: "Saturday, October 18 at 6:00 PM\nThe Courtyard Conservatory", fontFamily: "DM Sans", fontSize: 14, fontWeight: "normal", fill: "#44403c", charSpacing: 10 },
      monogram: { text: "A & M", fontFamily: "Cinzel", fontSize: 34, fontWeight: "bold", fill: brandKit.primary_color || "#b45309", charSpacing: 240 },
      "brand-heading": { text: brandKit.brand_name || "Brand Heading", fontFamily: brandKit.heading_font, fontSize: 38, fontWeight: "bold", fill: brandKit.ink_color, charSpacing: 0 },
      "brand-body": { text: brandKit.tagline || "Brand body copy", fontFamily: brandKit.body_font, fontSize: 15, fontWeight: "normal", fill: brandKit.ink_color, charSpacing: 10 },
    };

    const cfg = presets[kind];
    const obj = new fabricLib.IText(cfg.text, {
      left: docWidth / 2,
      top: docHeight / 2,
      originX: "center",
      originY: "center",
      textAlign: "center",
      ...cfg,
    });
    (obj as FabricObject & { name?: string }).name = kind.replace("-", " ");
    c.add(obj);
    c.setActiveObject(obj);
    c.renderAll();
    recordHistory(true);
  }

  function addFontPairing(kind: "editorial-duo" | "rsvp-pill" | "vip-badge" | "contact-block") {
    const fabricLib = fabricRef.current;
    const c = canvasRef.current;
    if (!fabricLib || !c) return;
    const cx = docWidth / 2;
    const cy = docHeight / 2;

    if (kind === "editorial-duo") {
      const h = new fabricLib.IText("Save the Date", {
        left: cx,
        top: cy - 26,
        originX: "center",
        originY: "center",
        fontFamily: "Playfair Display",
        fontSize: 38,
        fontWeight: "bold",
        textAlign: "center",
        fill: brandKit.ink_color || "#1c1917",
      });
      const sub = new fabricLib.IText("OCTOBER 18 · NAPA VALLEY", {
        left: cx,
        top: cy + 20,
        originX: "center",
        originY: "center",
        fontFamily: "DM Sans",
        fontSize: 12,
        fontWeight: "bold",
        charSpacing: 140,
        textAlign: "center",
        fill: brandKit.primary_color || "#b45309",
      });
      (h as FabricObject & { name?: string }).name = "Pairing Heading";
      (sub as FabricObject & { name?: string }).name = "Pairing Subtitle";
      c.add(h, sub);
      c.setActiveObject(h);
    } else if (kind === "rsvp-pill") {
      const pill = new fabricLib.Rect({
        left: cx - 95,
        top: cy - 20,
        width: 190,
        height: 40,
        rx: 20,
        ry: 20,
        fill: brandKit.primary_color || "#b45309",
      });
      const label = new fabricLib.IText("RSVP BY OCT 1", {
        left: cx,
        top: cy,
        originX: "center",
        originY: "center",
        fontFamily: "Plus Jakarta Sans",
        fontSize: 12,
        fontWeight: "bold",
        charSpacing: 110,
        textAlign: "center",
        fill: "#ffffff",
      });
      const grp = new fabricLib.Group([pill, label], {
        left: cx,
        top: cy,
        originX: "center",
        originY: "center",
      });
      (grp as FabricObject & { name?: string }).name = "RSVP Pill Button";
      c.add(grp);
      c.setActiveObject(grp);
    } else if (kind === "vip-badge") {
      const pill = new fabricLib.Rect({
        left: cx - 80,
        top: cy - 15,
        width: 160,
        height: 30,
        rx: 15,
        ry: 15,
        fill: "#1c1917",
      });
      const label = new fabricLib.IText("VIP ALL ACCESS", {
        left: cx,
        top: cy,
        originX: "center",
        originY: "center",
        fontFamily: "Plus Jakarta Sans",
        fontSize: 10,
        fontWeight: "bold",
        charSpacing: 130,
        textAlign: "center",
        fill: "#f59e0b",
      });
      const grp = new fabricLib.Group([pill, label], {
        left: cx,
        top: cy,
        originX: "center",
        originY: "center",
      });
      (grp as FabricObject & { name?: string }).name = "VIP Access Badge";
      c.add(grp);
      c.setActiveObject(grp);
    } else {
      const contact = new fabricLib.IText("hello@cardhub.studio  ·  +1 (212) 555-0194\nNew York  ·  cardhub.studio", {
        left: cx,
        top: cy,
        originX: "center",
        originY: "center",
        fontFamily: "DM Sans",
        fontSize: 13,
        lineHeight: 1.45,
        textAlign: "center",
        fill: brandKit.ink_color || "#1c1917",
      });
      (contact as FabricObject & { name?: string }).name = "Contact Block";
      c.add(contact);
      c.setActiveObject(contact);
    }
    c.renderAll();
    recordHistory(true);
  }

  async function applyTemplateItem(tpl: TemplateDTO) {
    const c = canvasRef.current;
    if (!c) return;
    setTplLoadingId(tpl.id);
    try {
      const res = await fetch(`/api/templates/${tpl.id}`);
      const data = await res.json();
      if (!res.ok || !data.template?.canvas_data) {
        toast(data.message || "Could not load template", "error");
        return;
      }
      const nextW = data.template.width || 500;
      const nextH = data.template.height || 700;
      c.setWidth(nextW);
      c.setHeight(nextH);
      docWidthRef.current = nextW;
      docHeightRef.current = nextH;
      setDocWidth(nextW);
      setDocHeight(nextH);
      fitZoomForSize(nextW, nextH);

      isRestoringRef.current = true;
      c.loadFromJSON(data.template.canvas_data, () => {
        if (typeof c.backgroundColor === "string") {
          setBgColor(safeHex(c.backgroundColor, "#FAF6F0"));
        }
        c.renderAll();
        isRestoringRef.current = false;
        if (!designId && (title === "Untitled Invitation" || title === "Untitled Project")) {
          setTitle(tpl.name);
        }
        setCategory(tpl.category || "General");
        recordHistory(true);
        toast(`Applied "${tpl.name}" template!`);
      });
    } catch {
      toast("Network error loading template", "error");
    } finally {
      setTplLoadingId(null);
    }
  }

  function resizeCanvasFormat(nextW: number, nextH: number, label: string) {
    const c = canvasRef.current;
    if (!c) return;
    const oldW = docWidthRef.current;
    const oldH = docHeightRef.current;
    if (oldW === nextW && oldH === nextH) return;

    const sx = nextW / oldW;
    const sy = nextH / oldH;
    const uniformScale = Math.min(sx, sy);

    c.getObjects().forEach((obj) => {
      const center = obj.getCenterPoint();
      obj.set({
        left: (center.x / oldW) * nextW - ((obj.width || 0) * (obj.scaleX || 1) * (obj.originX === "center" ? 0 : 0.5)),
        top: (center.y / oldH) * nextH - ((obj.height || 0) * (obj.scaleY || 1) * (obj.originY === "center" ? 0 : 0.5)),
      });
      if (obj.originX === "center") obj.set({ left: (center.x / oldW) * nextW });
      if (obj.originY === "center") obj.set({ top: (center.y / oldH) * nextH });
      if (obj.type === "rect" && (obj as FabricObject & { isCardFrame?: boolean }).isCardFrame) {
        obj.set({
          left: Math.round((obj.left || 20) * sx),
          top: Math.round((obj.top || 20) * sy),
          width: Math.round((obj.width || 400) * sx),
          height: Math.round((obj.height || 600) * sy),
        });
      } else {
        obj.set({
          scaleX: (obj.scaleX || 1) * uniformScale,
          scaleY: (obj.scaleY || 1) * uniformScale,
        });
      }
      obj.setCoords();
    });

    c.setWidth(nextW);
    c.setHeight(nextH);
    docWidthRef.current = nextW;
    docHeightRef.current = nextH;
    setDocWidth(nextW);
    setDocHeight(nextH);
    fitZoomForSize(nextW, nextH);
    c.renderAll();
    recordHistory(true);
    toast(`Resized card to ${label} (${nextW}×${nextH})`);
  }

  function applyPaletteToCard(palette: (typeof CURATED_BRAND_PALETTES)[number]) {
    const c = canvasRef.current;
    if (!c) return;
    c.setBackgroundImage(null as unknown as string, () => {
      c.setBackgroundColor(palette.bg, () => {
        c.getObjects().forEach((obj) => {
          if (obj.type === "i-text" || obj.type === "text" || obj.type === "textbox") {
            const t = obj as import("fabric").fabric.IText;
            const big = (t.fontSize || 16) >= 24;
            t.set({
              fill: big ? palette.ink : palette.primary,
              fontFamily: big ? palette.heading : palette.body,
            });
          } else if (obj.type === "rect" && obj.stroke && (!obj.fill || obj.fill === "rgba(0,0,0,0)")) {
            obj.set({ stroke: palette.primary });
          } else if (obj.type === "line") {
            obj.set({ stroke: palette.accent });
          }
        });
        c.renderAll();
        setBgColor(palette.bg);
        recordHistory(true);
        toast(`Applied "${palette.name}" palette!`);
      });
    });
  }

  async function generateAiCard() {
    const prompt = aiPrompt.trim();
    if (prompt.length < 2) {
      toast("Enter a short prompt for your card first", "info");
      return;
    }
    const c = canvasRef.current;
    const fabricLib = fabricRef.current;
    if (!c || !fabricLib) return;

    setAiGenerating(true);
    try {
      const res = await fetch("/api/ai/card-copy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, category }),
      });
      const data = await res.json();
      if (!res.ok || !data.card) {
        toast(data.message || "AI generation failed", "error");
        return;
      }
      const card = data.card as {
        eyebrow?: string;
        headline?: string;
        subheading?: string;
        details?: string;
        footer?: string;
        background?: string;
        ink?: string;
        accent?: string;
      };
      const bg = safeHex(card.background, "#faf6f0");
      const ink = safeHex(card.ink, "#1c1917");
      const accent = safeHex(card.accent, "#b45309");

      c.setBackgroundImage(null as unknown as string, () => {
        c.setBackgroundColor(bg, () => {
          const objects = c.getObjects();
          const textObjects = objects.filter(
            (o) => o.type === "i-text" || o.type === "text" || o.type === "textbox"
          ) as import("fabric").fabric.IText[];

          if (textObjects.length >= 3) {
            const slots = [
              { match: /eyebrow|role/i, text: card.eyebrow, color: accent },
              { match: /headline|title|name/i, text: card.headline, color: ink },
              { match: /subhead|company|subtitle/i, text: card.subheading, color: ink },
              { match: /detail|contact|credential/i, text: card.details, color: accent },
              { match: /footer|venue|location|note/i, text: card.footer, color: ink },
            ];
            const used = new Set<number>();
            for (const slot of slots) {
              if (!slot.text) continue;
              const idx = textObjects.findIndex(
                (t, i) => !used.has(i) && slot.match.test(((t as FabricObject & { name?: string }).name || ""))
              );
              if (idx !== -1) {
                used.add(idx);
                textObjects[idx].set({ text: slot.text, fill: slot.color });
              }
            }
          } else {
            const cx = docWidth / 2;
            const cy = docHeight / 2;
            c.clear();
            c.setBackgroundColor(bg, () => {});
            const frame = new fabricLib.Rect({
              left: 24,
              top: 24,
              width: docWidth - 48,
              height: docHeight - 48,
              fill: "rgba(0,0,0,0)",
              stroke: accent,
              strokeWidth: 2,
              rx: 6,
              ry: 6,
            });
            const eyebrow = new fabricLib.IText(card.eyebrow || "INVITATION", {
              left: cx,
              top: cy - 110,
              originX: "center",
              fontFamily: "DM Sans",
              fontSize: 11,
              charSpacing: 150,
              textAlign: "center",
              fill: accent,
            });
            const headline = new fabricLib.IText(card.headline || "CardHub Studio", {
              left: cx,
              top: cy - 54,
              originX: "center",
              fontFamily: "Playfair Display",
              fontSize: 38,
              fontWeight: "bold",
              textAlign: "center",
              fill: ink,
            });
            const subheading = new fabricLib.IText(card.subheading || "", {
              left: cx,
              top: cy + 16,
              originX: "center",
              fontFamily: "Playfair Display",
              fontSize: 16,
              fontStyle: "italic",
              textAlign: "center",
              fill: ink,
            });
            const details = new fabricLib.IText(card.details || "", {
              left: cx,
              top: cy + 82,
              originX: "center",
              fontFamily: "Plus Jakarta Sans",
              fontSize: 12,
              fontWeight: "bold",
              charSpacing: 80,
              textAlign: "center",
              fill: accent,
            });
            const footer = new fabricLib.IText(card.footer || "", {
              left: cx,
              top: cy + 132,
              originX: "center",
              fontFamily: "DM Sans",
              fontSize: 10,
              charSpacing: 90,
              textAlign: "center",
              fill: ink,
            });
            c.add(frame, eyebrow, headline, subheading, details, footer);
          }

          c.renderAll();
          setBgColor(bg);
          if (!designId && card.headline) setTitle(card.headline);
          recordHistory(true);
          confetti({ particleCount: 35, spread: 55, origin: { y: 0.6 } });
          toast("Generated card with Cloudflare Workers AI!");
        });
      });
    } catch {
      toast("Network error calling Cloudflare AI", "error");
    } finally {
      setAiGenerating(false);
    }
  }

  function addBasicShape(kind: "rect" | "circle" | "triangle" | "line") {
    const fabricLib = fabricRef.current;
    const c = canvasRef.current;
    if (!fabricLib || !c) return;
    let obj: FabricObject;
    const fill = brandKit.accent_color || "#0f766e";
    if (kind === "rect") {
      obj = new fabricLib.Rect({ left: docWidth / 2, top: docHeight / 2, originX: "center", originY: "center", width: 120, height: 80, rx: 10, ry: 10, fill });
    } else if (kind === "circle") {
      obj = new fabricLib.Circle({ left: docWidth / 2, top: docHeight / 2, originX: "center", originY: "center", radius: 52, fill });
    } else if (kind === "triangle") {
      obj = new fabricLib.Triangle({ left: docWidth / 2, top: docHeight / 2, originX: "center", originY: "center", width: 100, height: 90, fill });
    } else {
      obj = new fabricLib.Line([0, 0, 180, 0], { left: docWidth / 2, top: docHeight / 2, originX: "center", originY: "center", stroke: brandKit.primary_color || "#b45309", strokeWidth: 2 });
    }
    (obj as FabricObject & { name?: string }).name = kind;
    c.add(obj);
    c.setActiveObject(obj);
    c.renderAll();
    recordHistory(true);
  }

  function addVectorPreset(preset: (typeof VECTOR_ELEMENTS)[number]) {
    const fabricLib = fabricRef.current;
    const c = canvasRef.current;
    if (!fabricLib || !c) return;
    const path = new fabricLib.Path(preset.svgPath, {
      left: docWidth / 2,
      top: docHeight / 2,
      originX: "center",
      originY: "center",
      fill: preset.fill,
      scaleX: 2.8,
      scaleY: 2.8,
    });
    (path as FabricObject & { name?: string }).name = preset.name;
    c.add(path);
    c.setActiveObject(path);
    c.renderAll();
    recordHistory(true);
  }

  function applySolidBackground(hex: string) {
    const c = canvasRef.current;
    if (!c) return;
    setBgColor(hex);
    c.setBackgroundImage(null as unknown as string, () => {
      c.setBackgroundColor(hex, () => {
        c.renderAll();
        recordHistory(true);
      });
    });
  }

  function applyGradient(c1: string, c2: string, angle: number, type: "linear" | "radial") {
    const fabricLib = fabricRef.current;
    const c = canvasRef.current;
    if (!fabricLib || !c) return;
    const rad = (angle * Math.PI) / 180;
    const grad =
      type === "radial"
        ? new fabricLib.Gradient({
            type: "radial",
            coords: {
              r1: 0,
              r2: Math.max(docWidth, docHeight) * 0.65,
              x1: docWidth / 2,
              y1: docHeight / 2,
              x2: docWidth / 2,
              y2: docHeight / 2,
            },
            colorStops: [
              { offset: 0, color: c1 },
              { offset: 1, color: c2 },
            ],
          })
        : new fabricLib.Gradient({
            type: "linear",
            coords: {
              x1: docWidth / 2 - Math.cos(rad) * (docWidth / 2),
              y1: docHeight / 2 - Math.sin(rad) * (docHeight / 2),
              x2: docWidth / 2 + Math.cos(rad) * (docWidth / 2),
              y2: docHeight / 2 + Math.sin(rad) * (docHeight / 2),
            },
            colorStops: [
              { offset: 0, color: c1 },
              { offset: 1, color: c2 },
            ],
          });
    c.setBackgroundColor(grad, () => {
      c.renderAll();
      recordHistory(true);
    });
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>, asBackground = false) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const rawDataUrl = String(reader.result);
      const fabricLib = fabricRef.current;
      const c = canvasRef.current;
      if (!fabricLib || !c) return;

      let imageSrc = rawDataUrl;
      try {
        const res = await fetch("/api/assets/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name, dataUrl: rawDataUrl }),
        });
        const uploaded = await res.json();
        if (res.ok && uploaded?.url) {
          imageSrc = uploaded.url;
        }
      } catch {
        // Fallback to inline data URL if edge upload is unavailable
      }

      fabricLib.Image.fromURL(
        imageSrc,
        (img) => {
          if (asBackground) {
            const scale = Math.max(docWidth / (img.width || 1), docHeight / (img.height || 1));
            img.set({ originX: "center", originY: "center", left: docWidth / 2, top: docHeight / 2, scaleX: scale, scaleY: scale });
            c.setBackgroundImage(img, () => {
              c.renderAll();
              recordHistory(true);
            });
          } else {
            const maxDim = Math.min(docWidth, docHeight) * 0.65;
            const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
            img.set({ left: docWidth / 2, top: docHeight / 2, originX: "center", originY: "center", scaleX: scale, scaleY: scale });
            (img as FabricObject & { name?: string }).name = file.name.slice(0, 20);
            c.add(img);
            c.setActiveObject(img);
            c.renderAll();
            recordHistory(true);
          }
          if (imageSrc !== rawDataUrl) {
            toast("Uploaded image to Cloudflare KV Edge Storage!");
          }
        },
        { crossOrigin: "anonymous" }
      );
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function applyImageFilters(next: {
    brightness?: number;
    contrast?: number;
    saturation?: number;
    blur?: number;
    grayscale?: boolean;
    sepia?: boolean;
  }) {
    const fabricLib = fabricRef.current;
    const c = canvasRef.current;
    const obj = c?.getActiveObject();
    if (!fabricLib || !c || !obj || obj.type !== "image") {
      toast("Select an image on the canvas first", "info");
      return;
    }
    const b = next.brightness ?? imgBrightness;
    const con = next.contrast ?? imgContrast;
    const sat = next.saturation ?? imgSaturation;
    const bl = next.blur ?? imgBlur;
    const gs = next.grayscale ?? imgGrayscale;
    const sp = next.sepia ?? imgSepia;
    setImgBrightness(b);
    setImgContrast(con);
    setImgSaturation(sat);
    setImgBlur(bl);
    setImgGrayscale(gs);
    setImgSepia(sp);

    const img = obj as import("fabric").fabric.Image;
    const filters: import("fabric").fabric.IBaseFilter[] = [];
    if (b !== 0) filters.push(new fabricLib.Image.filters.Brightness({ brightness: b }));
    if (con !== 0) filters.push(new fabricLib.Image.filters.Contrast({ contrast: con }));
    if (sat !== 0) filters.push(new fabricLib.Image.filters.Saturation({ saturation: sat }));
    if (bl > 0) filters.push(new fabricLib.Image.filters.Blur({ blur: bl }));
    if (gs) filters.push(new fabricLib.Image.filters.Grayscale());
    if (sp) filters.push(new fabricLib.Image.filters.Sepia());
    img.filters = filters;
    img.applyFilters();
    c.renderAll();
    recordHistory(true);
  }

  function applyFrame(preset: BorderFramePreset) {
    const fabricLib = fabricRef.current;
    const c = canvasRef.current;
    if (!fabricLib || !c) return;
    // Remove previous generated frames
    c.getObjects()
      .filter((o) => (o as FabricObject & { isCardFrame?: boolean }).isCardFrame)
      .forEach((o) => c.remove(o));

    const outer = new fabricLib.Rect({
      left: preset.inset,
      top: preset.inset,
      width: docWidth - preset.inset * 2,
      height: docHeight - preset.inset * 2,
      fill: "rgba(0,0,0,0)",
      stroke: frameColor,
      strokeWidth: preset.strokeWidth,
      strokeDashArray: preset.dash,
      rx: preset.rx,
      ry: preset.rx,
      selectable: true,
    });
    (outer as FabricObject & { isCardFrame?: boolean; name?: string }).isCardFrame = true;
    (outer as FabricObject & { name?: string }).name = `${preset.label} Frame`;
    c.add(outer);
    c.sendToBack(outer);

    if (preset.double) {
      const inner = new fabricLib.Rect({
        left: preset.inset + 12,
        top: preset.inset + 12,
        width: docWidth - (preset.inset + 12) * 2,
        height: docHeight - (preset.inset + 12) * 2,
        fill: "rgba(0,0,0,0)",
        stroke: frameColor,
        strokeWidth: 1,
        opacity: 0.55,
        rx: preset.rx,
        ry: preset.rx,
        selectable: true,
      });
      (inner as FabricObject & { isCardFrame?: boolean; name?: string }).isCardFrame = true;
      (inner as FabricObject & { name?: string }).name = "Inner Frame";
      c.add(inner);
      c.sendToBack(inner);
    }

    setFrameThickness(preset.strokeWidth);
    setFrameRadius(preset.rx);
    c.renderAll();
    recordHistory(true);
  }

  function removeFrames() {
    const c = canvasRef.current;
    if (!c) return;
    c.getObjects()
      .filter((o) => (o as FabricObject & { isCardFrame?: boolean }).isCardFrame)
      .forEach((o) => c.remove(o));
    c.renderAll();
    recordHistory(true);
  }

  function applyBrandTheme() {
    const c = canvasRef.current;
    if (!c) return;
    c.setBackgroundColor(brandKit.background_color, () => {
      c.getObjects().forEach((obj) => {
        if (obj.type === "i-text" || obj.type === "text" || obj.type === "textbox") {
          const t = obj as import("fabric").fabric.IText;
          const big = (t.fontSize || 16) >= 24;
          t.set({
            fill: big ? brandKit.ink_color : brandKit.primary_color,
            fontFamily: big ? brandKit.heading_font : brandKit.body_font,
          });
        } else if (obj.type === "rect" && obj.stroke) {
          obj.set({ stroke: brandKit.primary_color });
        } else if (obj.type === "line") {
          obj.set({ stroke: brandKit.accent_color });
        }
      });
      c.renderAll();
      setBgColor(brandKit.background_color);
      recordHistory(true);
      toast(`Applied "${brandKit.brand_name}" Brand Kit!`);
    });
  }

  function updateActiveProp(patch: Record<string, unknown>) {
    const c = canvasRef.current;
    const obj = c?.getActiveObject();
    if (!c || !obj) return;
    obj.set(patch as Partial<FabricObject>);
    c.renderAll();
    syncInspector();
    recordHistory(true);
  }

  function alignActive(mode: "left" | "centerX" | "right" | "top" | "centerY" | "bottom") {
    const c = canvasRef.current;
    const obj = c?.getActiveObject();
    if (!c || !obj) return;
    const rect = obj.getBoundingRect(true);
    if (mode === "left") obj.set({ left: (obj.left || 0) - rect.left + 24 });
    if (mode === "right") obj.set({ left: (obj.left || 0) + (docWidth - 24 - (rect.left + rect.width)) });
    if (mode === "centerX") obj.centerH();
    if (mode === "top") obj.set({ top: (obj.top || 0) - rect.top + 24 });
    if (mode === "bottom") obj.set({ top: (obj.top || 0) + (docHeight - 24 - (rect.top + rect.height)) });
    if (mode === "centerY") obj.centerV();
    obj.setCoords();
    c.renderAll();
    recordHistory(true);
  }

  function duplicateActive() {
    const c = canvasRef.current;
    const obj = c?.getActiveObject();
    if (!c || !obj) return;
    obj.clone((cloned: FabricObject) => {
      cloned.set({ left: (obj.left || 0) + 18, top: (obj.top || 0) + 18 });
      c.add(cloned);
      c.setActiveObject(cloned);
      c.renderAll();
      recordHistory(true);
    });
  }

  function deleteActive() {
    const c = canvasRef.current;
    const active = c?.getActiveObjects();
    if (!c || !active || active.length === 0) return;
    active.forEach((o) => c.remove(o));
    c.discardActiveObject();
    c.renderAll();
    recordHistory(true);
  }

  function groupSelection() {
    const c = canvasRef.current;
    const active = c?.getActiveObject() as (FabricObject & { toGroup?: () => FabricObject }) | null;
    if (!c || !active || active.type !== "activeSelection" || !active.toGroup) return;
    active.toGroup();
    c.renderAll();
    recordHistory(true);
  }

  function ungroupSelection() {
    const c = canvasRef.current;
    const active = c?.getActiveObject() as (FabricObject & { toActiveSelection?: () => FabricObject }) | null;
    if (!c || !active || active.type !== "group" || !active.toActiveSelection) return;
    active.toActiveSelection();
    c.renderAll();
    recordHistory(true);
  }

  async function saveAsTemplate() {
    const c = canvasRef.current;
    if (!c) return;
    const thumbnail = c.toDataURL({ format: "png", quality: 0.82, multiplier: 0.6 });
    const res = await fetch("/api/save-template", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: title.trim() || "Untitled Template",
        category: category || "Custom",
        width: docWidth,
        height: docHeight,
        thumbnail,
        canvas_data: serializeCanvas(),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Could not save template", "error");
      return;
    }
    confetti({ particleCount: 45, spread: 60, origin: { y: 0.6 } });
    toast("Saved to Workspace Templates!");
  }

  async function handleExport(fmt: "png" | "jpeg" | "svg" | "pdf") {
    setExportOpen(false);
    const c = canvasRef.current;
    if (!c) return;
    const base = sanitizeFilename(title || "cardhub-design");

    if (fmt === "svg") {
      const svg = c.toSVG();
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${base}.svg`;
      a.click();
      URL.revokeObjectURL(url);
      toast("Exported SVG vector!");
      return;
    }
    if (fmt === "pdf") {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({
        orientation: docWidth > docHeight ? "landscape" : "portrait",
        unit: "px",
        format: [docWidth, docHeight],
      });
      const url = c.toDataURL({ format: "png", quality: 1, multiplier: 2 });
      doc.addImage(url, "PNG", 0, 0, docWidth, docHeight);
      doc.save(`${base}.pdf`);
      toast("Exported print-ready PDF!");
      return;
    }
    const url = c.toDataURL({ format: fmt, quality: 0.96, multiplier: 2 });
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}.${fmt}`;
    a.click();
    toast(`Exported 2x ${fmt.toUpperCase()}!`);
  }

  async function openShareModal() {
    let id = designId;
    if (!id) {
      id = await saveCurrentDesign({ silent: true });
      if (!id) {
        toast("Save your card first before sharing", "error");
        return;
      }
    }
    setShareOpen(true);
  }

  async function syncShare(patch: { is_public?: boolean; allow_remix?: boolean }) {
    let id = designId;
    if (!id) id = await saveCurrentDesign({ silent: true });
    if (!id) return;
    const res = await fetch(`/api/projects/${id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.message || "Could not update share link", "error");
      return;
    }
    setSharePublic(Boolean(data.is_public));
    setShareRemix(Boolean(data.allow_remix));
    setShareUrl(data.share_url);
    if (patch.is_public === true) {
      confetti({ particleCount: 50, spread: 65, origin: { y: 0.65 } });
      toast("Public 3D link published!");
    }
  }

  function open3DPreview() {
    const c = canvasRef.current;
    if (!c) return;
    c.discardActiveObject();
    c.renderAll();
    const url = c.toDataURL({ format: "png", quality: 0.96, multiplier: 2 });
    setPreview3DUrl(url);
    setFlipped3D(false);
    setShow3D(true);
  }

  const filteredTemplates = useMemo(() => {
    const q = tplSearch.trim().toLowerCase();
    return initialTemplates.filter((t) => {
      if (tplCat !== "all" && t.category.toLowerCase() !== tplCat) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [initialTemplates, tplSearch, tplCat]);

  const templateCategories = useMemo(
    () => ["all", ...Array.from(new Set(initialTemplates.map((t) => t.category.toLowerCase()))).sort()],
    [initialTemplates]
  );

  const filteredVectors = useMemo(() => {
    const q = elSearch.trim().toLowerCase();
    return VECTOR_ELEMENTS.filter((el) => {
      if (elCat !== "all" && el.category !== elCat) return false;
      if (!q) return true;
      return el.name.toLowerCase().includes(q) || el.category.includes(q);
    });
  }, [elSearch, elCat]);

  const drawerContent = (
    <div className="space-y-4 p-4">
      {activeTab === "templates" && (
        <>
          <div className="rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/50 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                <Sparkles className="h-3.5 w-3.5" />
                Cloudflare AI Magic
              </span>
              <span className="rounded-full bg-[var(--surface-solid)] px-2 py-0.5 text-[9px] font-bold text-[var(--muted)]">
                Free
              </span>
            </div>
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void generateAiCard();
              }}
              placeholder="e.g. Rooftop Diwali party, 7pm..."
              className="atelier-input py-1.5 text-xs"
            />
            <button
              type="button"
              disabled={aiGenerating}
              onClick={() => void generateAiCard()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] py-1.5 text-xs font-semibold text-white transition hover:bg-[var(--accent-strong)] disabled:opacity-60"
            >
              {aiGenerating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              {aiGenerating ? "Generating..." : "Generate Card Copy & Palette"}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-semibold">Templates</h2>
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
              {filteredTemplates.length}
            </span>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={tplSearch}
              onChange={(e) => setTplSearch(e.target.value)}
              placeholder="Search cards, invites, passes..."
              className="atelier-input py-1.5 pl-8 text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {templateCategories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setTplCat(c)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10px] font-bold capitalize transition",
                  tplCat === c ? "bg-[var(--text)] text-[var(--bg)]" : "bg-[var(--surface-muted)] text-[var(--muted)]"
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {filteredTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                disabled={tplLoadingId === tpl.id}
                onClick={() => void applyTemplateItem(tpl)}
                className="group overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] text-left transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
              >
                <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-[var(--bg-alt)] p-1.5">
                  {tpl.thumbnail && (
                    <img
                      src={tpl.thumbnail}
                      alt={tpl.name}
                      loading="lazy"
                      className="max-h-full max-w-full rounded-md object-contain shadow-xs transition group-hover:scale-[1.03]"
                    />
                  )}
                  {tplLoadingId === tpl.id && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                    </span>
                  )}
                </div>
                <div className="p-2">
                  <span className="block truncate text-[11px] font-semibold text-[var(--text)]">
                    {tpl.name}
                  </span>
                  <span className="block text-[9px] font-medium text-[var(--muted)]">
                    {tpl.width}×{tpl.height} · {tpl.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {activeTab === "text" && (
        <>
          <h2 className="font-editorial text-lg font-semibold">Typography</h2>
          <div className="space-y-2">
            {(
              [
                { id: "heading", title: "Add a Heading", sub: "Editorial serif display", style: "font-editorial text-xl font-semibold" },
                { id: "subheading", title: "Add a Subheading", sub: "Subtitle or couple names", style: "text-base font-semibold text-[var(--accent)]" },
                { id: "body", title: "Add body & details", sub: "Dates, venue & RSVP lines", style: "text-sm font-medium text-[var(--text-secondary)]" },
                { id: "monogram", title: "A & M MONOGRAM", sub: "Engraved classic caps", style: "font-serif text-base font-bold tracking-[0.2em]" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => addTextPreset(btn.id)}
                className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-3.5 text-left transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-xs"
              >
                <span className={cn("block", btn.style)}>{btn.title}</span>
                <span className="text-[11px] text-[var(--muted)]">{btn.sub}</span>
              </button>
            ))}
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
              Canva Font Pairings &amp; Badges
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "editorial-duo", label: "Save the Date Duo", tag: "Serif + Caps" },
                  { id: "rsvp-pill", label: "RSVP Pill", tag: "Button Block" },
                  { id: "vip-badge", label: "VIP Pass Tag", tag: "Badge" },
                  { id: "contact-block", label: "Contact Stack", tag: "Business Card" },
                ] as const
              ).map((pair) => (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => addFontPairing(pair.id)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-2.5 text-left transition hover:border-[var(--accent)]"
                >
                  <span className="block text-[11px] font-semibold text-[var(--text)]">{pair.label}</span>
                  <span className="text-[10px] text-[var(--muted)]">{pair.tag}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === "background" && (
        <>
          <h2 className="font-editorial text-lg font-semibold">Canvas &amp; Format</h2>
          <div className="space-y-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-3">
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
              Magic Resize Card Format
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {CANVAS_PRESETS.map((preset) => {
                const active = docWidth === preset.width && docHeight === preset.height;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => resizeCanvasFormat(preset.width, preset.height, preset.label)}
                    className={cn(
                      "rounded-xl border p-2 text-left transition",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <span className="block truncate text-[11px] font-semibold text-[var(--text)]">
                      {preset.label}
                    </span>
                    <span className="text-[10px] text-[var(--muted)]">
                      {preset.width}×{preset.height}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex gap-1 rounded-xl bg-[var(--surface-muted)] p-1">
            {(["solid", "gradient"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setBgMode(m)}
                className={cn(
                  "flex-1 rounded-lg py-1.5 text-xs font-semibold capitalize transition",
                  bgMode === m ? "bg-[var(--surface-solid)] text-[var(--text)] shadow-xs" : "text-[var(--muted)]"
                )}
              >
                {m}
              </button>
            ))}
          </div>

          {bgMode === "solid" ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => applySolidBackground(e.target.value)}
                  className="h-8 w-8 cursor-pointer rounded-lg border-0"
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  onBlur={() => applySolidBackground(bgColor)}
                  className="w-full bg-transparent font-mono text-xs uppercase outline-none"
                />
              </div>
              <div className="grid grid-cols-6 gap-2">
                {SOLID_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => applySolidBackground(hex)}
                    title={hex}
                    className={cn(
                      "aspect-square rounded-xl border transition hover:scale-110",
                      bgColor.toLowerCase() === hex.toLowerCase()
                        ? "border-[var(--accent)] ring-2 ring-[var(--accent-soft)]"
                        : "border-black/15"
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <select
                value={gradType}
                onChange={(e) => {
                  const t = e.target.value as "linear" | "radial";
                  setGradType(t);
                  applyGradient(gradC1, gradC2, gradAngle, t);
                }}
                className="atelier-input py-2 text-xs"
              >
                <option value="linear">Linear Gradient</option>
                <option value="radial">Radial Glow</option>
              </select>
              {gradType === "linear" && (
                <label className="block space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <span className="flex justify-between">
                    <span>Angle</span>
                    <span>{gradAngle}°</span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={gradAngle}
                    onChange={(e) => {
                      const a = Number(e.target.value);
                      setGradAngle(a);
                      applyGradient(gradC1, gradC2, a, gradType);
                    }}
                    className="w-full accent-[var(--accent)]"
                  />
                </label>
              )}
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="color"
                  value={gradC1}
                  onChange={(e) => {
                    setGradC1(e.target.value);
                    applyGradient(e.target.value, gradC2, gradAngle, gradType);
                  }}
                  className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border-strong)]"
                />
                <input
                  type="color"
                  value={gradC2}
                  onChange={(e) => {
                    setGradC2(e.target.value);
                    applyGradient(gradC1, e.target.value, gradAngle, gradType);
                  }}
                  className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border-strong)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {GRADIENT_PRESETS.map((gp) => (
                  <button
                    key={gp.name}
                    type="button"
                    onClick={() => {
                      setGradC1(gp.c1);
                      setGradC2(gp.c2);
                      setGradAngle(gp.angle);
                      applyGradient(gp.c1, gp.c2, gp.angle, "linear");
                    }}
                    className="overflow-hidden rounded-xl border border-[var(--border)] text-left transition hover:scale-[1.03]"
                  >
                    <div
                      className="h-10 w-full"
                      style={{ background: `linear-gradient(${gp.angle}deg, ${gp.c1}, ${gp.c2})` }}
                    />
                    <span className="block bg-[var(--surface-solid)] px-2 py-1 text-[10px] font-semibold">
                      {gp.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <label className="mt-2 flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] p-4 text-center text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)]">
            <CloudUpload className="h-5 w-5 text-[var(--accent)]" />
            <span>Upload Background Photo</span>
            <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, true)} />
          </label>
        </>
      )}

      {activeTab === "elements" && (
        <>
          <h2 className="font-editorial text-lg font-semibold">Shapes &amp; Vectors</h2>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: "rect", label: "Rectangle" },
                { id: "circle", label: "Circle" },
                { id: "triangle", label: "Triangle" },
                { id: "line", label: "Divider" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => addBasicShape(s.id)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold transition hover:border-[var(--accent)]"
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted)]" />
            <input
              type="text"
              value={elSearch}
              onChange={(e) => setElSearch(e.target.value)}
              placeholder="Search seals, hearts, leaves..."
              className="atelier-input py-1.5 pl-8 text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {["all", "wedding", "birthday", "business", "decorative", "basic"].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setElCat(c)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-[10px] font-bold capitalize transition",
                  elCat === c ? "bg-[var(--text)] text-[var(--bg)]" : "bg-[var(--surface-muted)] text-[var(--muted)]"
                )}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {filteredVectors.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => addVectorPreset(v)}
                className="flex flex-col items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-2.5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
              >
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill={v.fill}>
                  <path d={v.svgPath} />
                </svg>
                <span className="truncate text-[10px] font-semibold text-[var(--muted)]">
                  {v.name}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {activeTab === "images" && (
        <>
          <h2 className="font-editorial text-lg font-semibold">Image Studio</h2>
          <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-muted)] p-5 text-center text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent)]">
            <ImageIcon className="h-6 w-6 text-[var(--accent)]" />
            <span>Upload Photo or Logo</span>
            <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e, false)} />
          </label>

          <div className={cn("space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-3.5", !activeProps?.isImage && "opacity-50")}>
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
              Adjust Selected Image
            </p>
            {[
              { label: "Brightness", val: imgBrightness, min: -1, max: 1, step: 0.05, key: "brightness" as const },
              { label: "Contrast", val: imgContrast, min: -1, max: 1, step: 0.05, key: "contrast" as const },
              { label: "Saturation", val: imgSaturation, min: -1, max: 1, step: 0.05, key: "saturation" as const },
              { label: "Blur", val: imgBlur, min: 0, max: 1, step: 0.02, key: "blur" as const },
            ].map((s) => (
              <label key={s.key} className="block space-y-1 text-xs">
                <span className="flex justify-between font-medium text-[var(--text-secondary)]">
                  <span>{s.label}</span>
                  <span>{s.val.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  value={s.val}
                  onChange={(e) => applyImageFilters({ [s.key]: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </label>
            ))}

            <div className="flex gap-3 text-xs font-medium">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={imgGrayscale}
                  onChange={(e) => applyImageFilters({ grayscale: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Grayscale
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={imgSepia}
                  onChange={(e) => applyImageFilters({ sepia: e.target.checked })}
                  className="accent-[var(--accent)]"
                />
                Sepia
              </label>
            </div>

            <button
              type="button"
              onClick={() => applyImageFilters({ brightness: 0, contrast: 0, saturation: 0, blur: 0, grayscale: false, sepia: false })}
              className="w-full rounded-xl bg-[var(--danger-soft)] py-1.5 text-xs font-semibold text-[var(--danger)]"
            >
              Reset Filters
            </button>
          </div>
        </>
      )}

      {activeTab === "borders" && (
        <>
          <h2 className="font-editorial text-lg font-semibold">Borders &amp; Frames</h2>
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-2">
            <input
              type="color"
              value={frameColor}
              onChange={(e) => setFrameColor(e.target.value)}
              className="h-7 w-7 cursor-pointer rounded-md border-0"
            />
            <span className="font-mono text-xs uppercase text-[var(--text-secondary)]">{frameColor}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {FRAME_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyFrame(preset)}
                className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-3 text-center transition hover:border-[var(--accent)]"
              >
                <span
                  className="block h-12 w-9 bg-[var(--bg-alt)]"
                  style={{
                    border: `${Math.min(preset.strokeWidth, 4)}px ${preset.dash ? "dashed" : preset.double ? "double" : "solid"} ${frameColor}`,
                    borderRadius: Math.min(preset.rx, 10),
                  }}
                />
                <span className="text-[11px] font-semibold">{preset.label}</span>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[var(--muted)]">
            Last applied: {frameThickness}px stroke · {frameRadius}px radius
          </p>
          <button
            type="button"
            onClick={removeFrames}
            className="w-full rounded-xl bg-[var(--danger-soft)] py-2 text-xs font-semibold text-[var(--danger)]"
          >
            Remove Generated Borders
          </button>
        </>
      )}

      {activeTab === "brand" && (
        <>
          <h2 className="font-editorial text-lg font-semibold">{brandKit.brand_name}</h2>
          <p className="text-xs text-[var(--muted)]">
            Click a swatch to tint the selected element, or apply your full identity in one click.
          </p>
          <div className="grid grid-cols-5 gap-2">
            {[
              brandKit.primary_color,
              brandKit.secondary_color,
              brandKit.accent_color,
              brandKit.background_color,
              brandKit.ink_color,
            ].map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => {
                  const obj = canvasRef.current?.getActiveObject();
                  if (obj) {
                    updateActiveProp(obj.type === "line" ? { stroke: color } : { fill: color });
                  } else {
                    applySolidBackground(color);
                  }
                }}
                title={color}
                className="aspect-square rounded-xl border border-black/15 transition hover:scale-110"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => addTextPreset("brand-heading")}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              Add {brandKit.heading_font} Heading
            </button>
            <button
              type="button"
              onClick={() => addTextPreset("brand-body")}
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] py-2 text-xs font-semibold hover:border-[var(--accent)]"
            >
              Add {brandKit.body_font} Body
            </button>
            <button
              type="button"
              onClick={applyBrandTheme}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-strong)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Apply Brand Theme to Card
            </button>
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase text-[var(--muted)]">
              One-Click Color Palettes
            </p>
            <div className="grid grid-cols-2 gap-2">
              {CURATED_BRAND_PALETTES.map((pal) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() => applyPaletteToCard(pal)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-solid)] p-2 text-left transition hover:border-[var(--accent)]"
                >
                  <div className="mb-1.5 flex gap-1">
                    {[pal.bg, pal.primary, pal.secondary, pal.accent].map((sw) => (
                      <span
                        key={sw}
                        className="h-3.5 flex-1 rounded-sm border border-black/10"
                        style={{ backgroundColor: sw }}
                      />
                    ))}
                  </div>
                  <span className="block truncate text-[10px] font-semibold text-[var(--text)]">
                    {pal.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === "layers" && (
        <>
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-semibold">Layers</h2>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => {
                  const c = canvasRef.current;
                  const o = c?.getActiveObject();
                  if (c && o) {
                    c.bringToFront(o);
                    c.renderAll();
                    recordHistory(true);
                  }
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-solid)] p-1.5 hover:bg-[var(--surface-hover)]"
                title="Bring to Front"
              >
                <ArrowUpToLine className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const c = canvasRef.current;
                  const o = c?.getActiveObject();
                  if (c && o) {
                    c.sendToBack(o);
                    c.renderAll();
                    recordHistory(true);
                  }
                }}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-solid)] p-1.5 hover:bg-[var(--surface-hover)]"
                title="Send to Back"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <LayersPanel
            layers={layers}
            onSelect={(canvasIdx) => {
              const c = canvasRef.current;
              const obj = c?.getObjects()[canvasIdx];
              if (c && obj) {
                c.setActiveObject(obj);
                c.renderAll();
                syncInspector();
                syncLayers();
              }
            }}
            onToggleVisible={(canvasIdx) => {
              const c = canvasRef.current;
              const obj = c?.getObjects()[canvasIdx];
              if (c && obj) {
                obj.set("visible", obj.visible === false);
                c.renderAll();
                recordHistory(true);
              }
            }}
            onToggleLock={(canvasIdx) => {
              const c = canvasRef.current;
              const obj = c?.getObjects()[canvasIdx];
              if (c && obj) {
                const lock = !(obj.lockMovementX && obj.lockMovementY);
                obj.set({
                  lockMovementX: lock,
                  lockMovementY: lock,
                  lockScalingX: lock,
                  lockScalingY: lock,
                  lockRotation: lock,
                });
                c.renderAll();
                syncLayers();
              }
            }}
            onReorder={(fromDisplayIdx, toDisplayIdx) => {
              const c = canvasRef.current;
              if (!c) return;
              const total = c.getObjects().length;
              const fromCanvasIdx = total - 1 - fromDisplayIdx;
              const toCanvasIdx = total - 1 - toDisplayIdx;
              const obj = c.getObjects()[fromCanvasIdx];
              if (!obj) return;
              obj.moveTo(toCanvasIdx);
              c.renderAll();
              recordHistory(true);
            }}
          />
        </>
      )}
    </div>
  );

  const inspectorContent = (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h3 className="font-editorial text-lg font-semibold">
          {activeProps ? activeProps.name : "Document Canvas"}
        </h3>
        {activeProps && (
          <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold uppercase text-[var(--accent)]">
            {activeProps.type}
          </span>
        )}
      </div>

      {!activeProps ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-solid)] p-3.5 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Dimensions</span>
              <strong>{canvasWidth} × {canvasHeight} px</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Workspace</span>
              <strong className="truncate">{workspaceName}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Layers</span>
              <strong>{layers.length}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={open3DPreview}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--text)] py-2.5 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
          >
            <Box className="h-4 w-4 text-amber-400" />
            Inspect Card in 3D
          </button>

          <button
            type="button"
            onClick={applyBrandTheme}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--accent-soft)] py-2.5 text-xs font-semibold text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
          >
            <Sparkles className="h-4 w-4" />
            Apply Brand Kit
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeProps.isText && (
            <>
              <label className="block space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                Font Family
                <select
                  value={activeProps.fontFamily}
                  onChange={(e) => updateActiveProp({ fontFamily: e.target.value })}
                  className="atelier-input py-2 text-xs"
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                  Size
                  <input
                    type="number"
                    min={8}
                    max={180}
                    value={activeProps.fontSize || 24}
                    onChange={(e) => updateActiveProp({ fontSize: Number(e.target.value) || 24 })}
                    className="atelier-input py-1.5 text-xs"
                  />
                </label>
                <label className="space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                  Color
                  <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-1">
                    <input
                      type="color"
                      value={activeProps.fill}
                      onChange={(e) => updateActiveProp({ fill: e.target.value })}
                      className="h-7 w-7 cursor-pointer rounded-md border-0"
                    />
                    <span className="font-mono text-[10px] uppercase">{activeProps.fill}</span>
                  </div>
                </label>
              </div>

              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => updateActiveProp({ fontWeight: activeProps.fontWeight === "bold" ? "normal" : "bold" })}
                  className={cn("flex-1 rounded-xl border py-2 flex justify-center", activeProps.fontWeight === "bold" ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border)] bg-[var(--surface-solid)]")}
                >
                  <Bold className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateActiveProp({ fontStyle: activeProps.fontStyle === "italic" ? "normal" : "italic" })}
                  className={cn("flex-1 rounded-xl border py-2 flex justify-center", activeProps.fontStyle === "italic" ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border)] bg-[var(--surface-solid)]")}
                >
                  <Italic className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateActiveProp({ underline: !activeProps.underline })}
                  className={cn("flex-1 rounded-xl border py-2 flex justify-center", activeProps.underline ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border)] bg-[var(--surface-solid)]")}
                >
                  <Underline className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex gap-1">
                {(["left", "center", "right"] as const).map((al) => {
                  const Icon = al === "left" ? AlignLeft : al === "right" ? AlignRight : AlignCenter;
                  return (
                    <button
                      key={al}
                      type="button"
                      onClick={() => updateActiveProp({ textAlign: al })}
                      className={cn("flex-1 rounded-xl border py-1.5 flex justify-center", activeProps.textAlign === al ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border)] bg-[var(--surface-solid)]")}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>

              <label className="block space-y-1 text-xs">
                <span className="flex justify-between font-medium text-[var(--text-secondary)]">
                  <span>Letter Spacing</span>
                  <span>{activeProps.charSpacing}</span>
                </span>
                <input
                  type="range"
                  min={-50}
                  max={400}
                  value={activeProps.charSpacing || 0}
                  onChange={(e) => updateActiveProp({ charSpacing: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </label>

              <label className="block space-y-1 text-xs">
                <span className="flex justify-between font-medium text-[var(--text-secondary)]">
                  <span>Line Height</span>
                  <span>{(activeProps.lineHeight || 1.2).toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min={0.8}
                  max={2.4}
                  step={0.05}
                  value={activeProps.lineHeight || 1.2}
                  onChange={(e) => updateActiveProp({ lineHeight: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </label>
            </>
          )}

          {!activeProps.isText && !activeProps.isImage && (
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                Fill
                <input
                  type="color"
                  value={activeProps.fill}
                  onChange={(e) => updateActiveProp({ fill: e.target.value })}
                  className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border-strong)]"
                />
              </label>
              <label className="space-y-1 text-xs font-semibold text-[var(--text-secondary)]">
                Stroke
                <input
                  type="color"
                  value={activeProps.stroke}
                  onChange={(e) => updateActiveProp({ stroke: e.target.value })}
                  className="h-9 w-full cursor-pointer rounded-xl border border-[var(--border-strong)]"
                />
              </label>
              <label className="col-span-2 space-y-1 text-xs">
                <span className="flex justify-between font-medium text-[var(--text-secondary)]">
                  <span>Stroke Width</span>
                  <span>{activeProps.strokeWidth}px</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={activeProps.strokeWidth}
                  onChange={(e) => updateActiveProp({ strokeWidth: Number(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                />
              </label>
            </div>
          )}

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between font-medium text-[var(--text-secondary)]">
              <span>Opacity</span>
              <span>{activeProps.opacity}%</span>
            </span>
            <input
              type="range"
              min={5}
              max={100}
              value={activeProps.opacity}
              onChange={(e) => updateActiveProp({ opacity: Number(e.target.value) / 100 })}
              className="w-full accent-[var(--accent)]"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="flex justify-between font-medium text-[var(--text-secondary)]">
              <span>Rotation</span>
              <span>{activeProps.angle}°</span>
            </span>
            <input
              type="range"
              min={-180}
              max={180}
              value={activeProps.angle}
              onChange={(e) => updateActiveProp({ angle: Number(e.target.value) })}
              className="w-full accent-[var(--accent)]"
            />
          </label>

          {activeProps.isImage && (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const o = canvasRef.current?.getActiveObject();
                  if (o) updateActiveProp({ flipX: !o.flipX });
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] py-2 text-xs font-semibold"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip H
              </button>
              <button
                type="button"
                onClick={() => {
                  const o = canvasRef.current?.getActiveObject();
                  if (o) updateActiveProp({ flipY: !o.flipY });
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] py-2 text-xs font-semibold"
              >
                <FlipVertical2 className="h-3.5 w-3.5" /> Flip V
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 border-t border-[var(--border)] pt-3">
            <button
              type="button"
              onClick={duplicateActive}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
            >
              <Copy className="h-3.5 w-3.5" /> Duplicate
            </button>
            <button
              type="button"
              onClick={deleteActive}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--danger-soft)] py-2 text-xs font-semibold text-[var(--danger)] hover:opacity-85"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg)]">
      {/* Studio Top Bar */}
      <header className="z-30 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface-solid)]/92 px-3 py-2 backdrop-blur-xl sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/dashboard"
            title="Back to Dashboard"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] transition hover:bg-[var(--surface-hover)]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSaveState("dirty");
            }}
            aria-label="Design title"
            className="min-w-[110px] max-w-[180px] rounded-xl border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-[var(--text)] outline-none focus:border-[var(--accent)] focus:bg-[var(--surface)] sm:max-w-[230px]"
          />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setSaveState("dirty");
            }}
            className="hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-semibold outline-none md:block"
          >
            {CARD_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setActiveTab("background")}
            title="Resize card format"
            className="hidden rounded-full bg-[var(--surface-muted)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)] transition hover:bg-[var(--surface-hover)] hover:text-[var(--text)] xl:inline-flex"
          >
            {docWidth}×{docHeight}
          </button>
          <span
            className={cn(
              "hidden items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:inline-flex",
              saveState === "saved"
                ? "bg-[var(--sage-soft)] text-[var(--sage)]"
                : saveState === "saving"
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
            )}
          >
            {saveState === "saving" ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <CheckCircle2 className="h-3 w-3" />
            )}
            {saveState === "saved" ? "Saved" : saveState === "saving" ? "Saving" : "Unsaved"}
          </span>
        </div>

        {/* Center Undo/Zoom/3D */}
        <div className="hidden items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1 lg:flex">
          <button
            type="button"
            disabled={!canUndo}
            onClick={handleUndo}
            title="Undo (Ctrl+Z)"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-solid)] disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={handleRedo}
            title="Redo (Ctrl+Y)"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-solid)] disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <div className="mx-1 h-4 w-px bg-[var(--border-strong)]" />
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.3, Number((z - 0.1).toFixed(2))))}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-solid)]"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[42px] text-center text-[11px] font-bold">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.1).toFixed(2))))}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-solid)]"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            title="Reset zoom"
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-solid)]"
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </button>
          <div className="mx-1 h-4 w-px bg-[var(--border-strong)]" />
          <button
            type="button"
            onClick={open3DPreview}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--text)] px-3 py-1.5 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
          >
            <Box className="h-3.5 w-3.5 text-amber-400" />
            3D View
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={open3DPreview}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--text)] text-[var(--bg)] lg:hidden"
            title="3D View"
          >
            <Box className="h-4 w-4 text-amber-400" />
          </button>
          <ThemeToggle />
          <button
            type="button"
            onClick={openShareModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button
            type="button"
            onClick={() => saveCurrentDesign()}
            disabled={saveState === "saving"}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)]"
          >
            <CloudUpload className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            type="button"
            onClick={saveAsTemplate}
            className="hidden items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-hover)] xl:inline-flex"
          >
            <SwatchBook className="h-3.5 w-3.5" />
            Save Template
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[var(--accent-strong)]"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export</span>
              <ChevronDown className="h-3 w-3" />
            </button>
            <AnimatePresence>
              {exportOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  className="glass-panel-strong absolute right-0 top-11 z-50 w-48 overflow-hidden rounded-2xl p-1.5"
                >
                  {[
                    { id: "png" as const, label: "PNG (2× Retina)" },
                    { id: "jpeg" as const, label: "JPEG High Quality" },
                    { id: "svg" as const, label: "SVG Vector" },
                    { id: "pdf" as const, label: "Print-Ready PDF" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleExport(opt.id)}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    >
                      <Download className="h-3.5 w-3.5 text-[var(--accent)]" />
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Icon Rail */}
        <aside className="hidden w-[68px] shrink-0 flex-col items-center gap-1 border-r border-[var(--border)] bg-[var(--surface-solid)]/80 py-3 lg:flex">
          {DRAWER_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex w-14 flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition",
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Left Tool Drawer */}
        <aside className="hidden w-[264px] shrink-0 overflow-y-auto border-r border-[var(--border)] bg-[var(--surface-card)] lg:block">
          {drawerContent}
        </aside>

        {/* Center Canvas Desk */}
        <main className="atelier-desk-bg relative flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Quick Alignment Bar */}
          <div className="flex shrink-0 flex-wrap items-center justify-center gap-1 border-b border-[var(--border)] bg-[var(--surface-solid)]/80 px-3 py-1.5 backdrop-blur-md">
            {(
              [
                { mode: "left" as const, icon: AlignLeft, title: "Align Left" },
                { mode: "centerX" as const, icon: AlignCenter, title: "Center Horizontally" },
                { mode: "right" as const, icon: AlignRight, title: "Align Right" },
                { mode: "top" as const, icon: ArrowUpToLine, title: "Align Top" },
                { mode: "centerY" as const, icon: Minus, title: "Center Vertically" },
                { mode: "bottom" as const, icon: ArrowDownToLine, title: "Align Bottom" },
              ]
            ).map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.mode}
                  type="button"
                  disabled={!activeProps}
                  onClick={() => alignActive(btn.mode)}
                  title={btn.title}
                  className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-30"
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
            <div className="mx-1 h-4 w-px bg-[var(--border-strong)]" />
            <button type="button" disabled={!activeProps?.isMulti} onClick={groupSelection} title="Group" className="rounded-lg p-1.5 hover:bg-[var(--surface-hover)] disabled:opacity-30">
              <Group className="h-3.5 w-3.5" />
            </button>
            <button type="button" disabled={!activeProps?.isGroup} onClick={ungroupSelection} title="Ungroup" className="rounded-lg p-1.5 hover:bg-[var(--surface-hover)] disabled:opacity-30">
              <Ungroup className="h-3.5 w-3.5" />
            </button>
            <button type="button" disabled={!activeProps} onClick={duplicateActive} title="Duplicate" className="rounded-lg p-1.5 hover:bg-[var(--surface-hover)] disabled:opacity-30">
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button type="button" disabled={!activeProps} onClick={deleteActive} title="Delete" className="rounded-lg p-1.5 text-[var(--danger)] hover:bg-[var(--danger-soft)] disabled:opacity-30">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <div className="mx-1 h-4 w-px bg-[var(--border-strong)]" />
            <label className="inline-flex cursor-pointer items-center gap-1.5 px-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={snapGuides}
                onChange={(e) => setSnapGuides(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--accent)]"
              />
              Snap Guides
            </label>
          </div>

          {/* Scrollable Canvas Stage */}
          <div className="flex flex-1 items-center justify-center overflow-auto p-8 pb-24 lg:pb-10">
            <div
              className="relative transition-transform duration-200"
              style={{
                width: docWidth * zoom,
                height: docHeight * zoom,
              }}
            >
              <div
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                  width: docWidth,
                  height: docHeight,
                }}
                className="overflow-hidden rounded-[6px] bg-white shadow-[0_28px_70px_-16px_rgba(38,24,10,0.28),0_4px_12px_rgba(38,24,10,0.08)] ring-1 ring-black/10"
              >
                <canvas ref={canvasElRef} width={docWidth} height={docHeight} />
              </div>
              {!ready && (
                <div className="absolute inset-0 flex items-center justify-center rounded-md bg-[var(--surface)]/80 backdrop-blur-sm">
                  <Loader2 className="h-6 w-6 animate-spin text-[var(--accent)]" />
                </div>
              )}
            </div>
          </div>

          {/* Mobile Drawer Trigger Pills */}
          <div className="glass-panel fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-2 rounded-2xl px-3 py-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobilePanel("tools")}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-solid)] py-2 text-xs font-semibold border border-[var(--border)]"
            >
              <Shapes className="h-3.5 w-3.5 text-[var(--accent)]" />
              Tools
            </button>
            <button
              type="button"
              onClick={() => setMobilePanel("inspector")}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-solid)] py-2 text-xs font-semibold border border-[var(--border)]"
            >
              <PenTool className="h-3.5 w-3.5 text-[var(--sage)]" />
              Properties
            </button>
          </div>
        </main>

        {/* Right Contextual Inspector */}
        <aside className="hidden w-[256px] shrink-0 overflow-y-auto border-l border-[var(--border)] bg-[var(--surface-card)] lg:block">
          {inspectorContent}
        </aside>
      </div>

      {/* Mobile Sheets */}
      <AnimatePresence>
        {mobilePanel !== "none" && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobilePanel("none")}
              className="fixed inset-0 bg-stone-950/35 backdrop-blur-xs"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              className="glass-panel-strong fixed inset-x-0 bottom-0 z-10 max-h-[75dvh] overflow-y-auto rounded-t-3xl"
            >
              <div className="sticky top-0 flex items-center justify-between border-b border-[var(--border)] bg-[var(--surface-solid)] px-4 py-3">
                <div className="flex gap-1 overflow-x-auto">
                  {mobilePanel === "tools"
                    ? DRAWER_TABS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setActiveTab(t.id)}
                          className={cn(
                            "shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold",
                            activeTab === t.id ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--muted)]"
                          )}
                        >
                          {t.label}
                        </button>
                      ))
                    : <span className="text-sm font-semibold">Properties</span>}
                </div>
                <button type="button" onClick={() => setMobilePanel("none")} className="rounded-lg p-1.5 text-[var(--muted)]">
                  <X className="h-4 w-4" />
                </button>
              </div>
              {mobilePanel === "tools" ? drawerContent : inspectorContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Interactive 3D Preview Overlay */}
      <AnimatePresence>
        {show3D && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-[var(--bg)]/94 backdrop-blur-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-5 py-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent)]">
                <Box className="h-3.5 w-3.5" />
                Live 3D Inspection
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                {(["stand", "table", "float", "front"] as CardPose[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPose3D(p)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize",
                      pose3D === p ? "bg-[var(--text)] text-[var(--bg)]" : "bg-[var(--surface-muted)] text-[var(--muted)]"
                    )}
                  >
                    {p === "table" ? "Tabletop" : p}
                  </button>
                ))}
                <div className="mx-1 h-4 w-px bg-[var(--border-strong)]" />
                {(["matte", "foil", "pearl", "linen"] as CardFinish[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFinish3D(f)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize",
                      finish3D === f ? "bg-[var(--sage-soft)] text-[var(--sage)]" : "bg-[var(--surface-muted)] text-[var(--muted)]"
                    )}
                  >
                    {f}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setFlipped3D((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-solid)] px-2.5 py-1 text-xs font-semibold"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" />
                  Flip
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShow3D(false)}
                className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-strong)]"
              >
                Back to 2D Edit
              </button>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center p-6">
              <Card3DStage
                flipped={flipped3D}
                finish={finish3D}
                pose={pose3D}
                className="h-[min(68vh,540px)] w-full"
                aspectStyle={{
                  width: docWidth >= docHeight ? "min(82vw, 520px)" : "min(72vw, 350px)",
                  aspectRatio: `${docWidth} / ${docHeight}`,
                }}
                front={
                  <img
                    src={preview3DUrl}
                    alt={title}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                }
                back={
                  <div className="flex h-full w-full flex-col items-center justify-between bg-[#faf6f0] p-8 text-center text-[#1c1917]">
                    <span className="rounded-full border border-[#b45309]/30 px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase text-[#b45309]">
                      {category}
                    </span>
                    <div className="space-y-2">
                      <h3 className="font-editorial text-3xl font-semibold">{title}</h3>
                      <p className="text-xs text-stone-600">{workspaceName}</p>
                    </div>
                    <p className="font-editorial text-sm font-semibold text-[#b45309]">
                      CardHub Atelier · {docWidth}×{docHeight}
                    </p>
                  </div>
                }
              />
              <p className="mt-3 text-xs font-medium text-[var(--muted)]">
                Drag anywhere around the card to rotate smoothly in 3D space.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <Modal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        eyebrow="PUBLIC 3D SHARE LINK"
        title="Publish & Share Card"
        description="Share an interactive 3D hosted view of this design with guests or clients."
      >
        <div className="space-y-4">
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5 text-sm font-medium">
            <span>Public Link Enabled</span>
            <input
              type="checkbox"
              checked={sharePublic}
              onChange={(e) => syncShare({ is_public: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-3.5 text-sm font-medium">
            <span>Allow Visitors to Remix</span>
            <input
              type="checkbox"
              checked={shareRemix}
              onChange={(e) => syncShare({ allow_remix: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
          {sharePublic && shareUrl && (
            <div className="flex items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-2">
              <input readOnly value={shareUrl} className="w-full bg-transparent px-2 text-xs outline-none" />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl);
                  toast("Copied share URL!");
                }}
                className="rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Copy
              </button>
              <a href={shareUrl} target="_blank" rel="noreferrer" className="rounded-xl border border-[var(--border-strong)] p-1.5">
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
