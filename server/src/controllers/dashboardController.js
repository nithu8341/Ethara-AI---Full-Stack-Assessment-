const Task = require("../models/Task");

const getMyDashboard = async (req, res) => {
  try {
    const myTasks = await Task.find({ assignedTo: req.user.userId })
      .populate("project", "name")
      .sort({ dueDate: 1 });

    const now = new Date();
    const tasks = myTasks.map((task) => ({
      ...task.toObject(),
      isOverdue: task.status !== "done" && new Date(task.dueDate) < now,
    }));

    const stats = {
      total: tasks.length,
      completed: tasks.filter((t) => t.status === "done").length,
      pending: tasks.filter((t) => t.status !== "done").length,
      overdue: tasks.filter((t) => t.isOverdue).length,
    };

    return res.json({
      stats,
      overdueTasks: tasks.filter((t) => t.isOverdue),
      assignedTasks: tasks,
    });
  } catch (error) {
    return res.status(500).json({ message: "Could not load dashboard data" });
  }
};

module.exports = { getMyDashboard };
