const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    profilePicture: { type: String, default: null },
    answers: [{
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
        submittedAnswerId: { type: mongoose.Schema.Types.ObjectId },
        submittedAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true, versionKey: false });

const User = mongoose.model('User', UserSchema);

module.exports = User;
