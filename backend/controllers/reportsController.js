const { pool } = require("../config/db");

async function overview(req, res, next) {
  try {
    const [students, users, preds] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS c FROM students`),
      pool.query(`SELECT COUNT(*)::int AS c FROM users`),
      pool.query(
        `SELECT label, COUNT(*)::int AS c FROM ai_predictions
         WHERE created_at > NOW() - INTERVAL '30 days'
         GROUP BY label`
      ),
    ]);
    res.json({
      success: true,
      totals: {
        students: students.rows[0].c,
        users: users.rows[0].c,
      },
      risk_breakdown: preds.rows,
    });
  } catch (e) {
    next(e);
  }
}

async function performanceByCourse(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT course, AVG(score)::numeric(10,2) AS avg_score, COUNT(*)::int AS n
       FROM exam_results GROUP BY course ORDER BY course`
    );
    res.json({ success: true, by_course: r.rows });
  } catch (e) {
    next(e);
  }
}

async function attendanceSummary(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT status, COUNT(*)::int AS c
       FROM attendance
       WHERE date >= CURRENT_DATE - INTERVAL '90 days'
       GROUP BY status`
    );
    res.json({ success: true, attendance: r.rows });
  } catch (e) {
    next(e);
  }
}

async function departmentStats(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT COALESCE(department, 'Unassigned') AS department,
              COUNT(*)::int AS students,
              AVG(e.score)::numeric(10,2) AS avg_exam
       FROM students s
       LEFT JOIN exam_results e ON e.student_id = s.id
       GROUP BY COALESCE(department, 'Unassigned')
       ORDER BY department`
    );
    res.json({ success: true, departments: r.rows });
  } catch (e) {
    next(e);
  }
}

async function dropoutTrend(req, res, next) {
  try {
    const r = await pool.query(
      `SELECT date_trunc('week', created_at) AS week,
              AVG(risk_score)::numeric(10,4) AS avg_risk,
              COUNT(*)::int AS predictions
       FROM ai_predictions
       WHERE created_at > NOW() - INTERVAL '180 days'
       GROUP BY 1 ORDER BY 1`
    );
    res.json({ success: true, trend: r.rows });
  } catch (e) {
    next(e);
  }
}

async function logs(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 500);
    const r = await pool.query(
      `SELECT l.id, l.action, l.timestamp, l.ip, u.email
       FROM system_logs l
       LEFT JOIN users u ON u.id = l.user_id
       ORDER BY l.timestamp DESC
       LIMIT $1`,
      [limit]
    );
    res.json({ success: true, logs: r.rows });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  overview,
  performanceByCourse,
  attendanceSummary,
  departmentStats,
  dropoutTrend,
  logs,
};
