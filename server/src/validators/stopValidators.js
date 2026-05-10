const { body } = require('express-validator');

const addStopRules = [
  body('cityId')
    .notEmpty().withMessage('City is required')
    .isInt({ min: 1 }).withMessage('Invalid city'),

  body('arrivalDate')
    .notEmpty().withMessage('Arrival date is required')
    .isISO8601().withMessage('Arrival date must be a valid date'),

  body('departureDate')
    .notEmpty().withMessage('Departure date is required')
    .isISO8601().withMessage('Departure date must be a valid date')
    .custom((value, { req }) => {
      if (new Date(value) <= new Date(req.body.arrivalDate)) {
        throw new Error('Departure date must be after arrival date');
      }
      return true;
    }),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Notes must not exceed 1000 characters'),
];

const addStopActivityRules = [
  body('activityId')
    .notEmpty().withMessage('Activity is required')
    .isInt({ min: 1 }).withMessage('Invalid activity'),

  body('scheduledDate')
    .notEmpty().withMessage('Scheduled date is required')
    .isISO8601().withMessage('Scheduled date must be a valid date'),

  body('scheduledTime')
    .optional()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/).withMessage('Time must be in HH:MM format'),

  body('notes')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Notes must not exceed 500 characters'),
];

const reorderStopsRules = [
  body('stops')
    .isArray({ min: 1 }).withMessage('Stops must be an array'),
  body('stops.*.id')
    .isInt({ min: 1 }).withMessage('Each stop must have a valid id'),
  body('stops.*.orderIndex')
    .isInt({ min: 0 }).withMessage('Each stop must have a valid orderIndex'),
];

module.exports = { addStopRules, addStopActivityRules, reorderStopsRules };
