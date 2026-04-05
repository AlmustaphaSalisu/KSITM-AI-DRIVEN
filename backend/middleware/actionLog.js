const { pool } = require("../config/db");

async function logAction(userId, action, ip) {
  try {
    await pool.query(
      `INSERT INTO system_logs (user_id, action, ip) VALUES ($1, $2, $3)`,
      [userId || null, String(action).slice(0, 2000), ip || null]
    );
  } catch (e) {
    console.error("logAction failed", e.message);
  }
}

/** Log every authenticated request after response completes */
function requestAudit() {
  return (req, res, next) => {
    res.on("finish", () => {
      if (!req.user) return;
      const action = `${req.method} ${req.originalUrl} ${res.statusCode}`;
      logAction(req.user.id, action, req.ip).catch(() => {});
    });
    next();
  };
}

module.exports = { logAction, requestAudit };
