const mongoose = require("mongoose");
const Project = require("../models/Project");
const Task = require("../models/Task");

const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, assignedTo, dueDate } = req.body;

    if (!title || !assignedTo || !dueDate) {
      return res
        .status(400)
        .json({ message: "Title, assignedTo and dueDate are required" });
    }

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: "Invalid project id" });
    }

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const userIsMember = project.members.some((memberId) => String(memberId) === String(req.user.userId));
    if (!userIsMember) {
      return res.status(403).json({ message: "You are not a member of this project" });
    }

    const assigneeInProject = project.members.some(
      (memberId) => String(memberId) === String(assignedTo)
    );
    if (!assigneeInProject) {
      return res.status(400).json({ message: "Assignee is not a project member" });
    }

    const task = await Task.create({
      title,
      description,
      project: projectId,
      assignedTo,
      dueDate,
      createdBy: req.user.userId,
    });

    const populated = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("project", "name");

    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: "Could not create task" });
  }
};

const listProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const userIsMember = project.members.some((memberId) => String(memberId) === String(req.user.userId));
    if (!userIsMember) {
      return res.status(403).json({ message: "You are not a member of this project" });
    }

    const tasks = await Task.find({ project: projectId })
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    const now = new Date();
    const tasksWithOverdue = tasks.map((task) => ({
      ...task.toObject(),
      isOverdue: task.status !== "done" && new Date(task.dueDate) < now,
    }));

    return res.json(tasksWithOverdue);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch tasks" });
  }
};

const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { status, dueDate, assignedTo, title, description } = req.body;

    const task = await Task.findById(taskId).populate("project");
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const project = await Project.findById(task.project._id);
    const userIsMember = project.members.some((memberId) => String(memberId) === String(req.user.userId));
    if (!userIsMember) {
      return res.status(403).json({ message: "You are not a member of this project" });
    }

    if (assignedTo) {
      const assigneeInProject = project.members.some(
        (memberId) => String(memberId) === String(assignedTo)
      );
      if (!assigneeInProject) {
        return res.status(400).json({ message: "Assignee is not a project member" });
      }
      task.assignedTo = assignedTo;
    }

    if (status) task.status = status;
    if (dueDate) task.dueDate = dueDate;
    if (title) task.title = title;
    if (description !== undefined) task.description = description;

    await task.save();
    const updated = await Task.findById(task._id).populate("assignedTo", "name email");
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Could not update task" });
  }
};

module.exports = { createTask, listProjectTasks, updateTask };
