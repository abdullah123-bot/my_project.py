# 🚀 Deployment & Database Setup Guide

## Database Setup

### Option 1: PostgreSQL (Recommended for Production)

#### Install PostgreSQL
```bash
# Windows
choco install postgresql
# or download from https://www.postgresql.org/download/windows/

# macOS
brew install postgresql@15

# Linux
sudo apt-get install postgresql postgresql-contrib
```

#### Create Database & Tables

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE fhir_medical_records;

-- Connect to database
\c fhir_medical_records

-- Create tables
CREATE TABLE practitioners (
  id UUID PRIMARY KEY,
  resource_type VARCHAR(50),
  name JSONB,
  telecom JSONB,
  address JSONB,
  qualification JSONB,
  meta JSONB,
  etag VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE patients (
  id UUID PRIMARY KEY,
  resource_type VARCHAR(50),
  name JSONB,
  gender VARCHAR(20),
  birth_date DATE,
  contact JSONB,
  address JSONB,
  meta JSONB,
  etag VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE appointments (
  id UUID PRIMARY KEY,
  resource_type VARCHAR(50),
  status VARCHAR(50),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  participant JSONB,
  description TEXT,
  meta JSONB,
  etag VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE observations (
  id UUID PRIMARY KEY,
  resource_type VARCHAR(50),
  status VARCHAR(50),
  code JSONB,
  subject JSONB,
  value JSONB,
  reference_range JSONB,
  meta JSONB,
  etag VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE organizations (
  id UUID PRIMARY KEY,
  resource_type VARCHAR(50),
  name VARCHAR(255),
  alias VARCHAR(500),
  telecom JSONB,
  address JSONB,
  meta JSONB,
  etag VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY,
  timestamp TIMESTAMP,
  method VARCHAR(10),
  path VARCHAR(255),
  user_id UUID,
  user_email VARCHAR(255),
  user_role VARCHAR(50),
  institution VARCHAR(255),
  status_code INT,
  request_body TEXT,
  ip_address VARCHAR(50),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indices
CREATE INDEX idx_patient_name ON patients USING GIN(name);
CREATE INDEX idx_practitioner_name ON practitioners USING GIN(name);
CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp);
```

#### Update .env File
```bash
# .env
DATABASE_URL=postgresql://username:password@localhost:5432/fhir_medical_records
NODE_ENV=production
JWT_SECRET=your-secure-secret-key-change-this
PORT=3000
```

---

### Option 2: MongoDB (Good for Document Storage)

#### Install MongoDB
```bash
# Windows - Download from https://www.mongodb.com/try/download/community

# macOS
brew tap mongodb/brew
brew install mongodb-community

# Linux
sudo apt-get install -y mongodb
```

#### Create Collections
```javascript
// Connect to MongoDB
mongo

// Create database
use fhir_medical_records

// Create collections
db.createCollection("practitioners")
db.createCollection("patients")
db.createCollection("appointments")
db.createCollection("observations")
db.createCollection("organizations")
db.createCollection("audit_logs")

// Create indices
db.patients.createIndex({ "meta.versionId": 1 })
db.practitioners.createIndex({ "name.text": 1 })
db.appointments.createIndex({ "start_time": 1 })
db.audit_logs.createIndex({ "user_id": 1, "timestamp": 1 })
```

---

## Deployment Options

### Local Development
```bash
npm install
npm start
# Server: http://localhost:3001
```

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 3001

CMD ["npm", "start"]
```

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - db
    volumes:
      - ./logs:/app/logs

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=fhir_medical_records
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Run:
```bash
docker-compose up -d
```

---

### AWS Deployment

#### Using AWS Lambda + RDS

1. **Create RDS PostgreSQL Instance**
   ```bash
   # Via AWS Console or CLI
   aws rds create-db-instance \
     --db-instance-identifier fhir-db \
     --db-instance-class db.t3.micro \
     --engine postgres \
     --master-username admin \
     --master-user-password your-password
   ```

2. **Install AWS SAM**
   ```bash
   pip install aws-sam-cli
   ```

3. **Create SAM Template (template.yaml)**
   ```yaml
   AWSTemplateFormatVersion: '2010-09-09'
   Transform: AWS::Serverless-2016-10-31

   Resources:
     FHIRApi:
       Type: AWS::Serverless::Function
       Properties:
         Handler: app.handler
         Runtime: nodejs18.x
         CodeUri: .
         Environment:
           Variables:
             DATABASE_URL: !Sub 'postgresql://${DBUser}:${DBPassword}@${DBHost}:5432/fhir_medical_records'
             JWT_SECRET: !Sub '{{resolve:secretsmanager:fhir-jwt-secret:SecretString:jwt}}'
         Events:
           Api:
             Type: Api
             Properties:
               RestApiId: !Ref FHIRApiGateway
               Path: '/{proxy+}'
               Method: ANY

     FHIRApiGateway:
       Type: AWS::ApiGateway::RestApi
       Properties:
         Name: FHIR-Medical-API
   ```

4. **Deploy**
   ```bash
   sam deploy --guided
   ```

---

### Heroku Deployment

1. **Create Procfile**
   ```
   web: npm start
   ```

2. **Create .env.production**
   ```
   NODE_ENV=production
   JWT_SECRET=your-secret-key
   DATABASE_URL=postgresql://...
   ```

3. **Deploy**
   ```bash
   heroku login
   heroku create your-app-name
   git push heroku main
   ```

---

## Production Checklist

### Security
- [ ] Change JWT_SECRET to strong random value
- [ ] Enable HTTPS/TLS with valid certificates
- [ ] Configure firewall rules
- [ ] Enable database encryption
- [ ] Set up VPN/Private network
- [ ] Enable audit logging
- [ ] Implement rate limiting globally

### Performance
- [ ] Set up CDN for static assets
- [ ] Configure database connection pooling
- [ ] Enable caching (Redis)
- [ ] Set up load balancing
- [ ] Configure auto-scaling
- [ ] Monitor response times

### Monitoring & Logging
- [ ] Set up application monitoring (New Relic, DataDog)
- [ ] Configure log aggregation (ELK, Splunk)
- [ ] Set up alerts for errors
- [ ] Monitor database performance
- [ ] Track API usage metrics

### Backup & Recovery
- [ ] Configure automated database backups
- [ ] Test backup restoration
- [ ] Set up disaster recovery plan
- [ ] Document recovery procedures
- [ ] Store backups in separate location

### Compliance
- [ ] HIPAA compliance review
- [ ] GDPR data handling
- [ ] SOC 2 compliance
- [ ] Regular security audits
- [ ] Penetration testing

---

## Monitoring Commands

```bash
# Check server health
curl http://localhost:3001/health

# View logs
tail -f logs/app.log

# Database backups
pg_dump -U postgres fhir_medical_records > backup.sql

# Monitor performance
npm run monitor
```

---

## Scaling in Production

### Horizontal Scaling (Multiple Instances)
```bash
# Load Balancer Config (nginx)
upstream fhir_servers {
    server localhost:3001;
    server localhost:3002;
    server localhost:3003;
}

server {
    listen 80;
    location / {
        proxy_pass http://fhir_servers;
    }
}
```

### Caching Layer (Redis)
```bash
# Install Redis
brew install redis

# Updated .env
REDIS_URL=redis://localhost:6379

# In app.js - use Redis for distributed caching
const redis = require('redis');
const client = redis.createClient();
```

---

## Troubleshooting

### Database Connection Issues
```bash
# Test connection
psql -U postgres -d fhir_medical_records -c "SELECT 1"

# Check logs
tail -f /var/log/postgresql/postgresql.log
```

### Performance Issues
```bash
# Analyze slow queries
EXPLAIN ANALYZE SELECT * FROM patients;

# Monitor connections
SELECT count(*) FROM pg_stat_activity;
```

### Memory Issues
```bash
# Check process memory
ps aux | grep node

# Enable heap snapshots
node --inspect app.js
```

---

**For production support, consult with DevOps and database administrators.**
