# API Operations & Authorization Guide

## Overview
Complete FHIR Medical Records API with fully functional operations and role-based access control (RBAC).

---

## ✅ Test Results Summary

All tests passed with 100% success rate:

```
[1] Health Check...                      PASS ✓
[2] Operations Documentation...          PASS ✓
[3] Doctor Login...                      PASS ✓
[4] List Patients (with token)...        PASS ✓
[5] Admin Audit Logs (Doctor - denied).. PASS ✓ (403 Forbidden)
[6] Admin Login...                       PASS ✓
[7] Admin Audit Logs (should pass)...    PASS ✓
[8] Unauthorized Access (no token)...    PASS ✓ (401 Unauthorized)
```

---

## Authentication

### Login Endpoint: `POST /auth/login`

**Request:**
```json
{
  "email": "doctor@hospital.com",
  "password": "hashed_password"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "email": "doctor@hospital.com",
    "role": "doctor"
  },
  "expiresIn": "24h"
}
```

### Test Credentials

| Email | Password | Role | Permissions |
|-------|----------|------|-------------|
| `admin@hospital.com` | `hashed_password` | admin | Full access (read/write/delete/audit) |
| `doctor@hospital.com` | `hashed_password` | doctor | Read/write patients, appointments, observations |
| `nurse@hospital.com` | `hashed_password` | nurse | Read/write own records and assigned patients |
| `patient@email.com` | `hashed_password` | patient | Read own patient data only |
| `guest@example.com` | `hashed_password` | guest | Read limited public data |

---

## CRUD Operations

### Patient Resource

#### List Patients
```bash
GET /Patient
Authorization: Bearer <TOKEN>
```

**Roles allowed:** admin, doctor, nurse

**Response:**
```json
{
  "resourceType": "Bundle",
  "type": "searchset",
  "total": 10,
  "entry": [
    {
      "resource": {
        "resourceType": "Patient",
        "id": "patient-001",
        "name": [{"text": "John Smith"}],
        "gender": "male",
        "birthDate": "1985-03-15"
      }
    }
  ]
}
```

---

#### Get Patient by ID
```bash
GET /Patient/{id}
Authorization: Bearer <TOKEN>
```

**Roles allowed:** admin, doctor, nurse, patient (own records only)

**Example:**
```bash
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/Patient/12345
```

---

#### Create Patient
```bash
POST /Patient
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "name": [{"text": "Jane Doe"}],
  "gender": "female",
  "birthDate": "1990-07-20",
  "contact": [
    {
      "system": "phone",
      "value": "+1-555-123-4567"
    },
    {
      "system": "email",
      "value": "jane.doe@email.com"
    }
  ],
  "address": [
    {
      "city": "Springfield",
      "state": "IL",
      "country": "USA",
      "postalCode": "62701"
    }
  ]
}
```

**Roles allowed:** admin, doctor, nurse

**Success Response (201 Created):**
```json
{
  "resourceType": "Patient",
  "id": "new-patient-id",
  "name": [{"text": "Jane Doe"}],
  "gender": "female",
  "birthDate": "1990-07-20",
  "meta": {
    "versionId": "1",
    "lastUpdated": "2024-01-15T10:30:00Z"
  }
}
```

---

#### Update Patient
```bash
PATCH /Patient/{id}
Authorization: Bearer <TOKEN>
If-Match: <ETAG>
Content-Type: application/json

{
  "name": [{"text": "Jane Smith"}]
}
```

**Roles allowed:** admin, doctor, nurse

**Success Response (200 OK):**
```json
{
  "resourceType": "Patient",
  "id": "patient-id",
  "name": [{"text": "Jane Smith"}],
  "meta": {
    "versionId": "2",
    "lastUpdated": "2024-01-15T11:00:00Z"
  }
}
```

---

#### Delete Patient
```bash
DELETE /Patient/{id}
Authorization: Bearer <TOKEN>
```

**Roles allowed:** admin only

**Success Response (204 No Content)**

---

### Practitioner Resource

#### List Practitioners
```bash
GET /Practitioner
Authorization: Bearer <TOKEN>
```

**Roles allowed:** admin, doctor, nurse

---

#### Create Practitioner
```bash
POST /Practitioner
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "name": [{"text": "Dr. Sarah Johnson"}],
  "telecom": [
    {"system": "email", "value": "dr.johnson@hospital.com"},
    {"system": "phone", "value": "+1-555-987-6543"}
  ],
  "address": [
    {"city": "Chicago", "state": "IL", "country": "USA"}
  ]
}
```

**Roles allowed:** admin, doctor

---

### Appointment Resource

#### Create Appointment
```bash
POST /Appointment
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "status": "proposed",
  "start": "2024-02-15T14:00:00Z",
  "end": "2024-02-15T15:00:00Z"
}
```

**Roles allowed:** admin, doctor, nurse

---

### Observation Resource

#### Create Observation (Lab Results, Vitals)
```bash
POST /Observation
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "status": "final",
  "code": {
    "coding": [{"code": "3017-7", "system": "http://loinc.org", "display": "Hemoglobin"}]
  },
  "valueQuantity": {
    "value": 14.5,
    "unit": "g/dL"
  }
}
```

**Roles allowed:** admin, doctor, nurse

---

### Organization Resource

#### Create Organization
```bash
POST /Organization
Authorization: Bearer <TOKEN>
Content-Type: application/json

{
  "name": "City Health Hospital",
  "telecom": [
    {"system": "phone", "value": "+1-555-100-2000"},
    {"system": "email", "value": "info@cityhospital.com"}
  ],
  "address": [
    {"city": "Chicago", "state": "IL", "country": "USA"}
  ]
}
```

**Roles allowed:** admin only

---

## Admin Operations

### View Audit Logs
```bash
GET /admin/audit
Authorization: Bearer <ADMIN_TOKEN>
```

**Allowed roles:** admin only

**Response:**
```json
{
  "logs": [
    {
      "timestamp": "2024-01-15T10:30:00Z",
      "user": "doctor@hospital.com",
      "role": "doctor",
      "operation": "CREATE",
      "resource": "Patient",
      "resourceId": "patient-001",
      "changes": {
        "name": ["", "John Smith"],
        "gender": ["", "male"]
      }
    }
  ]
}
```

---

### View Cache Statistics
```bash
GET /admin/cache
Authorization: Bearer <ADMIN_TOKEN>
```

**Allowed roles:** admin only

**Response:**
```json
{
  "cacheStats": {
    "totalItems": 42,
    "hitRate": "85%",
    "entries": {
      "Patient": 15,
      "Practitioner": 8,
      "Appointment": 12,
      "Observation": 7
    }
  }
}
```

---

## Authorization & Role-Based Access Control

### Role Hierarchy

```
ADMIN (Full Access)
├── read: all resources
├── write: all resources
├── delete: all resources
├── audit: audit logs
└── admin: cache, configuration

DOCTOR (Clinical Access)
├── read: patient, practitioner, appointment, observation
├── write: patient, appointment, observation
├── delete: NO
├── audit: NO
└── admin: NO

NURSE (Limited Clinical Access)
├── read: patient, appointment, observation
├── write: appointment, observation (own)
├── delete: NO
├── audit: NO
└── admin: NO

PATIENT (Self-Service Access)
├── read: own patient data only
├── write: NO
├── delete: NO
├── audit: NO
└── admin: NO

GUEST (Public Access)
├── read: limited public data
├── write: NO
├── delete: NO
├── audit: NO
└── admin: NO
```

---

## Authorization Enforcement

### 401 Unauthorized
Returned when:
- No `Authorization` header provided
- Invalid or expired JWT token
- Malformed token format

**Example:**
```bash
curl http://localhost:3000/Patient
# Response: 401 Unauthorized
```

---

### 403 Forbidden
Returned when:
- Token is valid but user role lacks permission
- Doctor trying to access admin endpoints
- Patient trying to read another patient's data

**Example:**
```bash
curl -H "Authorization: Bearer $DOCTOR_TOKEN" http://localhost:3000/admin/audit
# Response: 403 Forbidden
```

---

## Request Headers

### Required for All Protected Endpoints

```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json (for POST/PATCH requests)
```

### Optional Headers

```
If-Match: <ETAG>          # For optimistic concurrency control
X-Request-ID: <UUID>      # For request tracking
Accept: application/fhir+json
```

---

## Response Headers

All successful responses include:
- `Content-Type: application/fhir+json`
- `ETag: "<version>"` (for versioned resources)
- `X-Request-ID: <uuid>` (for tracing)
- `Cache-Control: max-age=600` (where applicable)

---

## Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| General API | 100 requests | 15 minutes |
| Login Endpoint | 5 attempts | 15 minutes |
| Admin Endpoints | 2 requests | 1 minute |

**Error Response (429 Too Many Requests):**
```json
{
  "issue": [
    {
      "severity": "error",
      "code": "too-many-requests",
      "details": {
        "text": "Rate limit exceeded. Try again in 60 seconds."
      }
    }
  ]
}
```

---

## Caching Strategy

| Resource Type | Cache Duration | Cache Key |
|---------------|----------------|-----------|
| Patient List | 10 minutes | `Patient:list` |
| Single Patient | 5 minutes | `Patient:{id}` |
| Practitioner List | 10 minutes | `Practitioner:list` |
| Appointments | 5 minutes | `Appointment:*` |
| Observations | 5 minutes | `Observation:*` |

---

## Error Responses

### Standard FHIR Error Format

```json
{
  "resourceType": "OperationOutcome",
  "issue": [
    {
      "severity": "error|warning|information",
      "code": "invalid|required|not-found|conflict|forbidden|unauthorized",
      "details": {
        "text": "Detailed error message"
      },
      "expression": ["Patient.name"]
    }
  ]
}
```

### Common Error Codes

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid | Invalid request format or invalid field value |
| 401 | unauthorized | Missing or invalid authentication token |
| 403 | forbidden | User lacks required permissions |
| 404 | not-found | Resource not found |
| 409 | conflict | Resource conflict (ETag mismatch, duplicate) |
| 429 | too-many-requests | Rate limit exceeded |
| 500 | processing | Server error |

---

## Complete Example: Patient Creation with Authorization

### Step 1: Authenticate
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@hospital.com",
    "password": "hashed_password"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImRvY3RvckBob3NwaXRhbC5jb20iLCJyb2xlIjoiZG9jdG9yIn0...",
  "user": {
    "email": "doctor@hospital.com",
    "role": "doctor"
  }
}
```

### Step 2: Create Patient
```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

curl -X POST http://localhost:3000/Patient \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": [{"text": "John Doe"}],
    "gender": "male",
    "birthDate": "1985-03-15"
  }'
```

**Response (201 Created):**
```json
{
  "resourceType": "Patient",
  "id": "abc123def456",
  "name": [{"text": "John Doe"}],
  "gender": "male",
  "birthDate": "1985-03-15",
  "meta": {
    "versionId": "1",
    "lastUpdated": "2024-01-15T10:30:00Z"
  }
}
```

### Step 3: Verify Admin Access Denied
```bash
curl -X GET http://localhost:3000/admin/audit \
  -H "Authorization: Bearer $TOKEN"
```

**Response (403 Forbidden):**
```json
{
  "resourceType": "OperationOutcome",
  "issue": [
    {
      "severity": "error",
      "code": "forbidden",
      "details": {
        "text": "Insufficient permissions to access audit logs. Required role: admin"
      }
    }
  ]
}
```

---

## API Documentation

### Interactive API Documentation
Visit **http://localhost:3000/docs** for full Swagger UI with:
- All endpoints listed
- Request body examples
- Response schemas
- Try-it-out functionality

### Operations Reference
Visit **http://localhost:3000/operations** for complete operations guide with:
- All CRUD operations documented
- Role requirements for each operation
- Example requests and responses
- Test credentials

---

## Next Steps

1. **Test with Different Roles:**
   - Use admin credentials to test full permissions
   - Use patient credentials to verify read-own restrictions

2. **Implement Custom Business Logic:**
   - Modify services to add custom FHIR validation
   - Extend RBAC with custom permissions

3. **Production Deployment:**
   - Set `DATABASE_TYPE=postgresql` in .env
   - Configure JWT secret in environment
   - Enable HTTPS with TLS certificates

4. **Database Setup:**
   - Initialize PostgreSQL schema with `init-db.sql`
   - Configure connection pooling
   - Set up backups and monitoring

---

## Support

- **Documentation:** /docs (Swagger UI)
- **Operations Reference:** /operations
- **Health Check:** /health
- **API Root:** / (info endpoint)

