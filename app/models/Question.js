const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
    questionText: { type: String, required: true },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    options: [{
        text: { type: String, required: true }
    }],
    answer: { type: mongoose.Schema.Types.ObjectId, required: true }
}, { timestamps: true, versionKey: false });

const Question = mongoose.model('Question', QuestionSchema);

module.exports = Question;
