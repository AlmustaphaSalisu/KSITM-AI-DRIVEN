const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { pool } = require("../config/db");
const { logAction } = require("../middleware/actionLog");

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

async function register(req, res, next) {
  try {
    if (process.env.DISABLE_PUBLIC_REGISTER === "true") {
      const e = new Error("Public registration is disabled");
      e.status = 403;
      return next(e);
    }
    const { name, email, password } = req.body;
    const hash = await bcrypt.hash(password, 12);
    const r = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, 'lecturer'::user_role)
       RETURNING id, name, email, role::text AS role`,
      [name?.trim(), email?.trim().toLowerCase(), hash]
    );
    const user = r.rows[0];
    await logAction(user.id, "REGISTER", req.ip);
    const token = signToken(user);
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    if (err.code === "23505") {
      err.status = 409;
      err.message = "Email already registered";
    }
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const r = await pool.query(
      `SELECT id, name, email, password, role::text AS role FROM users WHERE email = $1`,
      [email?.trim().toLowerCase()]
    );
    if (!r.rows.length) {
      const e = new Error("Invalid credentials");
      e.status = 401;
      return next(e);
    }
    const user = r.rows[0];
    let ok = false;
    try {
      ok = await bcrypt.compare(password, user.password);
    } catch {
      ok = false;
    }
    /* Demo seed uses PostgreSQL crypt(); Node bcrypt often does not match those hashes. */
    if (!ok) {
      try {
        const v = await pool.query(
          `SELECT crypt($1::text, $2::text) = $2::text AS ok`,
          [password, user.password]
        );
        ok = Boolean(v.rows[0]?.ok);
      } catch {
        ok = false;
      }
    }
    if (!ok) {
      const e = new Error("Invalid credentials");
      e.status = 401;
      return next(e);
    }
    await logAction(user.id, "LOGIN_SUCCESS", req.ip);
    const token = signToken(user);
    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT id, name, email, role::text AS role, created_at FROM users WHERE id = $1`,
      [req.user.id]
    );
    if (!r.rows.length) {
      const e = new Error("User not found");
      e.status = 404;
      return next(e);
    }
    res.json({ success: true, user: r.rows[0] });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me, signToken };
