const { pool } = require("../config/db");

async function list(req, res, next) {
  try {
    const { student_id, course } = req.query;
    let q = `SELECT c.*, s.fullname FROM ca_scores c JOIN students s ON s.id = c.student_id WHERE 1=1`;
    const p = [];
    let i = 1;
    if (student_id) {
      q += ` AND c.student_id = $${i++}`;
      p.push(parseInt(student_id, 10));
    }
    if (course) {
      q += ` AND c.course ILIKE $${i++}`;
      p.push(`%${course}%`);
    }
    q += ` ORDER BY c.id DESC`;
    const r = await pool.query(q, p);
    res.json({ success: true, ca_scores: r.rows });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { student_id, course, score } = req.body;
    const r = await pool.query(
      `INSERT INTO ca_scores (student_id, course, score) VALUES ($1, $2, $3) RETURNING *`,
      [student_id, course, parseFloat(score)]
    );
    res.status(201).json({ success: true, record: r.rows[0] });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create };
