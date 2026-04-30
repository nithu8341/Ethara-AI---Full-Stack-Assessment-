const express = require("express");
const { getMyDashboard } = require("../controllers/dashboardController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth);
router.get("/me", getMyDashboard);

module.exports = router;
