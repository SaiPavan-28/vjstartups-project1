const User = require("../models/User");

// GET /api/match — find mutual skill matches for logged-in user
const getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.userId);
    if (!currentUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const myWants = currentUser.skills_want.map((s) => s.toLowerCase());
    const myHaves = currentUser.skills_have.map((s) => s.name.toLowerCase());

    // Find users who have skills I want
    const potentialMatches = await User.find({
      _id: { $ne: req.userId },
      "skills_have.name": { $regex: new RegExp(myWants.join("|"), "i") },
    }).select("-password");

    // Filter for mutual matches: they also want something I have
    const mutualMatches = potentialMatches.filter((candidate) => {
      const theirWants = candidate.skills_want.map((s) => s.toLowerCase());
      return theirWants.some((want) => myHaves.includes(want));
    });

    res.json({
      success: true,
      message: `Found ${mutualMatches.length} mutual match(es)`,
      data: mutualMatches,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getMatches };
