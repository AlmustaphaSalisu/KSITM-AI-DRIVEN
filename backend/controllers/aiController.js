const { pool } = require("../config/db");
const { predictStudent, trainModel, getMetrics } = require("../services/aiClient");
const { getFeaturesForStudent } = require("../services/studentFeatures");

const threshold = () => parseFloat(process.env.RISK_ALERT_THRESHOLD || "0.65", 10);

async function predictForStudent(req, res, next) {
  try {
    const studentId = parseInt(req.params.studentId, 10);
    const features = await getFeaturesForStudent(studentId);
    if (!features) {
      const e = new Error("Invalid student");
      e.status = 400;
      return next(e);
    }

    let result;
    try {
      result = await predictStudent({
        student_id: studentId,
        features,
      });
    } catch (err) {
      err.status = err.response?.status === 503 ? 503 : 502;
      err.message =
        err.response?.data?.detail ||
        err.message ||
        "AI engine unavailable — train model via POST /ai/train";
      return next(err);
    }

    const risk = Number(result.risk_score);
    const label = result.label;

    await pool.query(
      `INSERT INTO ai_predictions (student_id, risk_score, label) VALUES ($1, $2, $3)`,
      [studentId, risk, label]
    );

    const alert = risk > threshold();
    res.json({
      success: true,
      prediction: {
        student_id: studentId,
        risk_score: risk,
        label,
        features,
        alert,
        alert_threshold: threshold(),
      },
    });
  } catch (e) {
    next(e);
  }
}

async function runBatchPredict(req, res, next) {
  try {
    const r = await pool.query(`SELECT id FROM students`);
    const results = [];
    for (const row of r.rows) {
      const features = await getFeaturesForStudent(row.id);
      if (!features) continue;
      let result;
      try {
        result = await predictStudent({ student_id: row.id, features });
      } catch (err) {
        const e = new Error(
          err.response?.data?.detail || "AI engine error"
        );
        e.status = 502;
        return next(e);
      }
      const risk = Number(result.risk_score);
      const label = result.label;
      await pool.query(
        `INSERT INTO ai_predictions (student_id, risk_score, label) VALUES ($1, $2, $3)`,
        [row.id, risk, label]
      );
      results.push({
        student_id: row.id,
        risk_score: risk,
        label,
        alert: risk > threshold(),
      });
    }
    res.json({ success: true, count: results.length, results });
  } catch (e) {
    next(e);
  }
}

async function alerts(req, res, next) {
  try {
    const t = threshold();
    const r = await pool.query(
      `SELECT DISTINCT ON (p.student_id)
          p.student_id, p.risk_score, p.label, p.created_at,
          s.fullname, s.matric_no, s.program
       FROM ai_predictions p
       JOIN students s ON s.id = p.student_id
       WHERE p.risk_score > $1
       ORDER BY p.student_id, p.created_at DESC`,
      [t]
    );
    res.json({ success: true, threshold: t, alerts: r.rows });
  } catch (e) {
    next(e);
  }
}

async function predictionsHistory(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const r = await pool.query(
      `SELECT p.*, s.fullname, s.matric_no
       FROM ai_predictions p
       JOIN students s ON s.id = p.student_id
       ORDER BY p.created_at DESC
       LIMIT $1`,
      [limit]
    );
    res.json({ success: true, predictions: r.rows });
  } catch (e) {
    next(e);
  }
}

async function train(req, res, next) {
  try {
    const data = await trainModel(req.body?.csv_path);
    res.json({ success: true, ai: data });
  } catch (err) {
    err.status = 502;
    err.message = err.response?.data?.detail || err.message;
    next(err);
  }
}

async function metrics(req, res, next) {
  try {
    const data = await getMetrics();
    res.json({ success: true, metrics: data });
  } catch (err) {
    err.status = 502;
    next(err);
  }
}

module.exports = {
  predictForStudent,
  runBatchPredict,
  alerts,
  predictionsHistory,
  train,
  metrics,
};
