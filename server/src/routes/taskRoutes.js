const express = require("express");
const {
  createTask,
  listProjectTasks,
  updateTask,
} = require("../controllers/taskController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(requireAuth);

router.post("/projects/:projectId/tasks", createTask);
router.get("/projects/:projectId/tasks", listProjectTasks);
router.patch("/tasks/:taskId", updateTask);

module.exports = router;
