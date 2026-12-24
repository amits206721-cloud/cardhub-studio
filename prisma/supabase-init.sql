-- CardHub Studio v1.0 — Production PostgreSQL Schema (Supabase)
-- Matches prisma/schema.postgresql.prisma 1:1 with indexes and RLS lock-down.

CREATE TABLE IF NOT EXISTS "public"."users" (
  "id" SERIAL PRIMARY KEY,
  "email" TEXT NOT NULL,
  "full_name" TEXT NOT NULL,
  "password_hash" TEXT NOT NULL,
  "avatar_color" TEXT NOT NULL DEFAULT '#B45309',
  "is_demo" BOOLEAN NOT NULL DEFAULT FALSE,
  "active_workspace_id" INTEGER,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "public"."users" ("email");

CREATE TABLE IF NOT EXISTS "public"."sessions" (
  "id" TEXT PRIMARY KEY,
  "user_id" INTEGER NOT NULL REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "expires_at" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "sessions_user_id_idx" ON "public"."sessions" ("user_id");

CREATE TABLE IF NOT EXISTS "public"."workspaces" (
  "id" SERIAL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "owner_id" INTEGER NOT NULL,
  "plan_tier" TEXT NOT NULL DEFAULT 'free',
  "brand_kit_json" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS "workspaces_slug_key" ON "public"."workspaces" ("slug");

CREATE TABLE IF NOT EXISTS "public"."workspace_members" (
  "id" SERIAL PRIMARY KEY,
  "workspace_id" INTEGER NOT NULL REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "user_id" INTEGER NOT NULL REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "role" TEXT NOT NULL DEFAULT 'owner',
  "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS "workspace_members_workspace_id_user_id_key" ON "public"."workspace_members" ("workspace_id", "user_id");
CREATE INDEX IF NOT EXISTS "workspace_members_workspace_id_idx" ON "public"."workspace_members" ("workspace_id");
CREATE INDEX IF NOT EXISTS "workspace_members_user_id_idx" ON "public"."workspace_members" ("user_id");

CREATE TABLE IF NOT EXISTS "public"."designs" (
  "id" SERIAL PRIMARY KEY,
  "workspace_id" INTEGER NOT NULL REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "owner_id" INTEGER REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "title" TEXT NOT NULL DEFAULT 'Untitled Design',
  "description" TEXT NOT NULL DEFAULT '',
  "category" TEXT NOT NULL DEFAULT 'General',
  "width" INTEGER NOT NULL DEFAULT 500,
  "height" INTEGER NOT NULL DEFAULT 700,
  "thumbnail" TEXT,
  "canvas_data" TEXT NOT NULL,
  "is_favorite" BOOLEAN NOT NULL DEFAULT FALSE,
  "share_token" TEXT,
  "is_public" BOOLEAN NOT NULL DEFAULT FALSE,
  "allow_remix" BOOLEAN NOT NULL DEFAULT TRUE,
  "view_count" INTEGER NOT NULL DEFAULT 0,
  "version" INTEGER NOT NULL DEFAULT 1,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS "designs_share_token_key" ON "public"."designs" ("share_token");
CREATE INDEX IF NOT EXISTS "designs_workspace_id_idx" ON "public"."designs" ("workspace_id");
CREATE INDEX IF NOT EXISTS "designs_owner_id_idx" ON "public"."designs" ("owner_id");
CREATE INDEX IF NOT EXISTS "designs_share_token_idx" ON "public"."designs" ("share_token");

CREATE TABLE IF NOT EXISTS "public"."templates" (
  "id" SERIAL PRIMARY KEY,
  "workspace_id" INTEGER REFERENCES "public"."workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "created_by_id" INTEGER,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL DEFAULT 'General',
  "description" TEXT NOT NULL DEFAULT '',
  "width" INTEGER NOT NULL DEFAULT 500,
  "height" INTEGER NOT NULL DEFAULT 700,
  "thumbnail" TEXT,
  "canvas_data" TEXT NOT NULL,
  "is_featured" BOOLEAN NOT NULL DEFAULT FALSE,
  "is_public" BOOLEAN NOT NULL DEFAULT TRUE,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "templates_workspace_id_idx" ON "public"."templates" ("workspace_id");

-- Lock down Supabase Data API (Next.js server accesses DB directly via Prisma server role)
ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."workspaces" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."workspace_members" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."designs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."templates" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "public"."users" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."sessions" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."workspaces" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."workspace_members" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."designs" FROM anon, authenticated;
REVOKE ALL ON TABLE "public"."templates" FROM anon, authenticated;
