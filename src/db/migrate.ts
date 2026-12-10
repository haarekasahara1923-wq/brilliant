import "dotenv/config";
import { migrate } from "drizzle-orm/neon-http/migrator";
import { db } from "./index";

async function main() {
  console.log("Running Drizzle migrations against Neon PostgreSQL...");
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migrations applied successfully.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Migration error:", err);
    process.exit(1);
  });
