const express = require("express");
const requireUserSession = require("../middleware/requireUserSession");
const requireAdminSession = require("../middleware/requireAdminSession");
const adminController = require("../controllers/adminController");

const router = express.Router();

// Primero comprueba si hay una sesión iniciada. Después comprueba el rol. Si ambas verificaciones pasan, ejecuta showAdmin.
router.get("/", requireUserSession, requireAdminSession, adminController.showAdmin);

module.exports = router;