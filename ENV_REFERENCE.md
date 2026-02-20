# FHIR Medical Records API - Environment Variables Reference

## Overview
This document describes all environment variables used by the FHIR Medical Records API.

---

## Server Configuration

### `NODE_ENV`
- **Type:** `string`
- **Values:** `development | production | test`
- **Default:** `development`
- **Description:** Sets the application environment mode
- **Example:** `NODE_ENV=production`

### `PORT`
- **Type:** `number`
- **Default:** `3000`
- **Description:** Port number for the HTTP server
- **Example:** `PORT=3000`

### `HOST`
- **Type:** `string`
- **Default:** `localhost`
- **Description:** Host address to bind the server to
- **Example:** `HOST=0.0.0.0`

---

## Security Configuration

### `JWT_SECRET`
- **Type:** `string`
- **Default:** `your-secret-key-change-in-production`
- **Required:** Yes
- **Description:** Secret key for signing JWT tokens. Must be at least 32 characters and cryptographically random
- **Production:** MUST be changed to a secure value
- **Example:** `JWT_SECRET=your_super_secret_key_with_minimum_32_characters`

### `JWT_EXPIRY`
- **Type:** `string`
- **Default:** `24h`
- **Description:** JWT token expiration time (uses ms format)
- **Valid Values:** `20s`, `5m`, `24h`, `7d`
- **Example:** `JWT_EXPIRY=24h`

### `BCRYPT_ROUNDS`
- **Type:** `number`
- **Default:** `10`
- **Min:** `8`
- **Max:** `12`
- **Description:** Number of rounds for bcrypt password hashing
- **Production:** Recommend `12` for better security
- **Example:** `BCRYPT_ROUNDS=12`

### `USE_HTTPS`
- **Type:** `boolean`
- **Default:** `false`
- **Description:** Enable HTTPS/TLS encryption
- **Example:** `USE_HTTPS=true`

### `SSL_CERT_PATH`
- **Type:** `string`
- **Default:** `./certs/server.crt`
- **Description:** Path to SSL certificate file
- **Example:** `SSL_CERT_PATH=/etc/ssl/certs/server.crt`
- **Required When:** `USE_HTTPS=true`

### `SSL_KEY_PATH`
- **Type:** `string`
- **Default:** `./certs/server.key`
- **Description:** Path to SSL private key file
- **Example:** `SSL_KEY_PATH=/etc/ssl/private/server.key`
- **Required When:** `USE_HTTPS=true`

### `SSL_PORT`
- **Type:** `number`
- **Default:** `3443`
- **Description:** Port for HTTPS server
- **Example:** `SSL_PORT=3443`

---

## Database Configuration

### `DATABASE_TYPE`
- **Type:** `string`
- **Values:** `postgresql | mysql | mongodb | sqlite | mock`
- **Default:** `postgresql`
- **Description:** Database backend type
- **Recommended:** `postgresql` for production
- **Example:** `DATABASE_TYPE=postgresql`

### `DB_HOST`
- **Type:** `string`
- **Default:** `localhost`
- **Description:** Database server hostname or IP address
- **Example:** `DB_HOST=db.example.com`

### `DB_PORT`
- **Type:** `number`
- **Default:** `5432` (PostgreSQL), `3306` (MySQL)
- **Description:** Database server port
- **Example:** `DB_PORT=5432`

### `DB_NAME`
- **Type:** `string`
- **Default:** `fhir_medical_records`
- **Description:** Database name
- **Example:** `DB_NAME=fhir_medical_records`

### `DB_USER`
- **Type:** `string`
- **Default:** `postgres`
- **Description:** Database username
- **Example:** `DB_USER=fhir_user`

### `DB_PASSWORD`
- **Type:** `string`
- **Default:** `postgres`
- **Required:** Yes
- **Description:** Database password
- **Security:** Never commit to version control
- **Example:** `DB_PASSWORD=secure_password_here`

### `DB_POOL_SIZE`
- **Type:** `number`
- **Default:** `20`
- **Min:** `5`
- **Max:** `100`
- **Description:** Maximum number of database connections in pool
- **Example:** `DB_POOL_SIZE=30`

### `DB_TIMEOUT`
- **Type:** `number` (milliseconds)
- **Default:** `5000`
- **Description:** Database connection timeout
- **Example:** `DB_TIMEOUT=5000`

### `MONGODB_URI`
- **Type:** `string`
- **Default:** `mongodb://localhost:27017/fhir_medical_records`
- **Description:** MongoDB connection string
- **Required When:** `DATABASE_TYPE=mongodb`
- **Example:** `MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/fhir`

---

## Cache Configuration

### `ENABLE_CACHING`
- **Type:** `boolean`
- **Default:** `true`
- **Description:** Enable caching layer for improved performance
- **Example:** `ENABLE_CACHING=true`

### `CACHE_TTL_LISTS`
- **Type:** `number` (seconds)
- **Default:** `600` (10 minutes)
- **Description:** Cache time-to-live for list endpoints
- **Example:** `CACHE_TTL_LISTS=600`

### `CACHE_TTL_SINGLE`
- **Type:** `number` (seconds)
- **Default:** `300` (5 minutes)
- **Description:** Cache time-to-live for single resource endpoints
- **Example:** `CACHE_TTL_SINGLE=300`

### `REDIS_URL`
- **Type:** `string`
- **Default:** `redis://localhost:6379`
- **Description:** Redis connection string
- **Usage:** Optional, for production caching
- **Example:** `REDIS_URL=redis://cache.example.com:6379`

---

## Rate Limiting

### `ENABLE_RATE_LIMITING`
- **Type:** `boolean`
- **Default:** `true`
- **Description:** Enable rate limiting protection
- **Example:** `ENABLE_RATE_LIMITING=true`

### `RATE_LIMIT_WINDOW_MS`
- **Type:** `number` (milliseconds)
- **Default:** `900000` (15 minutes)
- **Description:** Rate limit window duration
- **Example:** `RATE_LIMIT_WINDOW_MS=900000`

### `RATE_LIMIT_MAX_REQUESTS`
- **Type:** `number`
- **Default:** `100`
- **Description:** Maximum requests per window for API endpoints
- **Example:** `RATE_LIMIT_MAX_REQUESTS=100`

### `LOGIN_RATE_LIMIT_MAX`
- **Type:** `number`
- **Default:** `5`
- **Description:** Maximum login attempts per window
- **Example:** `LOGIN_RATE_LIMIT_MAX=5`

### `STRICT_RATE_LIMIT_MAX`
- **Type:** `number`
- **Default:** `2`
- **Description:** Maximum requests for strict endpoints (admin)
- **Example:** `STRICT_RATE_LIMIT_MAX=2`

---

## CORS Configuration

### `ENABLE_CORS`
- **Type:** `boolean`
- **Default:** `true`
- **Description:** Enable CORS (Cross-Origin Resource Sharing)
- **Example:** `ENABLE_CORS=true`

### `CORS_ORIGINS`
- **Type:** `string` (comma-separated URLs)
- **Default:** `http://localhost:3000,http://localhost:3001`
- **Description:** Allowed origin URLs for CORS requests
- **Example:** `CORS_ORIGINS=https://hospital.com,https://clinic.com`

### `CORS_CREDENTIALS`
- **Type:** `boolean`
- **Default:** `true`
- **Description:** Allow credentials (cookies, auth headers) in CORS requests
- **Example:** `CORS_CREDENTIALS=true`

---

## Logging Configuration

### `LOG_LEVEL`
- **Type:** `string`
- **Values:** `debug | info | warn | error`
- **Default:** `info`
- **Description:** Logging level
- **Example:** `LOG_LEVEL=info`

### `LOG_FORMAT`
- **Type:** `string`
- **Values:** `combined | compact | json`
- **Default:** `combined`
- **Description:** Log output format
- **Example:** `LOG_FORMAT=json`

### `AUDIT_LOG_FILE`
- **Type:** `string`
- **Default:** `audit-logs.json`
- **Description:** Path to audit logs file
- **Example:** `AUDIT_LOG_FILE=/var/log/fhir-api/audit-logs.json`

---

## Feature Flags

### `ENABLE_AUDIT_LOGGING`
- **Type:** `boolean`
- **Default:** `true`
- **Description:** Enable audit logging of all operations
- **Example:** `ENABLE_AUDIT_LOGGING=true`

---

## Email Configuration

### `SMTP_HOST`
- **Type:** `string`
- **Default:** `smtp.gmail.com`
- **Description:** SMTP server hostname
- **Example:** `SMTP_HOST=smtp.office365.com`

### `SMTP_PORT`
- **Type:** `number`
- **Default:** `587`
- **Description:** SMTP server port
- **Example:** `SMTP_PORT=587`

### `SMTP_USER`
- **Type:** `string`
- **Description:** SMTP authentication username
- **Example:** `SMTP_USER=your-email@example.com`

### `SMTP_PASS`
- **Type:** `string`
- **Description:** SMTP authentication password
- **Security:** Never commit to version control
- **Example:** `SMTP_PASS=your_password`

### `EMAIL_FROM`
- **Type:** `string`
- **Default:** `noreply@hospital.com`
- **Description:** Default sender email address
- **Example:** `EMAIL_FROM=support@hospital.com`

---

## External Services

### `FHIR_SERVER_URL`
- **Type:** `string`
- **Default:** `https://fhir.healthcerts.gov.uk/FHIR`
- **Description:** External FHIR server URL
- **Example:** `FHIR_SERVER_URL=https://your-fhir-server.com`

### `API_TIMEOUT`
- **Type:** `number` (milliseconds)
- **Default:** `10000`
- **Description:** API request timeout duration
- **Example:** `API_TIMEOUT=10000`

---

## Monitoring

### `SENTRY_DSN`
- **Type:** `string`
- **Description:** Sentry error tracking DSN
- **Optional:** Yes
- **Example:** `SENTRY_DSN=https://key@sentry.io/project-id`

### `NEW_RELIC_LICENSE_KEY`
- **Type:** `string`
- **Description:** New Relic APM license key
- **Optional:** Yes
- **Example:** `NEW_RELIC_LICENSE_KEY=your_license_key`

---

## Testing

### `TEST_MODE`
- **Type:** `boolean`
- **Default:** `false`
- **Description:** Enable test mode
- **Example:** `TEST_MODE=false`

### `TEST_DB`
- **Type:** `string`
- **Default:** `fhir_test_db`
- **Description:** Test database name
- **Example:** `TEST_DB=fhir_test_db`

---

## Security Best Practices

1. **Never commit `.env` files to version control**
   - Use `.env.example` for documentation
   - Add `.env*` to `.gitignore`

2. **Use strong secrets in production**
   - Generate using `openssl rand -base64 32`
   - Store in secure secret management system
   - Rotate regularly

3. **Use HTTPS in production**
   - Set `USE_HTTPS=true`
   - Use valid SSL certificates
   - Common trusted CAs recommended

4. **Database security**
   - Use strong passwords (20+ characters)
   - Restrict database network access
   - Use separate database users with minimal permissions

5. **CORS configuration**
   - Only allow trusted origins
   - Use specific URLs, not wildcards
   - Restrict in production

---

## Setup Examples

### Development Environment
```bash
NODE_ENV=development
PORT=3000
DATABASE_TYPE=mock
LOG_LEVEL=debug
ENABLE_RATE_LIMITING=false
```

### Production with PostgreSQL
```bash
NODE_ENV=production
PORT=3000
DATABASE_TYPE=postgresql
DB_HOST=db.production.internal
DB_USER=fhir_user
DB_PASSWORD=your_secure_password
JWT_SECRET=your_super_secret_random_key_minimum_32_chars
USE_HTTPS=true
ENABLE_RATE_LIMITING=true
ENABLE_CACHING=true
```

### Docker Development
```bash
NODE_ENV=development
DATABASE_TYPE=postgresql
DB_HOST=postgres
DB_USER=postgres
DB_PASSWORD=postgres
REDIS_URL=redis://redis:6379
```

---

## Validation

Required variables that must be set:
- `JWT_SECRET` (in production: must be changed)

Environment-specific requirements:
- PostgreSQL/MySQL: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- HTTPS: `SSL_CERT_PATH`, `SSL_KEY_PATH`
- Email: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`

