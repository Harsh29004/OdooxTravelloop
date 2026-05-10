const router = require('express').Router();
const activityController = require('../controllers/activityController');

router.get('/', activityController.searchActivities);
router.get('/:id', activityController.getActivityById);

module.exports = router;
