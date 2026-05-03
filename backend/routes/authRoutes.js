const express = require('express');
const router = express.Router();
const { registerUser, authUser, logoutUser, refreshToken, getUsers } = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/logout', logoutUser);
router.post('/refresh', refreshToken);
router.get('/users', protect, authorize('Admin'), getUsers);

module.exports = router;
