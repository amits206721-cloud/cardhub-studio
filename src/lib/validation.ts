import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
  remember: z.boolean().optional().default(true),
});

export const registerSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  full_name: z.string().trim().min(1, "Please enter your full name.").max(120),
  password: z.string().min(6, "Password must be at least 6 characters."),
  workspace_name: z.string().trim().max(120).optional().default(""),
});

export const saveDesignSchema = z.object({
  design_id: z.number().int().positive().nullable().optional(),
  title: z.string().trim().max(160).optional().default("Untitled Invitation"),
  category: z.string().trim().max(64).optional(),
  description: z.string().optional(),
  width: z.number().int().min(100).max(4000).optional().default(500),
  height: z.number().int().min(100).max(4000).optional().default(700),
  thumbnail: z.string().nullable().optional(),
  canvas_data: z.record(z.unknown()),
});

export const createProjectSchema = z.object({
  title: z.string().trim().max(160).optional().default("Untitled Project"),
  category: z.string().trim().max(64).optional().default("General"),
  description: z.string().optional().default(""),
  width: z.number().int().min(100).max(4000).optional().default(500),
  height: z.number().int().min(100).max(4000).optional().default(700),
  thumbnail: z.string().nullable().optional(),
  canvas_data: z
    .record(z.unknown())
    .optional()
    .default({ version: "5.3.1", objects: [], background: "#faf6f0" }),
});

export const patchProjectSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty.").max(160).optional(),
    description: z.string().optional(),
    category: z.string().trim().max(64).optional(),
    is_favorite: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "No valid fields supplied.",
  });

export const bulkProjectsSchema = z.object({
  ids: z.array(z.number().int().positive()),
  action: z.enum(["favorite", "unfavorite", "delete"]),
});

export const shareProjectSchema = z.object({
  is_public: z.boolean().optional(),
  allow_remix: z.boolean().optional(),
  regenerate: z.boolean().optional().default(false),
});

export const saveTemplateSchema = z.object({
  name: z.string().trim().min(1, "Template name is required.").max(160),
  category: z.string().trim().max(64).default("Custom"),
  description: z.string().optional().default("Saved from CardHub Studio"),
  width: z.number().int().min(100).max(4000).optional().default(500),
  height: z.number().int().min(100).max(4000).optional().default(700),
  thumbnail: z.string(),
  canvas_data: z.record(z.unknown()),
});

export const createWorkspaceSchema = z.object({
  name: z.string().trim().min(1, "Workspace name cannot be empty.").max(120),
  plan_tier: z.enum(["free", "pro", "team"]).optional().default("free"),
});

export const switchWorkspaceSchema = z.object({
  workspace_id: z.coerce.number().int().positive(),
});

export const brandKitSchema = z.object({
  brand_name: z.string().trim().max(120).optional(),
  tagline: z.string().trim().max(120).optional(),
  primary_color: z.string().trim().max(32).optional(),
  secondary_color: z.string().trim().max(32).optional(),
  accent_color: z.string().trim().max(32).optional(),
  background_color: z.string().trim().max(32).optional(),
  ink_color: z.string().trim().max(32).optional(),
  heading_font: z.string().trim().max(80).optional(),
  body_font: z.string().trim().max(80).optional(),
});

export const patchWorkspaceSchema = z.object({
  name: z.string().trim().min(1, "Workspace name cannot be empty.").max(120).optional(),
  brand_kit: brandKitSchema.optional(),
});

export const createCheckoutSchema = z.object({
  plan_tier: z.enum(["pro", "team"]),
  billing_cycle: z.enum(["monthly", "annual"]).default("monthly"),
});

export const syncCheckoutSchema = z.object({
  session_id: z.string().trim().min(1, "Missing checkout session ID.").max(255),
});

export const inviteMemberSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  role: z.enum(["editor", "viewer"]).optional().default("editor"),
});

export const updateMemberRoleSchema = z.object({
  role: z.enum(["editor", "viewer"]),
});
