const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  skills_have: [
    {
      name: { type: String, required: true },
      level: { type: String, enum: ["Beginner", "Intermediate", "Advanced"], default: "Beginner" },
      verified: { type: Boolean, default: false },
    },
  ],
  skills_want: [{ type: String }],
  availability: [{ type: String }],
  rating: { type: Number, default: 0 },
  credits: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", userSchema);
