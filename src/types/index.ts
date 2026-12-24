export interface BrandKit {
  brand_name: string;
  tagline: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  ink_color: string;
  heading_font: string;
  body_font: string;
}

export type BillingCycle = "monthly" | "annual";
export type BillingMode = "test" | "live" | "unconfigured";

export interface PlanTier {
  name: string;
  price: string;
  annualPrice: string;
  monthlyCents: number;
  annualTotalCents: number;
  description: string;
  max_projects: number;
  max_templates: number;
  max_members: number;
  max_storage_mb: number;
  allow_brand_kit: boolean;
  allow_public_share: boolean;
}

export interface BillingSummaryDTO {
  configured: boolean;
  mode: BillingMode;
  plan_tier: PlanTierKey;
  billing_cycle: BillingCycle | null;
  subscription_status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  has_customer: boolean;
}

export type PlanTierKey = "free" | "pro" | "team";
export type MemberRole = "owner" | "editor" | "viewer";

export interface UserDTO {
  id: number;
  email: string;
  full_name: string;
  initials: string;
  avatar_color: string;
  is_demo: boolean;
  active_workspace_id: number | null;
  created_at: string | null;
}

export interface WorkspaceDTO {
  id: number;
  name: string;
  slug: string;
  owner_id: number;
  plan_tier: string;
  brand_kit: BrandKit;
  member_count: number;
  created_at: string | null;
  billing_cycle?: BillingCycle | null;
  subscription_status?: string;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean;
  has_stripe_customer?: boolean;
  role?: MemberRole;
  is_active?: boolean;
}

export interface WorkspaceMemberDTO {
  id: number;
  workspace_id: number;
  user_id: number;
  role: MemberRole;
  joined_at: string | null;
  user: UserDTO | null;
}

export interface WorkspaceUsageDTO {
  plan_tier: string;
  plan_name: string;
  plan_price: string;
  projects: number;
  max_projects: number;
  templates: number;
  max_templates: number;
  public_shares: number;
  total_views: number;
  members: number;
  max_members: number;
  storage_mb: number;
  max_storage_mb: number;
}

export interface DesignDTO {
  id: number;
  workspace_id: number;
  owner_id: number | null;
  title: string;
  description: string;
  category: string;
  width: number;
  height: number;
  thumbnail: string | null;
  is_favorite: boolean;
  is_public: boolean;
  allow_remix: boolean;
  share_token: string | null;
  view_count: number;
  version: number;
  created_at: string | null;
  updated_at: string | null;
  canvas_data?: Record<string, unknown>;
}

export interface TemplateDTO {
  id: number;
  workspace_id: number | null;
  name: string;
  category: string;
  description: string;
  width: number;
  height: number;
  thumbnail: string | null;
  is_featured: boolean;
  is_public: boolean;
  created_at: string | null;
  canvas_data?: Record<string, unknown>;
}

export interface CanvasPresetFormat {
  id: string;
  label: string;
  subtitle: string;
  width: number;
  height: number;
  category: string;
  accent: string;
  icon: string;
}
