const router = require('express').Router({ mergeParams: true });
const activityController = require('../controllers/activityController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { addStopActivityRules } = require('../validators/stopValidators');

router.get('/', authMiddleware, activityController.getActivitiesForStop);
router.post('/', authMiddleware, addStopActivityRules, validate, activityController.addActivityToStop);
router.delete('/:activityId', authMiddleware, activityController.removeActivityFromStop);

module.exports = router;
