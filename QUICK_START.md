# 🚀 Quick Reference - FHIR Medical Records API

## Getting Started in 3 Steps

### Step 1: Setup (2 minutes)
```bash
# Clone project
git clone <repo-url>
cd my-project

# Install dependencies
npm install

# Copy environment
cp .env.example .env
```

### Step 2: Configure (1 minute)
For development, `.env` is already configured. For other environments:
```bash
# Production
cp .env.production.example .env
# Edit with your values
nano .env
```

### Step 3: Run (1 command, choose one)
```bash
npm run dev        # Development (localhost:3000)
npm run secure     # HTTPS (localhost:3443)
npm run docker:up  # Docker with all services
npm start          # Production
```

Visit `http://localhost:3000` → See API at `/docs`

---

## Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run lint            # Check code style
npm run format          # Auto-format code

# Testing
npm test                # Run all tests
npm run test:unit       # Unit tests
npm run test:integration # Integration tests

# Docker
npm run docker:build    # Build container
npm run docker:up       # Start docker-compose
npm run docker:down     # Stop docker-compose

# Database
npm run db:init         # Initialize database
npm run db:reset        # Reset database
```

---

## Configuration

### Environment Variables (Key Ones)

```env
# Required: Always set these
NODE_ENV               # development | production | test
JWT_SECRET             # Encryption key (min 32 chars in production)

# Database (choose one)
DATABASE_TYPE          # postgresql | mysql | mongodb | sqlite | mock
DB_HOST                # Database server
DB_NAME                # Database name
DB_USER                # Database user
DB_PASSWORD            # Database password

# Optional: Enhance features
ENABLE_CACHING        # true | false
ENABLE_RATE_LIMITING  # true | false
ENABLE_HTTPS          # true | false
```

Full reference: See `ENV_REFERENCE.md`

---

## API Usage

### Get Started
```bash
# 1. Health check
curl http://localhost:3000/health

# 2. Login and get token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@hospital.com",
    "password": "hashed_password"
  }'

# 3. Use token to access protected endpoints
TOKEN="your_token_here"
curl http://localhost:3000/Patient \
  -H "Authorization: Bearer $TOKEN"
```

### Key Endpoints
- `GET /` - API info
- `GET /health` - Health check
- `POST /auth/login` - Get token
- `GET /Patient` - List patients
- `GET /Patient/:id` - Get patient
- `POST /Patient` - Create patient
- `PATCH /Patient/:id` - Update patient
- `GET /docs` - Interactive documentation

**All endpoints require bearer token except `/health` and `/auth/login`**

---

## Database Setup

### Using Docker (Easiest)
```bash
npm run docker:up
# PostgreSQL automatically starts on localhost:5432
# Access via: docker-compose exec postgres psql
```

### Using PostgreSQL Locally
```bash
# Create database
createdb fhir_medical_records

# Initialize schema
psql -U postgres -d fhir_medical_records -f init-db.sql

# Connect
psql -U postgres -d fhir_medical_records
```

### Using MySQL
```bash
# Create database
mysql -u root -p << EOF
CREATE DATABASE fhir_medical_records;
CREATE USER 'fhir'@'localhost' IDENTIFIED BY 'password';
GRANT ALL ON fhir_medical_records.* TO 'fhir'@'localhost';
EOF

# Update .env
DATABASE_TYPE=mysql
DB_HOST=localhost
DB_USER=fhir
DB_PASSWORD=password
```

---

## Project Structure

```
my-project/
├── index.js                    # Main entry point
├── app.js                      # Express app with routes
├── package.json                # Dependencies
│
├── SERVICES (Data/Business Logic)
├── patient.service.js
├── doctor.service.js
├── appointment.service.js
│
├── MIDDLEWARE (Security/Features)
├── auth.middleware.js
├── rbac.middleware.js
├── audit.middleware.js
│
├── INFRASTRUCTURE
├── config.js                   # Configuration
├── database.js                 # Database connection
├── logger.js                   # Logging
├── error-handler.js            # Error handling
│
├── .env                        # Development config (git ignored)
├── .env.example                # Config template
├── .gitignore                  # Git ignore rules
│
├── docker-compose.yml          # Docker setup
├── Dockerfile                  # Container image
├── init-db.sql                 # Database schema
│
└── DOCUMENTATION
    ├── README.md               # API reference
    ├── SETUP_GUIDE.md          # Setup & deployment
    ├── ENV_REFERENCE.md        # All env variables
    ├── TESTING_GUIDE.md        # Testing examples
    ├── DEPLOYMENT.md           # Database setup
    └── This file!
```

---

## Development Workflow

```bash
# 1. Create feature branch
git checkout -b feature/my-feature

# 2. Download dependencies and run
npm install
npm run dev

# 3. Make changes, format code
npm run format
npm run lint:fix

# 4. Test changes
npm test

# 5. Commit and push
git add .
git commit -m "feat: add my feature"
git push origin feature/my-feature

# 6. Create pull request on GitHub
```

---

## Testing

### Manual Testing (API)
Use Swagger UI: http://localhost:3000/docs

Or use curl:
```bash
# Get token
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@hospital.com","password":"hashed_password"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

# Test endpoint
curl http://localhost:3000/Patient -H "Authorization: Bearer $TOKEN"
```

### Automated Testing
```bash
npm test                    # All tests
npm run test:unit           # Only unit tests
npm run test -- --watch     # Watch mode
npm run test:unit -- --coverage # With coverage
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find and kill process
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 npm run dev
```

### Database Connection Failed
```bash
# Check environment variables
echo $DATABASE_TYPE
echo $DB_HOST

# Test connection (PostgreSQL)
psql -h $DB_HOST -U $DB_USER -d $DB_NAME

# Check credentials
grep DB .env
```

### Module Not Found
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### JWT Issues
```bash
# Check JWT_SECRET is set
echo $JWT_SECRET

# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Set in .env
JWT_SECRET=<generated-secret>
```

### Docker Issues
```bash
# View logs
docker-compose logs -f

# Restart services
docker-compose down
docker-compose up -d

# Clean everything
docker-compose down -v
docker system prune
```

---

## Production Deployment

### Checklist
- [ ] `JWT_SECRET` changed to 32+ char random string
- [ ] Database password secured
- [ ] `NODE_ENV=production` set
- [ ] CORS origins configured
- [ ] HTTPS certificates installed
- [ ] Rate limiting enabled
- [ ] Logging configured
- [ ] Backups scheduled

### Quick Deploy with Docker
```bash
# Build image
npm run docker:build

# Push to registry
docker tag fhir-api:latest your-registry/fhir-api:1.0.0
docker push your-registry/fhir-api:1.0.0

# Deploy
docker run -d \
  -p 3000:3000 \
  --env-file .env \
  your-registry/fhir-api:1.0.0
```

### Traditional Server Deploy
```bash
# 1. Environment setup
cp .env.production.example .env
nano .env  # Edit with your values

# 2. Install
npm install --production

# 3. Start with PM2
pm2 start index.js --name "fhir-api" --instances max
pm2 save
pm2 startup

# 4. Reverse proxy with Nginx (see SETUP_GUIDE.md)
```

---

## Key Concepts

### Authentication (JWT)
1. User logs in → System creates JWT token
2. Client includes token in headers: `Authorization: Bearer <token>`
3. Server validates token on each request
4. Tokens expire after 24h (configurable)

### Roles (RBAC)
- **admin** - Full access
- **doctor** - Read/write patients, appointments
- **nurse** - Read/write own patients
- **patient** - Read own records only
- **guest** - Limited read-only access

### Caching
- List endpoints cached 10 minutes
- Single resource cached 5 minutes
- Cache cleared on updates
- Configurable via `CACHE_TTL_*` variables

### Rate Limiting
- 100 requests per 15 minutes (general)
- 5 login attempts per 15 minutes
- 2 requests per 15 minutes (strict endpoints)
- Configurable per environment

---

## Useful Links

📖 **Documentation**
- API Reference: README.md
- Setup Guide: SETUP_GUIDE.md  
- Environment Variables: ENV_REFERENCE.md
- Database Setup: DEPLOYMENT.md
- Testing Examples: TESTING_GUIDE.md

🔗 **FHIR Standards**
- FHIR R4 Spec: http://hl7.org/fhir/R4/
- Patient Resource: http://hl7.org/fhir/R4/patient.html
- Practitioner Resource: http://hl7.org/fhir/R4/practitioner.html

🛠️ **Tools**
- Swagger UI: http://localhost:3000/docs (when running)
- PostgreSQL: https://www.postgresql.org/
- Docker: https://www.docker.com/

---

## Ask Questions?

1. **Check Documentation First** - SETUP_GUIDE.md & ENV_REFERENCE.md
2. **API Docs** - Use Swagger UI at /docs
3. **Troubleshooting Section** - See above
4. **Code Comments** - Most files are well commented
5. **Team** - Ask your development team

---

**Remember:** This is a production-grade API. Be careful with secrets, test before deploying, and always use HTTPS in production.

**Good luck! 🚀**
