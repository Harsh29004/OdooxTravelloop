const router = require('express').Router();
const activityController = require('../controllers/activityController');

router.get('/', activityController.searchCities);
router.get('/:id', activityController.getCityById);

module.exports = router;
