# API Quick Reference Card

## Authentication
```
POST /auth/login
Body: {"email": "...", "password": "..."}
Response: {"token": "jwt...", "user": {...}, "expiresIn": "24h"}
```

## Patient Operations
```
GET    /Patient              [admin, doctor, nurse]
GET    /Patient/:id          [admin, doctor, nurse, patient]
POST   /Patient              [admin, doctor, nurse] - Create
PATCH  /Patient/:id          [admin, doctor, nurse] - Update
DELETE /Patient/:id          [admin only]
```

## Practitioner Operations
```
GET    /Practitioner         [admin, doctor, nurse]
GET    /Practitioner/:id     [admin, doctor, nurse]
POST   /Practitioner         [admin, doctor] - Create
PATCH  /Practitioner/:id     [admin, doctor] - Update
DELETE /Practitioner/:id     [admin only]
```

## Appointment Operations
```
GET    /Appointment          [admin, doctor, nurse]
GET    /Appointment/:id      [admin, doctor, nurse]
POST   /Appointment          [admin, doctor, nurse] - Create
PATCH  /Appointment/:id      [admin, doctor, nurse] - Update
DELETE /Appointment/:id      [admin only]
```

## Observation Operations
```
GET    /Observation          [admin, doctor, nurse]
POST   /Observation          [admin, doctor, nurse] - Create
PATCH  /Observation/:id      [admin, doctor, nurse] - Update
DELETE /Observation/:id      [admin only]
```

## Organization Operations
```
GET    /Organization         [admin, doctor, nurse]
POST   /Organization         [admin only] - Create
PATCH  /Organization/:id     [admin only] - Update
DELETE /Organization/:id     [admin only]
```

## Admin Operations
```
GET    /admin/audit          [admin only] - View audit logs
GET    /admin/cache          [admin only] - View cache stats
DELETE /admin/cache/:key     [admin only] - Clear cache entry
```

## System Endpoints
```
GET    /health               [public] - Health check
GET    /                     [public] - API info
GET    /docs                 [public] - Swagger UI
GET    /operations           [public] - Operations guide
```

## Test Credentials

| Email | Role | Use Case |
|-------|------|----------|
| admin@hospital.com | admin | Full system access |
| doctor@hospital.com | doctor | Clinical operations |
| patient@email.com | patient | Self-service access |

## Header Requirements

**All protected endpoints require:**
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

**For updates (PATCH):**
```
If-Match: <ETAG>
```

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success (GET, PATCH) |
| 201 | Created (POST) |
| 204 | No content (DELETE) |
| 400 | Bad request |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not found |
| 429 | Rate limited |
| 500 | Server error |

## Example: Create Patient as Doctor

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')

# 2. Create Patient
curl -X POST http://localhost:3000/Patient \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": [{"text": "John Doe"}],
    "gender": "male",
    "birthDate": "1985-03-15"
  }'
```

## Role Permissions Matrix

```
                    Admin  Doctor  Nurse  Patient  Guest
Read Patients        ✓      ✓       ✓      Own      Limited
Write Patients       ✓      ✓       ✓              
Delete Patients      ✓                            
Read Practitioners   ✓      ✓       ✓      
Write Practitioners  ✓      ✓                     
Read Appointments    ✓      ✓       ✓      
Write Appointments   ✓      ✓       ✓              
View Audit Logs      ✓                            
View Cache Stats     ✓                            
Manage Users         ✓                            
```

## Links
- **Swagger UI:** http://localhost:3000/docs
- **Operations Guide:** http://localhost:3000/operations
- **Health Check:** http://localhost:3000/health

## Rate Limits
- General: 100 req/15min
- Login: 5 req/15min  
- Admin: 2 req/1min

## Cache TTL
- Lists: 10 minutes
- Items: 5 minutes
- Admin: 1 minute

