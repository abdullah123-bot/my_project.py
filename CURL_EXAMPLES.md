# API Testing Commands (Curl)

## Setup

```bash
# Store base URL
BASE_URL="http://localhost:3000"

# Store token after login
TOKEN=""
```

---

## 1. Health Check

```bash
# Check if API is running
curl -X GET "$BASE_URL/health"
```

---

## 2. Get API Info

```bash
# Get API version and information
curl -X GET "$BASE_URL/"
```

---

## 3. Authentication

### Login as Doctor
```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "doctor@hospital.com",
    "password": "hashed_password"
  }' | jq .
```

### Login as Admin
```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@hospital.com",
    "password": "hashed_password"
  }' | jq .
```

### Login as Patient
```bash
curl -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "patient@email.com",
    "password": "hashed_password"
  }' | jq .
```

### Save Token to Variable
```bash
# After logging in, save the token
TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')

echo "Token: $TOKEN"
```

---

## 4. Patient Operations

### List All Patients
```bash
curl -X GET "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" | jq .
```

### Get Specific Patient
```bash
curl -X GET "$BASE_URL/Patient/patient-123" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

### Create New Patient
```bash
curl -X POST "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": [
      {"text": "John Smith"}
    ],
    "gender": "male",
    "birthDate": "1985-03-15",
    "telecom": [
      {"system": "phone", "value": "+1-555-123-4567"},
      {"system": "email", "value": "john.smith@email.com"}
    ],
    "address": [
      {
        "use": "home",
        "type": "both",
        "line": ["123 Main Street"],
        "city": "Chicago",
        "state": "IL",
        "postalCode": "60601",
        "country": "USA"
      }
    ]
  }' | jq .
```

### Update Patient
```bash
# First, get the patient to retrieve ETag
RESPONSE=$(curl -s -X GET "$BASE_URL/Patient/patient-123" \
  -H "Authorization: Bearer $TOKEN")

ETAG=$(echo "$RESPONSE" | jq -r '.meta.versionId' | sed 's/^/\"/' | sed 's/$/"/')

# Then update with the ETag
curl -X PATCH "$BASE_URL/Patient/patient-123" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -H "If-Match: $ETAG" \
  -d '{
    "name": [{"text": "John Smith Updated"}]
  }' | jq .
```

### Delete Patient (Admin only)
```bash
# Login as admin first
ADMIN_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')

# Delete the patient
curl -X DELETE "$BASE_URL/Patient/patient-123" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## 5. Practitioner Operations

### List Practitioners
```bash
curl -X GET "$BASE_URL/Practitioner" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

### Create Practitioner
```bash
curl -X POST "$BASE_URL/Practitioner" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": [
      {"text": "Dr. Sarah Johnson"}
    ],
    "telecom": [
      {"system": "email", "value": "dr.johnson@hospital.com"},
      {"system": "phone", "value": "+1-555-987-6543"}
    ],
    "address": [
      {
        "city": "Chicago",
        "state": "IL",
        "country": "USA"
      }
    ]
  }' | jq .
```

---

## 6. Appointment Operations

### List Appointments
```bash
curl -X GET "$BASE_URL/Appointment" \
  -H "Authorization: Bearer $TOKEN" | jq .
```

### Create Appointment
```bash
curl -X POST "$BASE_URL/Appointment" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "proposed",
    "start": "2024-02-20T14:00:00Z",
    "end": "2024-02-20T15:00:00Z"
  }' | jq .
```

### Update Appointment
```bash
curl -X PATCH "$BASE_URL/Appointment/appointment-123" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "booked"
  }' | jq .
```

---

## 7. Observation Operations

### Create Observation (Lab Result)
```bash
curl -X POST "$BASE_URL/Observation" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "final",
    "code": {
      "coding": [
        {
          "system": "http://loinc.org",
          "code": "2345-7",
          "display": "Glucose"
        }
      ]
    },
    "valueQuantity": {
      "value": 95,
      "unit": "mg/dL",
      "system": "http://unitsofmeasure.org",
      "code": "mg/dL"
    }
  }' | jq .
```

---

## 8. Admin Operations

### View Audit Logs (Admin only)
```bash
ADMIN_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')

curl -X GET "$BASE_URL/admin/audit" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq .
```

### View Cache Statistics (Admin only)
```bash
curl -X GET "$BASE_URL/admin/cache" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq .
```

---

## 9. Authorization Tests

### Test: Access without token (should fail with 401)
```bash
curl -X GET "$BASE_URL/Patient"
# Response: 401 Unauthorized
```

### Test: Invalid token (should fail with 401)
```bash
curl -X GET "$BASE_URL/Patient" \
  -H "Authorization: Bearer invalid.token.here"
# Response: 401 Unauthorized
```

### Test: Doctor accessing audit logs (should fail with 403)
```bash
curl -X GET "$BASE_URL/admin/audit" \
  -H "Authorization: Bearer $TOKEN"
# Response: 403 Forbidden
```

### Test: Admin accessing audit logs (should succeed)
```bash
curl -X GET "$BASE_URL/admin/audit" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
# Response: 200 OK
```

---

## 10. Swagger API Documentation

### Open in Browser
```bash
# On Linux/Mac
open http://localhost:3000/docs

# On Windows
start http://localhost:3000/docs

# Or use curl to verify it's working
curl -s http://localhost:3000/docs | head -20
```

---

## 11. Operations Reference

### View Full Operations Guide
```bash
curl -s http://localhost:3000/operations | jq .
```

---

## Tips and Tricks

### Pretty Print JSON
Add `| jq .` to any curl command:
```bash
curl -s http://localhost:3000/health | jq .
```

### Extract Specific Field
```bash
# Get just the token from login response
TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')
```

### Count Items
```bash
# Count total patients
curl -s -X GET "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN" \
  | jq '.total'
```

### Filter Results
```bash
# Get names of all patients
curl -s -X GET "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN" \
  | jq -r '.entry[].resource.name[0].text'
```

### Check Response Headers
```bash
curl -i -X GET "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN"
```

### Save Response to File
```bash
curl -s -X GET "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN" > patients.json
```

---

## Common Errors and Solutions

### 401 Unauthorized
**Problem:** Missing or invalid token
**Solution:** Ensure you logged in and have a valid token
```bash
TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')
```

### 403 Forbidden
**Problem:** User role doesn't have permission
**Solution:** Check user's role permissions or use an admin account
```bash
# Use admin account instead
ADMIN_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')
```

### 404 Not Found
**Problem:** Resource doesn't exist
**Solution:** Verify the resource ID and that the resource was created
```bash
# List resources to find valid IDs
curl -s -X GET "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN" | jq '.entry[].resource.id'
```

### 429 Too Many Requests
**Problem:** Rate limit exceeded
**Solution:** Wait for the rate limit window to reset (varies by endpoint)

---

## Useful Scripts

### Test All CRUD Operations
```bash
#!/bin/bash
BASE_URL="http://localhost:3000"

# Login
TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"doctor@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')

# Create
echo "Creating patient..."
CREATE_RESPONSE=$(curl -s -X POST "$BASE_URL/Patient" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":[{"text":"Test Patient"}],"gender":"male","birthDate":"1990-01-01"}')
PATIENT_ID=$(echo "$CREATE_RESPONSE" | jq -r '.id')
echo "Created: $PATIENT_ID"

# Read
echo "Reading patient..."
curl -s -X GET "$BASE_URL/Patient/$PATIENT_ID" \
  -H "Authorization: Bearer $TOKEN" | jq .

# Update
echo "Updating patient..."
curl -s -X PATCH "$BASE_URL/Patient/$PATIENT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":[{"text":"Updated Patient"}]}' | jq .

# Delete (admin only)
echo "Deleting patient (admin)..."
ADMIN_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@hospital.com","password":"hashed_password"}' \
  | jq -r '.token')
curl -X DELETE "$BASE_URL/Patient/$PATIENT_ID" \
  -H "Authorization: Bearer $ADMIN_TOKEN"
echo "Deleted!"
```

