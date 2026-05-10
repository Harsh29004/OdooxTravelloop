const { body } = require('express-validator');

const addExpenseRules = [
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['transport', 'stay', 'food', 'activity', 'other'])
    .withMessage('Category must be one of: transport, stay, food, activity, other'),

  body('label')
    .trim()
    .notEmpty().withMessage('Label is required')
    .isLength({ min: 1, max: 200 }).withMessage('Label must not exceed 200 characters'),

  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),

  body('date')
    .notEmpty().withMessage('Date is required')
    .isISO8601().withMessage('Date must be a valid date'),
];

const addChecklistItemRules = [
  body('itemName')
    .trim()
    .notEmpty().withMessage('Item name is required')
    .isLength({ min: 1, max: 200 }).withMessage('Item name must not exceed 200 characters'),

  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['clothing', 'documents', 'electronics', 'toiletries', 'other'])
    .withMessage('Category must be one of: clothing, documents, electronics, toiletries, other'),
];

const addNoteRules = [
  body('content')
    .trim()
    .notEmpty().withMessage('Note content is required')
    .isLength({ min: 1 }).withMessage('Note cannot be empty'),

  body('stopId')
    .optional()
    .isInt({ min: 1 }).withMessage('Invalid stop ID'),
];

module.exports = { addExpenseRules, addChecklistItemRules, addNoteRules };
