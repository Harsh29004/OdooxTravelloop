const router = require('express').Router({ mergeParams: true });
const miscController = require('../controllers/miscController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { addChecklistItemRules } = require('../validators/miscValidators');

router.get('/', authMiddleware, miscController.getChecklist);
router.post('/', authMiddleware, addChecklistItemRules, validate, miscController.addChecklistItem);
router.put('/reset', authMiddleware, miscController.resetChecklist);
router.put('/mark-all-packed', authMiddleware, miscController.markAllPacked);
router.put('/:id', authMiddleware, miscController.updateChecklistItem);
router.delete('/:id', authMiddleware, miscController.deleteChecklistItem);

module.exports = router;
