const router = require('express').Router({ mergeParams: true });
const stopController = require('../controllers/stopController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { addStopRules, reorderStopsRules } = require('../validators/stopValidators');

router.get('/', authMiddleware, stopController.getStops);
router.post('/', authMiddleware, addStopRules, validate, stopController.addStop);
router.put('/reorder', authMiddleware, reorderStopsRules, validate, stopController.reorderStops);
router.put('/:stopId', authMiddleware, stopController.updateStop);
router.delete('/:stopId', authMiddleware, stopController.deleteStop);

module.exports = router;
