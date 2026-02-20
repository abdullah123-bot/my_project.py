/**
 * Winston Logger Configuration
 * Provides structured logging for production environments
 */

const winston = require('winston');
const path = require('path');

const logLevel = process.env.LOG_LEVEL || 'info';
const logFormat = process.env.LOG_FORMAT || 'combined';

// Custom format for better readability
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

// Console transport
const consoleTransport = new winston.transports.Console({
  format: winston.format.combine(
    winston.format.colorize(),
    winston.format.printf(
      (info) => `${info.timestamp} [${info.level}]: ${info.message}`
    )
  )
});

// File transports
const errorFileTransport = new winston.transports.File({
  filename: path.join(__dirname, 'logs', 'error.log'),
  level: 'error',
  format: customFormat,
  maxsize: 5242880, // 5MB
  maxFiles: 5
});

const combinedFileTransport = new winston.transports.File({
  filename: path.join(__dirname, 'logs', 'combined.log'),
  format: customFormat,
  maxsize: 5242880, // 5MB
  maxFiles: 5
});

// Create logger
const logger = winston.createLogger({
  level: logLevel,
  format: customFormat,
  defaultMeta: { service: 'fhir-api' },
  transports: [
    consoleTransport,
    errorFileTransport,
    combinedFileTransport
  ]
});

// Add request logging helper
logger.logRequest = (req, res, duration) => {
  logger.info({
    type: 'HTTP_REQUEST',
    method: req.method,
    path: req.path,
    statusCode: res.statusCode,
    duration: `${duration}ms`,
    userId: req.user?.id,
    userEmail: req.user?.email,
    ip: req.ip
  });
};

// Add error logging helper
logger.logError = (error, context = {}) => {
  logger.error({
    type: 'ERROR',
    message: error.message,
    statusCode: error.statusCode,
    stack: error.stack,
    ...context
  });
};

// Add audit logging helper
logger.logAudit = (action, resource, details) => {
  logger.info({
    type: 'AUDIT',
    action,
    resource,
    timestamp: new Date().toISOString(),
    ...details
  });
};

module.exports = logger;
