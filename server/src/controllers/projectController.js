const mongoose = require("mongoose");
const Project = require("../models/Project");
const User = require("../models/User");

const createProject = async (req, res) => {
  try {
    const { name, description, memberIds = [] } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    const uniqueMemberIds = [...new Set([req.user.userId, ...memberIds])];

    const project = await Project.create({
      name,
      description,
      createdBy: req.user.userId,
      members: uniqueMemberIds,
    });

    return res.status(201).json(project);
  } catch (error) {
    return res.status(500).json({ message: "Could not create project" });
  }
};

const listProjects = async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user.userId })
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    return res.json(projects);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch projects" });
  }
};

const updateProjectMembers = async (req, res) => {
  try {
    const { id } = req.params;
    const { addMemberIds = [], removeMemberIds = [] } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid project id" });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const addSet = new Set(addMemberIds.map(String));
    const removeSet = new Set(removeMemberIds.map(String));
    const memberSet = new Set(project.members.map((m) => String(m)));

    for (const userId of addSet) {
      const userExists = await User.exists({ _id: userId });
      if (userExists) memberSet.add(userId);
    }

    for (const userId of removeSet) {
      memberSet.delete(userId);
    }

    // Keep at least one member. We default to creator if everything was removed.
    if (memberSet.size === 0) {
      memberSet.add(String(project.createdBy));
    }

    project.members = Array.from(memberSet);
    await project.save();

    const updated = await Project.findById(id).populate("members", "name email role");
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Could not update project members" });
  }
};

module.exports = { createProject, listProjects, updateProjectMembers };
