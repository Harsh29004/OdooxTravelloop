const router = require('express').Router({ mergeParams: true });
const miscController = require('../controllers/miscController');
const { authMiddleware } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { addExpenseRules } = require('../validators/miscValidators');

router.get('/', authMiddleware, miscController.getBudget);
router.post('/expenses', authMiddleware, addExpenseRules, validate, miscController.addExpense);
router.delete('/expenses/:id', authMiddleware, miscController.deleteExpense);

module.exports = router;
