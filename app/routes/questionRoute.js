const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const auth = require('../middleware/auth');

router.post('/', questionController.createQuestion); // helper 
router.get('/category/:categoryId', questionController.getQuestionsByCategory);
router.post('/:questionId/submit', auth, questionController.submitAnswer);
router.get('/search', auth, questionController.searchUserAnswers);

module.exports = router;
