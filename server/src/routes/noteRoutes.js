const router = require('express').Router({ mergeParams: true });
const miscController = require('../controllers/miscController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { addNoteRules } = require('../validators/miscValidators');

router.get('/', authMiddleware, miscController.getNotes);
router.post('/', authMiddleware, addNoteRules, validate, miscController.addNote);
router.put('/:noteId', authMiddleware, addNoteRules, validate, miscController.updateNote);
router.delete('/:noteId', authMiddleware, miscController.deleteNote);

module.exports = router;
