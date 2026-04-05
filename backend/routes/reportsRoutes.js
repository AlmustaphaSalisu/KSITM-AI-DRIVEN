const express = require("express");
const r = require("../controllers/reportsController");
const { authorize } = require("../middleware/roles");

const router = express.Router();

router.get(
  "/overview",
  authorize("academic_admin", "system_admin"),
  r.overview
);
router.get(
  "/course-performance",
  authorize("lecturer", "academic_admin", "system_admin"),
  r.performanceByCourse
);
router.get(
  "/attendance",
  authorize("lecturer", "academic_admin", "system_admin"),
  r.attendanceSummary
);
router.get(
  "/departments",
  authorize("academic_admin", "system_admin"),
  r.departmentStats
);
router.get(
  "/dropout-trend",
  authorize("academic_admin", "system_admin"),
  r.dropoutTrend
);
router.get("/logs", authorize("system_admin"), r.logs);

module.exports = router;
