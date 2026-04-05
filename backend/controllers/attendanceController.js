const { pool } = require("../config/db");

async function list(req, res, next) {
  try {
    const { student_id, from, to } = req.query;
    let q = `SELECT a.*, s.fullname, s.matric_no FROM attendance a
             JOIN students s ON s.id = a.student_id WHERE 1=1`;
    const p = [];
    let i = 1;
    if (student_id) {
      q += ` AND a.student_id = $${i++}`;
      p.push(parseInt(student_id, 10));
    }
    if (from) {
      q += ` AND a.date >= $${i++}`;
      p.push(from);
    }
    if (to) {
      q += ` AND a.date <= $${i++}`;
      p.push(to);
    }
    q += ` ORDER BY a.date DESC`;
    const r = await pool.query(q, p);
    res.json({ success: true, attendance: r.rows });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { student_id, date, status } = req.body;
    const r = await pool.query(
      `INSERT INTO attendance (student_id, date, status)
       VALUES ($1, $2, $3)
       ON CONFLICT (student_id, date) DO UPDATE SET status = EXCLUDED.status
       RETURNING *`,
      [student_id, date, status || "present"]
    );
    res.status(201).json({ success: true, record: r.rows[0] });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create };
