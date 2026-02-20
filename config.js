/**
 * Environment Configuration Manager
 * Handles environment-specific settings
 */

require('dotenv').config();

const config = {
  // Application Settings
  app: {
    name: 'FHIR Medical Records API',
    version: '1.0.0',
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    host: process.env.HOST || 'localhost',
    apiTimeout: parseInt(process.env.API_TIMEOUT) || 10000
  },

  // Database Configuration
  database: {
    type: process.env.DATABASE_TYPE || 'postgresql',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    name: process.env.DB_NAME || 'fhir_medical_records',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    pool: {
      max: parseInt(process.env.DB_POOL_SIZE) || 20,
      timeout: parseInt(process.env.DB_TIMEOUT) || 5000
    }
  },

  // Security Configuration
  security: {
    jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    jwtExpiry: process.env.JWT_EXPIRY || '24h',
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
    useHttps: process.env.USE_HTTPS === 'true',
    sslPort: parseInt(process.env.SSL_PORT) || 3443,
    sslCertPath: process.env.SSL_CERT_PATH || './certs/server.crt',
    sslKeyPath: process.env.SSL_KEY_PATH || './certs/server.key'
  },

  // CORS Configuration
  cors: {
    enabled: process.env.ENABLE_CORS !== 'false',
    origins: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
    credentials: process.env.CORS_CREDENTIALS === 'true',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'If-Match']
  },

  // Rate Limiting
  rateLimit: {
    enabled: process.env.ENABLE_RATE_LIMITING !== 'false',
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    loginLimit: parseInt(process.env.LOGIN_RATE_LIMIT_MAX) || 5,
    strictLimit: parseInt(process.env.STRICT_RATE_LIMIT_MAX) || 2
  },

  // Caching
  cache: {
    enabled: process.env.ENABLE_CACHING !== 'false',
    ttlLists: parseInt(process.env.CACHE_TTL_LISTS) || 600, // 10 minutes
    ttlSingle: parseInt(process.env.CACHE_TTL_SINGLE) || 300, // 5 minutes
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379'
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'combined',
    auditFile: process.env.AUDIT_LOG_FILE || 'audit-logs.json'
  },

  // Features
  features: {
    auditLogging: process.env.ENABLE_AUDIT_LOGGING !== 'false',
    rateLimiting: process.env.ENABLE_RATE_LIMITING !== 'false',
    corsEnabled: process.env.ENABLE_CORS !== 'false',
    httpsEnabled: process.env.ENABLE_HTTPS === 'true'
  },

  // Email Configuration
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASS || '',
    from: process.env.EMAIL_FROM || 'noreply@hospital.com'
  },

  // External Services
  external: {
    fhirServerUrl: process.env.FHIR_SERVER_URL || 'https://fhir.healthcerts.gov.uk/FHIR'
  },

  // Monitoring
  monitoring: {
    sentryDsn: process.env.SENTRY_DSN || '',
    newRelicKey: process.env.NEW_RELIC_LICENSE_KEY || ''
  },

  // Testing
  testing: {
    enabled: process.env.TEST_MODE === 'true',
    database: process.env.TEST_DB || 'fhir_test_db'
  }
};

/**
 * Validate required environment variables
 */
function validateConfig() {
  const required = ['JWT_SECRET'];
  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // Warn about unsafe defaults in production
  if (config.app.env === 'production') {
    if (config.security.jwtSecret === 'your-secret-key-change-in-production') {
      throw new Error('JWT_SECRET must be changed in production');
    }
    if (config.database.password === 'postgres') {
      console.warn('⚠️  Warning: Default database password detected in production');
    }
  }
}

/**
 * Get configuration for current environment
 */
function getConfig() {
  return config;
}

/**
 * Check if development environment
 */
function isDevelopment() {
  return config.app.env === 'development';
}

/**
 * Check if production environment
 */
function isProduction() {
  return config.app.env === 'production';
}

/**
 * Check if testing environment
 */
function isTesting() {
  return config.app.env === 'test' || config.testing.enabled;
}

module.exports = {
  config,
  getConfig,
  validateConfig,
  isDevelopment,
  isProduction,
  isTesting
};
