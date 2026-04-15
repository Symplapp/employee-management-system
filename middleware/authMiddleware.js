function attachUser(req, res, next) {
  const raw = req.cookies.user;

  if (!raw) {
    res.locals.currentUser = null;
    req.user = null;
    return next();
  }

  try {
    const parsedUser = JSON.parse(raw);
    req.user = parsedUser;
    res.locals.currentUser = parsedUser;
  } catch (error) {
    req.user = null;
    res.locals.currentUser = null;
  }

  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect("/login");
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.redirect("/admin/login");
  }
  next();
}

module.exports = {
  attachUser,
  requireAuth,
  requireAdmin
};