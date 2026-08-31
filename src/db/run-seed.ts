import "dotenv/config";
import { seedDatabase } from "./seed";

async function main() {
  await seedDatabase();
  console.log("Seeding selesai!");
  process.exit(0);
}

main().catch((err) => {
  console.error("Gagal seeding:", err);
  process.exit(1);
});
