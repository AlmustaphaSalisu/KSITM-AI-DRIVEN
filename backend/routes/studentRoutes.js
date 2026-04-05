const express = require("express");
const c = require("../controllers/studentController");
const { authorize } = require("../middleware/roles");
const { studentCreateRules, idParam } = require("../middleware/validate");

const router = express.Router();

router.get("/", c.list);
router.get("/:id/analytics", idParam, c.analytics);
router.get("/:id", idParam, c.getOne);

const editors = authorize("academic_admin", "system_admin");
router.post("/", editors, studentCreateRules, c.create);
router.put("/:id", idParam, editors, c.update);
router.delete("/:id", idParam, authorize("system_admin"), c.remove);

module.exports = router;
