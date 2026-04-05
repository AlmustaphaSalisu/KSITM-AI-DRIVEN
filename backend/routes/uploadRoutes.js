const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { authorize } = require("../middleware/roles");
const { parseAndInsertCsv } = require("../controllers/uploadController");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}_${safe}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.toLowerCase().endsWith(".csv")) {
      return cb(null, true);
    }
    cb(new Error("Only CSV files are allowed"));
  },
});

const router = express.Router();

router.post(
  "/csv",
  authorize("academic_admin", "system_admin"),
  (req, res, next) => {
    upload.single("file")(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  },
  async (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }
    const p = req.file.path;
    try {
      const result = await parseAndInsertCsv(p);
      res.json({ success: true, ...result });
    } catch (e) {
      next(e);
    } finally {
      fs.unlink(p, () => {});
    }
  }
);

module.exports = router;
