const { pool } = require("../config/db");

/**
 * Build feature vector for ML from DB aggregates (matches ai_engine features).
 */
async function getFeaturesForStudent(studentId) {
  const sid = parseInt(studentId, 10);
  if (Number.isNaN(sid)) return null;

  const att = await pool.query(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'absent') AS absences,
       COUNT(*) AS total
     FROM attendance
     WHERE student_id = $1 AND date >= CURRENT_DATE - INTERVAL '30 days'`,
    [sid]
  );

  const ca = await pool.query(
    `SELECT AVG(score)::float AS avg_ca FROM ca_scores WHERE student_id = $1`,
    [sid]
  );

  const ex = await pool.query(
    `SELECT AVG(score)::float AS avg_exam FROM exam_results WHERE student_id = $1`,
    [sid]
  );

  const total = parseInt(att.rows[0]?.total || 0, 10);
  const absences = parseInt(att.rows[0]?.absences || 0, 10);
  const attendance_rate = total > 0 ? (total - absences) / total : 0.85;

  const avg_ca = ca.rows[0]?.avg_ca != null ? Number(ca.rows[0].avg_ca) : 60;
  const avg_exam = ex.rows[0]?.avg_exam != null ? Number(ex.rows[0].avg_exam) : 60;
  const absences_last_30d = absences;

  return {
    attendance_rate: Math.min(1, Math.max(0, attendance_rate)),
    avg_ca: Math.min(100, Math.max(0, avg_ca)),
    avg_exam: Math.min(100, Math.max(0, avg_exam)),
    absences_last_30d: Math.min(60, Math.max(0, absences_last_30d)),
  };
}

module.exports = { getFeaturesForStudent };
