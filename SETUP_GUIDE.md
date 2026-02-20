# 🚀 FHIR Medical Records API - Quick Start & Setup Guide

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Running the Application](#running-the-application)
5. [Docker Deployment](#docker-deployment)
6. [Database Setup](#database-setup)
7. [Development Workflow](#development-workflow)
8. [Production Deployment](#production-deployment)
9. [Testing](#testing)
10. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Requirements
- **Node.js:** 16.x or higher
- **npm:** 8.x or higher
- **RAM:** 512 MB minimum
- **Disk Space:** 1 GB minimum

### Recommended Requirements
- **Node.js:** 18.x LTS
- **npm:** 9.x or higher
- **RAM:** 2 GB
- **Disk Space:** 5 GB
- **OS:** Linux (Ubuntu 20.04+), macOS 10.15+, or Windows 10+

### Database Requirements
- **PostgreSQL:** 12.x or higher (Recommended)
- **MySQL:** 5.7 or higher
- **MongoDB:** 4.0 or higher
- **SQLite:** 3.x (Development only)

### Optional Tools
- **Docker & Docker Compose** (for containerization)
- **Git** (for version control)
- **Postman** or **Thunder Client** (for API testing)
- **pgAdmin** (for database management)

---

## Installation

### Step 1: Clone or Download the Project

```bash
# Clone from repository
git clone https://github.com/your-org/fhir-medical-records-api.git
cd fhir-medical-records-api

# Or extract from zip file
unzip fhir-medical-records-api.zip
cd fhir-medical-records-api
```

### Step 2: Install Dependencies

```bash
# Install Node.js packages
npm install

# Verify installation
npm list
```

Expected output should show all dependencies installed without errors.

### Step 3: Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit for your environment
# On Windows: notepad .env
# On macOS/Linux: nano .env
```

See [ENV_REFERENCE.md](ENV_REFERENCE.md) for detailed configuration options.

---

## Configuration

### Quick Configuration for Development

1. **Edit `.env` file:**

```env
NODE_ENV=development
PORT=3000
DATABASE_TYPE=mock
LOG_LEVEL=debug
ENABLE_RATE_LIMITING=true
JWT_SECRET=dev-secret-key-change-in-production
```

2. **For PostgreSQL:**

```env
DATABASE_TYPE=postgresql
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fhir_medical_records
DB_USER=postgres
DB_PASSWORD=your_password
```

3. **For MongoDB:**

```env
DATABASE_TYPE=mongodb
MONGODB_URI=mongodb://localhost:27017/fhir_medical_records
```

### Required Variables

Essential variables that must be configured:
- `JWT_SECRET`: At least 32 characters, changed from default
- `DATABASE_TYPE`: Chosen database backend
- `NODE_ENV`: development or production

---

## Running the Application

### Development Mode

```bash
# Start with development settings
npm run dev

# Or directly
NODE_ENV=development node index.js
```

Expected output:
```
🚀 FHIR Server running: http://localhost:3000
📄 API Documentation: http://localhost:3000/docs
```

### Production Mode

```bash
# Start with production settings
npm start

# Or with environment
NODE_ENV=production npm start
```

### HTTPS/Secure Mode

```bash
# Run secure HTTPS server
npm run secure

# Access via
https://localhost:3443
```

Note: Ignore browser SSL warnings in development (use `curl -k` flag).

### Testing Endpoints

```bash
# Health check
curl http://localhost:3000/health

# API root
curl http://localhost:3000/

# Login (get token)
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@hospital.com",
    "password": "hashed_password"
  }'
```

---

## Docker Deployment

### Build Docker Image

```bash
# Build production image
npm run docker:build

# Verify build
docker images | grep fhir
```

### Docker Compose (Recommended)

```bash
# Start all services
npm run docker:up

# Check status
docker-compose ps

# View logs
npm run docker:logs

# Stop services
npm run docker:down
```

Services started:
- **API:** http://localhost:3000
- **PostgreSQL:** localhost:5432
- **Redis:** localhost:6379
- **pgAdmin:** http://localhost:5050

### Docker Push to Registry

```bash
# Tag image
docker tag fhir-api:latest your-registry/fhir-api:1.0.0

# Login to registry
docker login your-registry

# Push image
docker push your-registry/fhir-api:1.0.0
```

---

## Database Setup

### PostgreSQL Setup

#### Using Docker Compose (Easiest)
```bash
npm run docker:up
# Database automatically initialized
```

#### Manual Setup

```bash
# 1. Create database
createdb fhir_medical_records

# 2. Initialize schema
psql -U postgres -d fhir_medical_records -f init-db.sql

# 3. Reset database if needed
npm run db:reset
```

### MySQL Setup

```sql
-- Create database
CREATE DATABASE fhir_medical_records;
CREATE USER 'fhir_user'@'localhost' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON fhir_medical_records.* TO 'fhir_user'@'localhost';
FLUSH PRIVILEGES;
```

Then run schema creation script (adapt init-db.sql for MySQL).

### MongoDB Setup

```bash
# Default connection - no setup needed
# Or connect to existing MongoDB instance
MONGODB_URI=mongodb://user:pass@host:27017/fhir_medical_records
```

---

## Development Workflow

### Setting Up Development Environment

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Configure for development
# Edit .env with development settings

# 4. Start development server
npm run dev

# 5. Start coding!
```

### Code Quality

```bash
# Run linting
npm run lint

# Fix lint issues
npm run lint:fix

# Format code
npm run format
```

### Testing

```bash
# Run all tests
npm test

# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# With coverage
npm run test:unit -- --coverage
```

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/my-feature

# Make changes, then commit
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/my-feature

# Create pull request on GitHub
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] Change all default secrets (`JWT_SECRET`, database password)
- [ ] Set `NODE_ENV=production`
- [ ] Configure PostgreSQL with strong credentials
- [ ] Enable HTTPS with valid certificates
- [ ] Set up monitoring (Sentry/New Relic)
- [ ] Configure CORS for allowed origins
- [ ] Enable rate limiting
- [ ] Set up log aggregation
- [ ] Test SSL certificate configuration
- [ ] Create database backups

### Environment Setup

```bash
# Copy production template
cp .env.production.example .env

# Edit with production values
nano .env

# Required changes:
# - JWT_SECRET: 32+ char random string
# - DB_PASSWORD: Strong secure password
# - CORS_ORIGINS: Your domain names
# - SSL certificates configured
```

### Using PM2 for Process Management

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start index.js --name "fhir-api"

# Monitor
pm2 monit

# Logs
pm2 logs fhir-api

# Restart on system reboot
pm2 startup
pm2 save
```

### Using Systemd (Linux)

```bash
# Create service file
sudo nano /etc/systemd/system/fhir-api.service
```

```ini
[Unit]
Description=FHIR Medical Records API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/fhir-api
Environment="NODE_ENV=production"
EnvironmentFile=/var/www/fhir-api/.env
ExecStart=/usr/bin/node index.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

```bash
# Enable and start service
sudo systemctl enable fhir-api
sudo systemctl start fhir-api
sudo systemctl status fhir-api
```

### Nginx Reverse Proxy Configuration

```nginx
upstream fhir_api {
    server localhost:3000;
}

server {
    listen 80;
    server_name api.hospital.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.hospital.com;
    
    # SSL configuration
    ssl_certificate /etc/ssl/certs/your-domain.crt;
    ssl_certificate_key /etc/ssl/private/your-domain.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    
    # Proxy settings
    location / {
        proxy_pass http://fhir_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## Testing

### API Testing with cURL

```bash
# Health check
curl http://localhost:3000/health

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@hospital.com","password":"hashed_password"}'

# List patients (requires token)
curl http://localhost:3000/Patient \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create patient
curl -X POST http://localhost:3000/Patient \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":[{"text":"John Doe"}],"gender":"male"}'
```

### Automated Testing

```bash
# Run test suite
npm run test

# Run with coverage
npm run test:unit -- --coverage

# Watch mode for development
npm run test -- --watch
```

### Load Testing

```bash
# Using Apache Bench (ab)
ab -n 1000 -c 10 http://localhost:3000/health

# Using wrk
wrk -t12 -c400 -d30s http://localhost:3000/health
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
# Windows
netstat -ano | findstr :3000

# Linux/macOS
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Database Connection Issues

```bash
# Test PostgreSQL connection
psql -h localhost -U postgres -d fhir_medical_records

# Test MySQL connection
mysql -h localhost -u root -p fhir_medical_records

# Check connection string format
echo $DATABASE_TYPE
echo $DB_HOST
echo $DB_PORT
```

### JWT Token Issues

```bash
# Verify JWT_SECRET is set
echo $JWT_SECRET

# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### High Memory Usage

```bash
# Check Node.js memory
node --max-old-space-size=4096 index.js

# Profile memory usage
node --inspect index.js
# Then open chrome://inspect
```

### Slow Queries

```bash
# Enable query logging
LOG_LEVEL=debug npm start

# Check PostgreSQL slow query log
tail -f /var/log/postgresql/postgresql.log
```

### Docker Issues

```bash
# View logs
docker-compose logs -f

# Rebuild container
docker-compose up --build

# Clean up
docker-compose down -v
docker system prune
```

---

## Support & Documentation

- **API Documentation:** http://localhost:3000/docs (Swagger UI)
- **README.md:** Complete API reference
- **TESTING_GUIDE.md:** Testing examples
- **ENV_REFERENCE.md:** Environment variables guide
- **DEPLOYMENT.md:** Database setup and deployment guide

---

## License

FHIR License - See LICENSE file for details

---

**Last Updated:** February 13, 2026
