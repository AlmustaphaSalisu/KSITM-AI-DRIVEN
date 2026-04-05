const express = require("express");
const c = require("../controllers/attendanceController");
const { authorize } = require("../middleware/roles");

const router = express.Router();

router.get("/", c.list);
router.post("/", authorize("lecturer", "academic_admin", "system_admin"), c.create);

module.exports = router;
