const express = require('express');
const userController = require('../controllers/userController');
const { protect, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, requireRole('admin'), userController.listUsers);

module.exports = router;