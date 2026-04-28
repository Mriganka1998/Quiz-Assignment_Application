const Question = require('../models/Question');
const User = require('../models/User');
const mongoose = require('mongoose');

// Helper to create a question initially
exports.createQuestion = async (req, res) => {
    try {
        let questionData = { ...req.body };
        
        // Create a new Question instance to generate the option ObjectIds
        const newQuestion = new Question(questionData);

        // If the answer is text instead of a valid ObjectId, map it to the corresponding option's _id
        if (questionData.answer && !mongoose.Types.ObjectId.isValid(questionData.answer)) {
            const correctOption = newQuestion.options.find(opt => opt.text === questionData.answer);
            if (correctOption) {
                newQuestion.answer = correctOption._id;
            } else {
                return res.status(400).json({ message: "Answer text does not match any option text provided" });
            }
        }

        await newQuestion.save();
        res.status(201).json(newQuestion);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// List of questions for each category
exports.getQuestionsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const questions = await Question.aggregate([
            { $match: { categories: new mongoose.Types.ObjectId(categoryId) } },
            {
                $lookup: {
                    from: "categories",
                    localField: "categories",
                    foreignField: "_id",
                    as: "categoryDetails"
                }
            },
            {
                $project: {
                    answer: 0 // Hide correct answer from users taking the quiz
                }
            }
        ]);
        res.json(questions);
    } catch (err) {
         res.status(500).json({ message: err.message });
    }
};

// Users will be able to submit answers to their respective questions
exports.submitAnswer = async (req, res) => {
    try {
        const { questionId } = req.params;
        const { submittedAnswerId } = req.body;

        await User.findByIdAndUpdate(req.user.id, {
            $push: {
                answers: {
                    questionId: new mongoose.Types.ObjectId(questionId),
                    submittedAnswerId: new mongoose.Types.ObjectId(submittedAnswerId),
                    submittedAt: new Date()
                }
            }
        });

        res.json({ message: 'Answer submitted successfully!' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Search By Question with answer submitted by user with submit time based on user's time zone
exports.searchUserAnswers = async (req, res) => {
    try {
        const userId = req.user.id;
        const { questionText, timezone = "UTC" } = req.query;

        // Ensure proper match query if questionText is provided
        const matchQuery = {};
        if (questionText) {
            matchQuery["questionDetails.questionText"] = { $regex: questionText, $options: "i" };
        }

        const userAnswers = await User.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(userId) } },
            { $unwind: "$answers" },
            {
                $lookup: {
                    from: "questions",
                    localField: "answers.questionId",
                    foreignField: "_id",
                    as: "questionDetails"
                }
            },
            { $unwind: "$questionDetails" },
            { $match: matchQuery },
            {
                $project: {
                    _id: 0,
                    questionId: "$answers.questionId",
                    questionText: "$questionDetails.questionText",
                    submittedAnswerId: "$answers.submittedAnswerId",
                    correctAnswer: "$questionDetails.answer",
                    isCorrect: { $eq: ["$answers.submittedAnswerId", "$questionDetails.answer"] },
                    submittedAtTZ: {
                        $dateToString: {
                            format: "%Y-%m-%d %H:%M:%S",
                            date: "$answers.submittedAt",
                            timezone: timezone
                        }
                    }
                }
            }
        ]);

        res.json(userAnswers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
