const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    const e = new Error("Authentication required");
    e.status = 401;
    return next(e);
  }
  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };
    return next();
  } catch {
    const e = new Error("Invalid or expired token");
    e.status = 401;
    return next(e);
  }
}

module.exports = { authenticate };
