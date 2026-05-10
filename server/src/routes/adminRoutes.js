const router = require('express').Router();
const miscController = require('../controllers/miscController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { adminMiddleware } = require('../middleware/authMiddleware');

router.get('/stats', authMiddleware, adminMiddleware, miscController.getAdminStats);

module.exports = router;
