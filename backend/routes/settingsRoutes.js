const express = require("express");
const s = require("../controllers/settingsController");
const { authorize } = require("../middleware/roles");

const router = express.Router();

router.use(authorize("system_admin"));

router.get("/", s.getSettings);
router.patch("/", s.updateSettings);

module.exports = router;
