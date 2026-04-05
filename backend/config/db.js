const { Pool } = require("pg");
require("dotenv").config();

function wantsSsl(connectionString) {
  return (
    process.env.DATABASE_SSL === "true" ||
    process.env.PGSSLMODE === "require" ||
    (connectionString && /sslmode=require/i.test(connectionString))
  );
}

function sslOption() {
  return { rejectUnauthorized: false };
}

/**
 * Remove SSL-related query params from the URL when we pass `ssl` to `pg` ourselves.
 * Otherwise Node/pg may log: sslmode 'require'/'prefer'/… treated as 'verify-full'.
 * (Harmless, but noisy on Render where DATABASE_URL often includes ?sslmode=require.)
 */
function stripSslQueryParams(connectionString) {
  try {
    const u = new URL(connectionString);
    ["sslmode", "ssl", "sslrootcert", "sslfactory"].forEach((k) =>
      u.searchParams.delete(k)
    );
    return u.href;
  } catch {
    return connectionString;
  }
}

/**
 * Prefer DATABASE_URL (one string — what Render/Heroku/Railway give you).
 * If unset, use DB_HOST + DB_USER + DB_PASSWORD + DB_NAME (+ optional DB_PORT).
 */
function buildPoolConfig() {
  const url = process.env.DATABASE_URL;
  if (url && url.trim()) {
    const raw = url.trim();
    const explicit = wantsSsl(raw);
    const connectionString = explicit ? stripSslQueryParams(raw) : raw;
    return {
      connectionString,
      max: 20,
      idleTimeoutMillis: 30000,
      ...(explicit ? { ssl: sslOption() } : {}),
    };
  }

  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;

  if (host && user != null && password != null && database) {
    const port = parseInt(process.env.DB_PORT || "5432", 10);
    const explicit =
      process.env.DATABASE_SSL === "true" ||
      process.env.PGSSLMODE === "require" ||
      process.env.DB_SSL === "true";

    return {
      host,
      port,
      user,
      password,
      database,
      max: 20,
      idleTimeoutMillis: 30000,
      ...(explicit ? { ssl: sslOption() } : {}),
    };
  }

  return {
    connectionString: undefined,
    max: 20,
    idleTimeoutMillis: 30000,
  };
}

const pool = new Pool(buildPoolConfig());

pool.on("error", (err) => {
  console.error("Unexpected PG client error", err);
});

module.exports = { pool };
