const { body, param, query, validationResult } = require("express-validator");

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
}

const loginRules = [
  body("email").isEmail().normalizeEmail(),
  body("password").isString().isLength({ min: 6 }),
  handleValidation,
];

const registerRules = [
  body("name").trim().isLength({ min: 2, max: 255 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isString().isLength({ min: 8 }),
  handleValidation,
];

const userCreateRules = [
  body("name").trim().isLength({ min: 2, max: 255 }),
  body("email").isEmail().normalizeEmail(),
  body("password").isString().isLength({ min: 8 }),
  body("role").isIn(["lecturer", "academic_admin", "system_admin"]),
  handleValidation,
];

const studentCreateRules = [
  body("fullname").trim().isLength({ min: 2 }),
  body("matric_no").trim().isLength({ min: 3 }),
  body("program").trim().isLength({ min: 2 }),
  body("gender").optional().isString(),
  body("department").optional().isString(),
  handleValidation,
];

const idParam = [param("id").isInt(), handleValidation];
const studentIdParam = [param("studentId").isInt(), handleValidation];

module.exports = {
  handleValidation,
  loginRules,
  registerRules,
  userCreateRules,
  studentCreateRules,
  idParam,
  studentIdParam,
};
