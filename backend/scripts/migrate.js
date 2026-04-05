/**
 * Applies ordered SQL files from backend/migrations/ once each.
 * Tracked in table `schema_migrations`. Safe for Render: runs before listen in server.js.
 *
 * Env:
 *   RUN_MIGRATIONS_ON_START=false  — skip all migrations
 *   SKIP_DEMO_SEED=true            — skip 002_* seed file (empty production DB)
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const { pool } = require("../config/db");

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

async function runMigrations() {
  if (process.env.RUN_MIGRATIONS_ON_START === "false") {
    console.log("[migrate] Skipped (RUN_MIGRATIONS_ON_START=false)");
    return;
  }

  const dir = path.join(__dirname, "..", "migrations");
  if (!fs.existsSync(dir)) {
    console.log("[migrate] No migrations directory");
    return;
  }

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const client = await pool.connect();
  try {
    await ensureMigrationsTable(client);

    for (const file of files) {
      const done = await client.query("SELECT 1 FROM schema_migrations WHERE name = $1", [file]);
      if (done.rowCount > 0) continue;

      if (file.startsWith("002") && process.env.SKIP_DEMO_SEED === "true") {
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        console.log("[migrate] Recorded skip for demo seed:", file, "(SKIP_DEMO_SEED=true)");
        continue;
      }

      const full = path.join(dir, file);
      const sql = fs.readFileSync(full, "utf8");

      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        await client.query("COMMIT");
        console.log("[migrate] Applied:", file);
      } catch (e) {
        await client.query("ROLLBACK");
        console.error("[migrate] Failed:", file, e.message);
        throw e;
      }
    }
  } finally {
    client.release();
  }
}

module.exports = { runMigrations };

if (require.main === module) {
  runMigrations()
    .then(() => {
      console.log("[migrate] Done");
      return pool.end();
    })
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
