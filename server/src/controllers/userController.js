const User = require("../models/User");

const listUsers = async (_req, res) => {
  try {
    const users = await User.find({}, "name email role").sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: "Could not fetch users" });
  }
};

module.exports = { listUsers };
