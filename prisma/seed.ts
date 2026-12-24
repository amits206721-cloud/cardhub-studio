import { prisma } from "../src/lib/prisma";
import { seedStarterTemplates } from "../src/lib/services/template-service";
import { getOrCreateDemoUser } from "../src/lib/services/auth-service";

async function main() {
  const added = await seedStarterTemplates();
  console.log(`Seeded starter templates (${added} new).`);
  const demo = await getOrCreateDemoUser();
  console.log(`Verified demo workspace owner: ${demo.email}`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
