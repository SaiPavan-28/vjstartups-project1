const User = require("../models/User");

// GET /api/users/profile — get logged-in user's profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/users/update — update skills and availability
const updateProfile = async (req, res) => {
  try {
    const { skills_have, skills_want, availability } = req.body;
    const updateData = {};

    if (skills_have) updateData.skills_have = skills_have;
    if (skills_want) updateData.skills_want = skills_want;
    if (availability) updateData.availability = availability;

    const user = await User.findByIdAndUpdate(req.userId, updateData, { new: true }).select("-password");

    res.json({ success: true, message: "Profile updated", data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getProfile, updateProfile };
