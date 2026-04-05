const { pool } = require("../config/db");

function gradeFromScore(score) {
  if (score >= 70) return "A";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  if (score >= 45) return "D";
  if (score >= 40) return "E";
  return "F";
}

async function list(req, res, next) {
  try {
    const { student_id } = req.query;
    let q = `SELECT e.*, s.fullname FROM exam_results e JOIN students s ON s.id = e.student_id WHERE 1=1`;
    const p = [];
    if (student_id) {
      q += ` AND e.student_id = $1`;
      p.push(parseInt(student_id, 10));
    }
    q += ` ORDER BY e.id DESC`;
    const r = await pool.query(q, p);
    res.json({ success: true, exam_results: r.rows });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { student_id, course, score, grade } = req.body;
    const sc = parseFloat(score);
    const g = grade || gradeFromScore(sc);
    const r = await pool.query(
      `INSERT INTO exam_results (student_id, course, score, grade) VALUES ($1, $2, $3, $4) RETURNING *`,
      [student_id, course, sc, g]
    );
    res.status(201).json({ success: true, record: r.rows[0] });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, create };
