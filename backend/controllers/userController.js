const bcrypt = require("bcrypt");
const { pool } = require("../config/db");

async function list(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT id, name, email, role::text AS role, created_at FROM users ORDER BY id`
    );
    res.json({ success: true, users: r.rows });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const hash = await bcrypt.hash(password, 12);
    const r = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4::user_role)
       RETURNING id, name, email, role::text AS role, created_at`,
      [name, email.trim().toLowerCase(), hash, role]
    );
    res.status(201).json({ success: true, user: r.rows[0] });
  } catch (e) {
    if (e.code === "23505") {
      e.status = 409;
      e.message = "Email already registered";
    }
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const { name, email, role, password } = req.body;
    const fields = [];
    const vals = [];
    let i = 1;
    if (name) {
      fields.push(`name = $${i++}`);
      vals.push(name);
    }
    if (email) {
      fields.push(`email = $${i++}`);
      vals.push(email.trim().toLowerCase());
    }
    if (role) {
      fields.push(`role = $${i++}::user_role`);
      vals.push(role);
    }
    if (password) {
      const hash = await bcrypt.hash(password, 12);
      fields.push(`password = $${i++}`);
      vals.push(hash);
    }
    if (!fields.length) {
      return res.json({ success: true, message: "No changes" });
    }
    vals.push(id);
    const r = await pool.query(
      `UPDATE users SET ${fields.join(", ")} WHERE id = $${i}
       RETURNING id, name, email, role::text AS role, updated_at`,
      vals
    );
    if (!r.rows.length) {
      const err = new Error("User not found");
      err.status = 404;
      return next(err);
    }
    res.json({ success: true, user: r.rows[0] });
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    if (id === req.user.id) {
      const err = new Error("Cannot delete your own account");
      err.status = 400;
      return next(err);
    }
    const r = await pool.query(`DELETE FROM users WHERE id = $1 RETURNING id`, [id]);
    if (!r.rows.length) {
      const err = new Error("User not found");
      err.status = 404;
      return next(err);
    }
    res.json({ success: true, deleted: id });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create, update, remove };
