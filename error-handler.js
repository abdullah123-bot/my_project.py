/**
 * Comprehensive Error Handler Middleware
 * Provides consistent error responses and logging
 */

const logger = require('./logger');

class AppError extends Error {
  constructor(message, statusCode, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.timestamp = new Date().toISOString();
    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 400, details);
    this.name = 'ValidationError';
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'You do not have permission to access this resource') {
    super(message, 403);
    this.name = 'AuthorizationError';
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource', id = null) {
    const message = id ? `${resource} with ID ${id} not found` : `${resource} not found`;
    super(message, 404);
    this.name = 'NotFoundError';
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource conflict', details = null) {
    super(message, 409, details);
    this.name = 'ConflictError';
  }
}

class RateLimitError extends AppError {
  constructor(message = 'Too many requests, please try again later') {
    super(message, 429);
    this.name = 'RateLimitError';
  }
}

/**
 * Async error wrapper - wraps route handlers to catch async errors
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Error Handler Middleware
 * Should be used last in middleware chain
 */
const errorHandler = (err, req, res, next) => {
  const error = {
    statusCode: err.statusCode || 500,
    message: err.message || 'Internal Server Error',
    timestamp: new Date().toISOString(),
    path: req.path,
    method: req.method
  };

  // Include details in development
  if (process.env.NODE_ENV === 'development') {
    error.details = err.details || null;
    error.stack = err.stack;
  }

  // Log error
  if (error.statusCode >= 500) {
    logger.error({
      message: err.message,
      statusCode: error.statusCode,
      path: req.path,
      method: req.method,
      userId: req.user?.id,
      stack: err.stack,
      details: err.details
    });
  } else {
    logger.warn({
      message: err.message,
      statusCode: error.statusCode,
      path: req.path,
      userId: req.user?.id
    });
  }

  // Send error response
  res.status(error.statusCode).json({ error });
};

/**
 * 404 Handler - should be used after all routes
 */
const notFoundHandler = (req, res, next) => {
  const error = new NotFoundError('Endpoint');
  next(error);
};

/**
 * FHIR-compliant error response wrapper
 */
const fhirErrorResponse = (statusCode, message, details = null) => {
  return {
    resourceType: 'OperationOutcome',
    issue: [
      {
        severity: statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warning' : 'information',
        code: 'processing',
        diagnostics: message,
        details: details
      }
    ]
  };
};

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  asyncHandler,
  errorHandler,
  notFoundHandler,
  fhirErrorResponse
};
