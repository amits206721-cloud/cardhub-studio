import assert from "node:assert/strict";
import { describe, it, after } from "node:test";
import { prisma } from "../src/lib/prisma";
import {
  authenticateUser,
  getActiveWorkspace,
  registerUser,
} from "../src/lib/services/auth-service";
import {
  bulkUpdateDesigns,
  deleteDesign,
  duplicateDesign,
  getDesignForWorkspace,
  remixSharedDesign,
  saveDesign,
  toggleShare,
  updateDesignMeta,
} from "../src/lib/services/project-service";
import {
  deleteWorkspaceTemplate,
  listTemplates,
  saveWorkspaceTemplate,
} from "../src/lib/services/template-service";
import {
  addMemberByEmail,
  createWorkspace,
  removeMember,
  switchWorkspace,
  updateWorkspace,
} from "../src/lib/services/workspace-service";

const createdEmails: string[] = [];

async function makeTestUser(tag: string, workspaceName?: string) {
  const email = `test-${tag}-${Date.now()}@cardhub.test`;
  createdEmails.push(email);
  const user = await registerUser({
    email,
    fullName: `${tag} Tester`,
    password: "password123",
    workspaceName,
  });
  const ws = await getActiveWorkspace(user);
  return { user, ws, email };
}

describe("CardHub TypeScript Services Integration", () => {
  after(async () => {
    for (const email of createdEmails) {
      const user = await prisma.user.findUnique({ where: { email } });
      if (user) {
        await prisma.workspace.deleteMany({ where: { ownerId: user.id } });
        await prisma.user.delete({ where: { id: user.id } });
      }
    }
    await prisma.$disconnect();
  });

  it("verifies migrated legacy demo user and curated templates", async () => {
    const demo = await prisma.user.findUnique({ where: { email: "demo@cardhub.studio" } });
    assert.ok(demo, "Migrated demo user should exist");
    const templates = await listTemplates({ workspaceId: null });
    assert.ok(templates.length >= 18, `Expected >= 18 starter templates, got ${templates.length}`);
  });

  it("supports registration, auth, tenant isolation, CRUD, share & remix", async () => {
    const alice = await makeTestUser("alice", "Alice Atelier");
    const authed = await authenticateUser(alice.email, "password123");
    assert.equal(authed?.id, alice.user.id);
    assert.equal(await authenticateUser(alice.email, "wrongpass"), null);

    // Create & share design
    const design = await saveDesign({
      workspace: alice.ws,
      user: alice.user,
      title: "Alice Gala Card",
      category: "Events",
      width: 500,
      height: 700,
      canvasData: { version: "5.3.1", objects: [] },
    });
    const shared = await toggleShare(design, { isPublic: true, allowRemix: true });
    assert.ok(shared.shareToken);

    // Duplicate & update & bulk favorite
    const copy = await duplicateDesign(design, alice.ws, alice.user);
    await updateDesignMeta(copy, { title: "Alice Gala V2", is_favorite: true });
    const affected = await bulkUpdateDesigns(alice.ws.id, [design.id, copy.id], "favorite");
    assert.equal(affected, 2);

    // Tenant isolation with Bob
    const bob = await makeTestUser("bob", "Bob Studio");
    assert.equal(await getDesignForWorkspace(design.id, bob.ws.id), null);

    // Bob CAN remix Alice's public share
    const remixed = await remixSharedDesign(shared.shareToken!, bob.ws, bob.user);
    assert.equal(remixed.workspaceId, bob.ws.id);
    assert.equal(remixed.title, "Alice Gala Card (Remix)");

    await deleteDesign(copy.id);
  });

  it("supports unlimited free workspace collaboration, switching, and custom templates", async () => {
    const owner = await makeTestUser("owner", "Main Agency");
    const collab = await makeTestUser("collab", "Collab Personal");

    // All workspaces are 100% free & unlimited (no member cap)
    const added = await addMemberByEmail(owner.ws, collab.email, "editor");
    assert.equal(added.role, "editor");

    // Upgrade to Pro and invite
    const upgraded = await updateWorkspace(owner.ws, {
      planTier: "pro",
      brandKit: { primary_color: "#112233", brand_name: "Main Brand" },
    });
    assert.equal(upgraded.planTier, "pro");

    const member = await addMemberByEmail(upgraded, collab.email, "editor");
    assert.equal(member.role, "editor");

    // Custom template lifecycle
    const tpl = await saveWorkspaceTemplate({
      workspace: upgraded,
      user: owner.user,
      name: "Agency Custom Card",
      category: "Custom",
      thumbnail: "data:image/png;base64,AAA",
      canvasData: { version: "5.3.1", objects: [] },
    });
    await deleteWorkspaceTemplate(upgraded, tpl.id);

    // Second workspace & switch
    const ws2 = await createWorkspace(owner.user, "Second Brand", "free");
    const switched = await switchWorkspace(owner.user, ws2.id);
    assert.equal(switched.id, ws2.id);

    await removeMember(upgraded, member.id);
  });
});
