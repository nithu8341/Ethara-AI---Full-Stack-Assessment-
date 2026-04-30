const express = require("express");
const {
  createProject,
  listProjects,
  updateProjectMembers,
} = require("../controllers/projectController");
const { requireAuth } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(requireAuth);

router.get("/", listProjects);
router.post("/", requireAdmin, createProject);
router.patch("/:id/members", requireAdmin, updateProjectMembers);

module.exports = router;
