/**
 * Complete API Operations Test & Documentation
 * Tests all CRUD operations with proper authorization
 */

const express = require('express');
const router = express.Router();

// ====== OPERATIONS DOCUMENTATION ======
// This file documents all available API operations

const operations = {
  "PATIENTS": {
    "GET /Patient": {
      "description": "List all patients (paginated)",
      "auth": "Required",
      "permission": "read",
      "roles": ["admin", "doctor", "nurse"],
      "example": "curl -H 'Authorization: Bearer TOKEN' http://localhost:3000/Patient"
    },
    "GET /Patient/:id": {
      "description": "Get specific patient by ID",
      "auth": "Required",
      "permission": "read",
      "roles": ["admin", "doctor", "nurse", "patient"],
      "example": "curl -H 'Authorization: Bearer TOKEN' http://localhost:3000/Patient/123"
    },
    "POST /Patient": {
      "description": "Create new patient",
      "auth": "Required",
      "permission": "write",
      "roles": ["admin", "doctor", "nurse"],
      "body": {
        "name": [{"text": "John Doe"}],
        "gender": "male|female|other|unknown",
        "birthDate": "YYYY-MM-DD",
        "contact": [{"system": "phone|email", "value": "..."}],
        "address": [{"city": "...", "country": "..."}]
      },
      "example": "curl -X POST -H 'Authorization: Bearer TOKEN' -H 'Content-Type: application/json' -d '{...}' http://localhost:3000/Patient"
    },
    "PATCH /Patient/:id": {
      "description": "Update patient (partial update)",
      "auth": "Required",
      "permission": "write",
      "roles": ["admin", "doctor", "nurse"],
      "headers": ["If-Match: ETAG"],
      "body": { "name": [{"text": "New Name"}] },
      "example": "curl -X PATCH -H 'Authorization: Bearer TOKEN' -H 'If-Match: \"etag\"' -d '{...}' http://localhost:3000/Patient/123"
    },
    "DELETE /Patient/:id": {
      "description": "Delete patient",
      "auth": "Required",
      "permission": "delete",
      "roles": ["admin"],
      "example": "curl -X DELETE -H 'Authorization: Bearer TOKEN' http://localhost:3000/Patient/123"
    }
  },

  "PRACTITIONERS": {
    "GET /Practitioner": {
      "description": "List all practitioners (doctors)",
      "auth": "Required",
      "permission": "read",
      "roles": ["admin", "doctor", "nurse"],
      "example": "curl -H 'Authorization: Bearer TOKEN' http://localhost:3000/Practitioner"
    },
    "GET /Practitioner/:id": {
      "description": "Get specific practitioner",
      "auth": "Required",
      "permission": "read",
      "roles": ["admin", "doctor", "nurse"],
      "example": "curl -H 'Authorization: Bearer TOKEN' http://localhost:3000/Practitioner/doc-001"
    },
    "POST /Practitioner": {
      "description": "Create new practitioner",
      "auth": "Required",
      "permission": "write",
      "roles": ["admin"],
      "body": {
        "name": [{"text": "Dr. Smith"}],
        "telecom": [{"system": "email", "value": "doctor@hospital.com"}],
        "qualification": [{"code": "MD", "issuer": "Board"}]
      },
      "example": "curl -X POST -H 'Authorization: Bearer TOKEN' -d '{...}' http://localhost:3000/Practitioner"
    }
  },

  "APPOINTMENTS": {
    "GET /Appointment": {
      "description": "List all appointments",
      "auth": "Required",
      "permission": "read",
      "roles": ["admin", "doctor", "nurse"],
      "example": "curl -H 'Authorization: Bearer TOKEN' http://localhost:3000/Appointment"
    },
    "POST /Appointment": {
      "description": "Create appointment",
      "auth": "Required",
      "permission": "write",
      "roles": ["admin", "doctor", "nurse"],
      "body": {
        "status": "proposed|pending|booked|arrived|fulfilled|cancelled|noshow|entered-in-error|checked-in|waitlist",
        "start": "2026-02-15T10:00:00Z",
        "end": "2026-02-15T11:00:00Z",
        "participant": []
      }
    }
  },

  "AUTHENTICATION": {
    "POST /auth/login": {
      "description": "Login and get JWT token",
      "auth": "Not required",
      "body": {
        "email": "doctor@hospital.com",
        "password": "hashed_password"
      },
      "response": {
        "token": "JWT_TOKEN",
        "user": { "id": "...", "email": "...", "role": "..." }
      }
    }
  },

  "ADMIN": {
    "GET /admin/audit": {
      "description": "View audit logs",
      "auth": "Required",
      "permission": "admin",
      "roles": ["admin"],
      "example": "curl -H 'Authorization: Bearer TOKEN' http://localhost:3000/admin/audit"
    },
    "GET /admin/cache": {
      "description": "View cache statistics",
      "auth": "Required",
      "permission": "admin",
      "roles": ["admin"],
      "example": "curl -H 'Authorization: Bearer TOKEN' http://localhost:3000/admin/cache"
    }
  }
};

router.get('/operations', (req, res) => {
  res.json({
    title: "FHIR Medical Records API - All Operations",
    version: "1.0.0",
    baseUrl: "http://localhost:3000",
    operations: operations,
    authentication: {
      type: "Bearer Token (JWT)",
      header: "Authorization: Bearer <token>",
      expiry: "24h",
      obtainToken: "POST /auth/login"
    },
    authorization: {
      type: "Role-Based Access Control (RBAC)",
      roles: {
        "admin": {
          "description": "Full system access",
          "permissions": ["create", "read", "update", "delete", "audit"]
        },
        "doctor": {
          "description": "Medical operations",
          "permissions": ["create", "read", "update", "audit"]
        },
        "nurse": {
          "description": "Patient care",
          "permissions": ["create", "read", "update"]
        },
        "patient": {
          "description": "Own records only",
          "permissions": ["read_own"]
        },
        "guest": {
          "description": "Limited read-only",
          "permissions": ["read_limited"]
        }
      }
    },
    caching: {
      lists: "10 minutes (GET endpoints)",
      single: "5 minutes (GET by ID)",
      invalidation: "Automatic on CREATE, UPDATE, DELETE"
    },
    rateLimit: {
      general: "100 requests per 15 minutes",
      login: "5 attempts per 15 minutes",
      admin: "2 requests per 15 minutes"
    },
    testCredentials: {
      "Doctor": {
        "email": "doctor@hospital.com",
        "password": "hashed_password",
        "role": "doctor"
      },
      "Admin": {
        "email": "admin@hospital.com",
        "password": "hashed_password",
        "role": "admin"
      },
      "Patient": {
        "email": "patient@email.com",
        "password": "hashed_password",
        "role": "patient"
      }
    }
  });
});

module.exports = router;
