const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

const quizRules = [
  body('title').trim().notEmpty().withMessage('Quiz title is required'),
  body('description').optional({ checkFalsy: true }).isString(),
  body('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Difficulty must be Beginner, Intermediate, or Advanced'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive number of minutes'),
  body('passingScore')
    .isInt({ min: 0, max: 100 })
    .withMessage('Passing score must be between 0 and 100'),
  body('maxAttempts')
    .isInt({ min: 1 })
    .withMessage('Maximum attempts must be at least 1'),
  body('status')
    .optional()
    .isIn(['DRAFT', 'PUBLISHED', 'UNPUBLISHED'])
    .withMessage('Status must be DRAFT, PUBLISHED, or UNPUBLISHED'),
  body('thumbnail').optional({ checkFalsy: true }).isURL().withMessage('Thumbnail must be a valid URL'),
  body('categoryId').optional({ nullable: true }).isInt().withMessage('Invalid category'),
];

const statusRules = [
  body('status')
    .isIn(['DRAFT', 'PUBLISHED', 'UNPUBLISHED'])
    .withMessage('Status must be DRAFT, PUBLISHED, or UNPUBLISHED'),
];

module.exports = { validate, quizRules, statusRules };
