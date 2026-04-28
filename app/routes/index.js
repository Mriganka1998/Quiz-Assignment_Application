const express = require('express');
const router = express.Router();

const userRoute = require('./userRoute');
const questionRoute = require('./questionRoute');
const categoryRoute = require('./categoryRoute');

router.use('/users', userRoute);
router.use('/questions', questionRoute);
router.use('/categories', categoryRoute);

module.exports = router;
