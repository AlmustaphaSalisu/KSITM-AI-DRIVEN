function errorHandler(err, req, res, next) {
  if (err.code === "LIMIT_FILE_SIZE") {
    err.status = 400;
    err.message = "File too large";
  }
  if (err.name === "MulterError") {
    err.status = 400;
  }
  const status = err.status || err.statusCode || 500;
  const message =
    process.env.NODE_ENV === "production" && status === 500
      ? "Internal server error"
      : err.message || "Internal server error";

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV !== "production" && err.stack
      ? { stack: err.stack.split("\n").slice(0, 5) }
      : {}),
  });
}

module.exports = { errorHandler };
