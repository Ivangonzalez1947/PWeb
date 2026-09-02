module.exports = function siteDefaults(req, res, next) {
  res.locals.siteName = "MiEcommerce";
  res.locals.currentYear = new Date().getFullYear();
  next();
};
