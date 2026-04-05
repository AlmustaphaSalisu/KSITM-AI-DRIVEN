function authorize(...allowed) {
  return (req, res, next) => {
    if (!req.user) {
      const e = new Error("Unauthorized");
      e.status = 401;
      return next(e);
    }
    if (!allowed.includes(req.user.role)) {
      const e = new Error("Forbidden: insufficient role");
      e.status = 403;
      return next(e);
    }
    next();
  };
}

module.exports = { authorize };
