import "dotenv/config";
import { seedDatabase } from "./ensure-seeded";

async function main() {
  console.log("Seeding Brilliant Institute of Professional Studies database...");

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required to seed the admin account."
    );
  }

  await seedDatabase({ syncAdminPassword: true });
  console.log("Database seed completed successfully.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
