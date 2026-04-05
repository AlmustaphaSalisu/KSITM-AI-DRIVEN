require("dotenv").config();
const { runMigrations } = require("./scripts/migrate");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");

const { errorHandler } = require("./middleware/errorHandler");
const { requestAudit } = require("./middleware/actionLog");
const { authenticate } = require("./middleware/auth");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const studentRoutes = require("./routes/studentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const caRoutes = require("./routes/caRoutes");
const examRoutes = require("./routes/examRoutes");
const reportsRoutes = require("./routes/reportsRoutes");
const aiRoutes = require("./routes/aiRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

const frontendPath = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendPath));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "ksitm-backend" });
});

app.use("/auth", authRoutes);

const protectedMount = (p, router) => {
  app.use(p, authenticate, requestAudit(), router);
};

protectedMount("/users", userRoutes);
protectedMount("/students", studentRoutes);
protectedMount("/attendance", attendanceRoutes);
protectedMount("/ca", caRoutes);
protectedMount("/exams", examRoutes);
protectedMount("/reports", reportsRoutes);
protectedMount("/ai", aiRoutes);
protectedMount("/upload", uploadRoutes);
protectedMount("/settings", settingsRoutes);

app.use((req, res, next) => {
  const e = new Error(`Not found: ${req.path}`);
  e.status = 404;
  next(e);
});

app.use(errorHandler);

async function start() {
  try {
    await runMigrations();
  } catch (e) {
    console.error("Database migration failed:", e.message);
    process.exit(1);
  }
  app.listen(PORT, () => {
    console.log(`KSITM API listening on http://localhost:${PORT}`);
  });
}

start();
