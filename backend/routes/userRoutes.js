const express = require("express");
const userController = require("../controllers/userController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/roles");
const { userCreateRules, idParam } = require("../middleware/validate");

const router = express.Router();

router.use(authorize("system_admin"));

router.get("/", userController.list);
router.post("/", userCreateRules, userController.create);
router.patch("/:id", idParam, userController.update);
router.delete("/:id", idParam, userController.remove);

module.exports = router;
