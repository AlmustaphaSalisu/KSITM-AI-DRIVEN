/**
 * Non-secret system configuration exposure for System Admin UI.
 */
async function getSettings(req, res, next) {
  try {
    res.json({
      success: true,
      settings: {
        node_env: process.env.NODE_ENV || "development",
        risk_alert_threshold: parseFloat(process.env.RISK_ALERT_THRESHOLD || "0.65", 10),
        ai_engine_url: process.env.AI_ENGINE_URL || "http://127.0.0.1:8000",
        jwt_expires_in: process.env.JWT_EXPIRES_IN || "7d",
      },
    });
  } catch (e) {
    next(e);
  }
}

async function updateSettings(req, res, next) {
  try {
    const { risk_alert_threshold } = req.body;
    if (risk_alert_threshold != null) {
      const v = parseFloat(risk_alert_threshold, 10);
      if (v >= 0 && v <= 1) {
        process.env.RISK_ALERT_THRESHOLD = String(v);
      }
    }
    return getSettings(req, res, next);
  } catch (e) {
    next(e);
  }
}

module.exports = { getSettings, updateSettings };
