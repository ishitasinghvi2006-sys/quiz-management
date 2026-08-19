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

// Day 6 supports the initial version from the spec: Multiple Choice
// with exactly one correct answer. True/False, multi-select, etc.
// are future enhancements per spec section 10.
const questionRules = [
  body('questionText').trim().notEmpty().withMessage('Question text is required'),
  body('marks').optional().isInt({ min: 1 }).withMessage('Marks must be a positive number'),
  body('difficulty')
    .optional()
    .isIn(['Easy', 'Medium', 'Hard'])
    .withMessage('Difficulty must be Easy, Medium, or Hard'),
  body('explanation').optional({ checkFalsy: true }).isString(),
  body('options')
    .isArray({ min: 2 })
    .withMessage('A question needs at least 2 options'),
  body('options.*.optionText').trim().notEmpty().withMessage('Every option needs text'),
  body('options').custom((options) => {
    if (!Array.isArray(options)) return false;
    const correctCount = options.filter((o) => o.isCorrect).length;
    if (correctCount !== 1) {
      throw new Error('Exactly one option must be marked as the correct answer');
    }
    return true;
  }),
];

module.exports = { validate, questionRules };
