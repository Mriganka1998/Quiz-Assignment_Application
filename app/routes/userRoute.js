const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/signup', userController.signup);
router.get('/verify/:token', userController.verifyEmail);
router.post('/login', userController.login);
router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, upload.single('profilePicture'), userController.editProfile);

module.exports = router;
