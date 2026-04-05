/**
 * Optional: insert demo users with Node bcrypt (use if SQL seed passwords fail to verify).
 * Requires: DATABASE_URL, run after schema.sql
 * Usage: npm run seed:node
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const bcrypt = require("bcrypt");
const { pool } = require("../config/db");

const users = [
  { name: "Dr. Amina Bello", email: "lecturer@ksitm.edu", password: "Lecturer@123", role: "lecturer" },
  { name: "Prof. Ibrahim Danladi", email: "academic@ksitm.edu", password: "Academic@123", role: "academic_admin" },
  { name: "System Administrator", email: "sysadmin@ksitm.edu", password: "Admin@123", role: "system_admin" },
];

async function main() {
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 12);
    await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4::user_role)
       ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password, role = EXCLUDED.role`,
      [u.name, u.email, hash, u.role]
    );
    console.log("Upserted:", u.email);
  }
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
