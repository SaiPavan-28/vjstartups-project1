const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema({
  skill: { type: String, required: true, unique: true, lowercase: true },
  questions: [
    {
      question: { type: String, required: true },
      options: [{ type: String, required: true }],
      answer: { type: String, required: true },
    },
  ],
});

module.exports = mongoose.model("Quiz", quizSchema);
