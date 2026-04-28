const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');

// Using auth for creating categories is optional but good practice. For now, public access to demonstrate easily.
router.post('/', categoryController.createCategory);
router.get('/', categoryController.getCategories);

module.exports = router;
