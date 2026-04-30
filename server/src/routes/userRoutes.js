const express = require("express");
const { listUsers } = require("../controllers/userController");
const { requireAuth } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(requireAuth, requireAdmin);
router.get("/", listUsers);

module.exports = router;
