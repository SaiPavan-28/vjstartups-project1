const Quiz = require("../models/Quiz");
const User = require("../models/User");


// 🔹 GET /api/quiz/:skill
// Fetch quiz for a given skill
const getQuiz = async (req, res) => {
  try {
    const skill = req.params.skill.trim().toLowerCase();

    // fetch everything from DB
    const quizzes = await Quiz.find();

    console.log("DEBUG ALL QUIZZES:", quizzes);

    // manually find matching quiz
    const quiz = quizzes.find(
      (q) => q.skill && q.skill.toLowerCase() === skill
    );

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: `No quiz found for skill: ${skill}`
      });
    }

    const safeQuestions = quiz.questions.map((q) => ({
      _id: q._id,
      question: q.question,
      options: q.options
    }));

    res.json({
      success: true,
      data: {
        skill: quiz.skill,
        questions: safeQuestions
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// 🔹 POST /api/quiz/submit
// Submit quiz answers
const submitQuiz = async (req, res) => {
  try {
    const { skill, answers } = req.body;

    // Validate input
    if (!skill || !answers || !Array.isArray(answers)) {
      return res.status(400).json({
        success: false,
        message: "Provide skill and answers array"
      });
    }

    const quiz = await Quiz.findOne({
      skill: { $regex: new RegExp("^" + skill.trim() + "$", "i") }
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: `No quiz found for skill: ${skill}`
      });
    }

    let correct = 0;

    // 🔥 EXPECTED FORMAT:
    // answers: [0,1,2,...] (index of selected option)
    answers.forEach((ans, index) => {
      const question = quiz.questions[index];
      if (question && question.correctAnswer === ans) {
        correct++;
      }
    });

    const total = quiz.questions.length;
    const score = Math.round((correct / total) * 100);
    const passed = score >= 70;

    // Mark skill verified if passed
    if (passed && req.userId) {
      await User.updateOne(
        {
          _id: req.userId,
          "skills_have.name": { $regex: new RegExp("^" + skill + "$", "i") }
        },
        {
          $set: { "skills_have.$.verified": true }
        }
      );
    }

    res.json({
      success: true,
      message: passed
        ? "Skill verified! 🎉"
        : "Score too low. Try again.",
      data: {
        score,
        correct,
        total,
        passed
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


module.exports = {
  getQuiz,
  submitQuiz
};