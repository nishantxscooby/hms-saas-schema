import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const connectionString = process.env.POSTGRES_URL ?? "postgres://localhost:5432/hms";

async function main() {
  const client = new pg.Client({ connectionString });
  await client.connect();
  try {
    const sql = readFileSync(join(root, "postgres", "schema.sql"), "utf8");
    await client.query(sql);
    await client.query("INSERT INTO schema_migrations (name) VALUES ($1) ON CONFLICT (name) DO NOTHING", [
      "001_schema",
    ]);
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
