const express = require("express");
const ai = require("../controllers/aiController");
const { authorize } = require("../middleware/roles");
const { studentIdParam } = require("../middleware/validate");

const router = express.Router();

router.post(
  "/predict/:studentId",
  authorize("lecturer", "academic_admin", "system_admin"),
  studentIdParam,
  ai.predictForStudent
);

router.post(
  "/predict-all",
  authorize("academic_admin", "system_admin"),
  ai.runBatchPredict
);

router.get(
  "/alerts",
  authorize("lecturer", "academic_admin", "system_admin"),
  ai.alerts
);

router.get(
  "/predictions",
  authorize("lecturer", "academic_admin", "system_admin"),
  ai.predictionsHistory
);

router.post("/train", authorize("system_admin"), ai.train);
router.get("/metrics", authorize("system_admin", "academic_admin"), ai.metrics);

module.exports = router;
