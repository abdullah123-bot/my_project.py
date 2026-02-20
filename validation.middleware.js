const { body, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array()
    });
  }
  next();
};

// Patient validation rules
const validatePatient = [
  body('name').isArray().withMessage('Name must be an array'),
  body('name.*.text').notEmpty().trim().withMessage('Patient name is required'),
  body('gender').isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('birthDate').isISO8601().withMessage('Invalid birth date format (use YYYY-MM-DD)'),
  body('contact').optional().isArray().withMessage('Contact must be an array'),
  handleValidationErrors
];

// Patient update validation
const validatePatientUpdate = [
  body('name').optional().isArray().withMessage('Name must be an array'),
  body('name.*.text').optional().notEmpty().trim().withMessage('Patient name cannot be empty'),
  body('gender').optional().isIn(['male', 'female', 'other']).withMessage('Invalid gender'),
  body('birthDate').optional().isISO8601().withMessage('Invalid birth date format'),
  body('contact').optional().isArray().withMessage('Contact must be an array'),
  handleValidationErrors
];

// Login validation
const validateLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
  handleValidationErrors
];

// Sanitize input to prevent XSS
const sanitizeInput = (req, res, next) => {
  if (req.body) {
    Object.keys(req.body).forEach(key => {
      if (typeof req.body[key] === 'string') {
        // Remove HTML tags and trim
        req.body[key] = req.body[key]
          .replace(/<[^>]*>/g, '')
          .trim();
      }
    });
  }
  next();
};

module.exports = {
  validatePatient,
  validatePatientUpdate,
  validateLogin,
  sanitizeInput,
  handleValidationErrors
};
