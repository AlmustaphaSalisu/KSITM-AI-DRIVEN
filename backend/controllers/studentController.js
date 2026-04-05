const { pool } = require("../config/db");
const { getFeaturesForStudent } = require("../services/studentFeatures");

async function list(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT * FROM students ORDER BY id`
    );
    res.json({ success: true, students: r.rows });
  } catch (e) {
    next(e);
  }
}

async function getOne(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const r = await pool.query(`SELECT * FROM students WHERE id = $1`, [id]);
    if (!r.rows.length) {
      const err = new Error("Student not found");
      err.status = 404;
      return next(err);
    }
    res.json({ success: true, student: r.rows[0] });
  } catch (e) {
    next(e);
  }
}

async function create(req, res, next) {
  try {
    const { fullname, matric_no, gender, program, department } = req.body;
    const r = await pool.query(
      `INSERT INTO students (fullname, matric_no, gender, program, department)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [fullname, matric_no, gender || null, program, department || null]
    );
    res.status(201).json({ success: true, student: r.rows[0] });
  } catch (e) {
    if (e.code === "23505") {
      e.status = 409;
      e.message = "Matric number already exists";
    }
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const { fullname, matric_no, gender, program, department } = req.body;
    const r = await pool.query(
      `UPDATE students SET
         fullname = COALESCE($1, fullname),
         matric_no = COALESCE($2, matric_no),
         gender = COALESCE($3, gender),
         program = COALESCE($4, program),
         department = COALESCE($5, department)
       WHERE id = $6 RETURNING *`,
      [fullname, matric_no, gender, program, department, id]
    );
    if (!r.rows.length) {
      const err = new Error("Student not found");
      err.status = 404;
      return next(err);
    }
    res.json({ success: true, student: r.rows[0] });
  } catch (e) {
    next(e);
  }
}

async function analytics(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const s = await pool.query(`SELECT * FROM students WHERE id = $1`, [id]);
    if (!s.rows.length) {
      const err = new Error("Student not found");
      err.status = 404;
      return next(err);
    }
    const features = await getFeaturesForStudent(id);
    const pred = await pool.query(
      `SELECT risk_score, label, created_at FROM ai_predictions
       WHERE student_id = $1 ORDER BY created_at DESC LIMIT 1`,
      [id]
    );
    const ca = await pool.query(
      `SELECT course, score FROM ca_scores WHERE student_id = $1 ORDER BY course`,
      [id]
    );
    const ex = await pool.query(
      `SELECT course, score, grade FROM exam_results WHERE student_id = $1 ORDER BY course`,
      [id]
    );
    res.json({
      success: true,
      student: s.rows[0],
      features,
      latest_prediction: pred.rows[0] || null,
      ca_scores: ca.rows,
      exam_results: ex.rows,
    });
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const id = parseInt(req.params.id, 10);
    const r = await pool.query(`DELETE FROM students WHERE id = $1 RETURNING id`, [id]);
    if (!r.rows.length) {
      const err = new Error("Student not found");
      err.status = 404;
      return next(err);
    }
    res.json({ success: true, deleted: id });
  } catch (e) {
    next(e);
  }
}

module.exports = { list, getOne, analytics, create, update, remove };
