const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Import middlewares and services
const { verifyToken, login } = require('./auth.middleware');
const { requireRole, requirePermission, requireOwnerOrAdmin } = require('./rbac.middleware');
const { validatePatient, validatePatientUpdate, validateLogin, sanitizeInput } = require('./validation.middleware');
const { auditLogger, getAuditLogs, getPatientAuditLog } = require('./audit.middleware');
const { cacheMiddleware, getCacheStats, clearAllCache } = require('./cache.middleware');
const { apiLimiter, loginLimiter, strictLimiter } = require('./ratelimit.middleware');
const patientService = require('./patient.service');
const doctorService = require('./doctor.service');
const appointmentService = require('./appointment.service');
const observationService = require('./observation.service');
const organizationService = require('./organization.service');

// Operations routes
const operationsRouter = require('./operations.route');

const app = express();
const port = 3000;

// ====== SECURITY MIDDLEWARES ======
// Helmet for security headers
app.use(helmet());

// CORS configuration for multi-institutional access
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    'https://hospital-portal.com',
    'https://clinic-admin.com'
  ],
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'If-Match']
};

app.use(cors(corsOptions));

// Request logging
app.use(morgan(':method :url :status :response-time ms'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Input sanitization
app.use(sanitizeInput);

// Audit logging
app.use(auditLogger);

// ====== WELCOME & HEALTH CHECK ======
app.get('/', (req, res) => {
  res.json({
    message: '🏥 FHIR Medical Records API',
    status: 'active',
    version: '1.0.0',
    documentation: 'See README.md for API documentation',
    endpoints: {
      health: '/health',
      login: 'POST /auth/login',
      patients: 'GET /Patient',
      doctors: 'GET /Practitioner',
      appointments: 'GET /Appointment',
      audit: 'GET /admin/audit (admin only)',
      cache: 'GET /admin/cache (admin only)'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// ====== API DOCUMENTATION (SWAGGER) ======
try {
  const { swaggerUi, specs } = require('./swagger-config');
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(specs, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'FHIR Medical Records API'
  }));
  console.log('📖 Swagger UI available at /docs');
} catch (err) {
  console.log('⚠️  Swagger UI not available:', err.message);
}

// ====== AUTHENTICATION ======
app.post('/auth/login', loginLimiter, validateLogin, (req, res) => {
  try {
    login(req, res);
  } catch (err) {
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// ====== PATIENT ENDPOINTS ======

// GET /Patient - List all patients (with caching)
app.get('/Patient',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(600),
  async (req, res) => {
    try {
      const result = await patientService.search({}, {}, { info: () => {} });
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: result.total,
        entry: result.data.map(patient => ({
          fullUrl: `/Patient/${patient.id}`,
          resource: patient
        }))
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// GET /Patient/:id - Get specific patient
app.get('/Patient/:id',
  verifyToken,
  requireOwnerOrAdmin,
  cacheMiddleware(300),
  async (req, res) => {
    try {
      const result = await patientService.searchById({ id: req.params.id }, {}, { info: () => {} });
      if (result.error) {
        return res.status(404).json({ error: result.error });
      }
      const patient = result.data[0];
      res.set('ETag', patient.eTag);
      res.json(patient);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /Patient - Create new patient
app.post('/Patient',
  verifyToken,
  requireRole('doctor', 'admin'),
  validatePatient,
  async (req, res) => {
    try {
      const patient = await patientService.create(req.body);
      res.status(201).set('ETag', patient.eTag).json(patient);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PUT /Patient/:id - Replace patient (full update)
app.put('/Patient/:id',
  verifyToken,
  requireRole('doctor', 'admin'),
  validatePatient,
  async (req, res) => {
    try {
      const ifMatch = req.get('If-Match');
      const patient = await patientService.searchById(
        { id: req.params.id },
        {},
        { info: () => {} }
      );
      
      if (patient.error) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      if (ifMatch && patient.data[0].eTag !== ifMatch) {
        return res.status(412).json({
          error: 'Precondition Failed',
          message: 'ETag mismatch - resource has been modified'
        });
      }

      const updated = await patientService.update(req.params.id, req.body);
      res.set('ETag', updated.eTag).json(updated);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PATCH /Patient/:id - Partial update
app.patch('/Patient/:id',
  verifyToken,
  requireRole('doctor', 'admin'),
  validatePatientUpdate,
  async (req, res) => {
    try {
      const ifMatch = req.get('If-Match');
      const updated = await patientService.patch(req.params.id, req.body, ifMatch);
      res.set('ETag', updated.eTag).json(updated);
    } catch (err) {
      if (err.message.includes('Conflict')) {
        return res.status(412).json({ error: err.message });
      }
      res.status(400).json({ error: err.message });
    }
  }
);

// DELETE /Patient/:id - Delete patient
app.delete('/Patient/:id',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const result = await patientService.deletePatient(req.params.id);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  }
);

// GET /Patient/:id/_history - Get patient version history
app.get('/Patient/:id/_history',
  verifyToken,
  requirePermission('read'),
  async (req, res) => {
    try {
      const history = await patientService.getHistory(req.params.id);
      res.json(history);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  }
);

// ====== AUDIT & ADMIN ENDPOINTS ======

// GET /admin/audit - View audit logs (admin only)
app.get('/admin/audit',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    getAuditLogs(req, res);
  }
);

// GET /admin/audit/Patient/:id - View audit log for specific patient
app.get('/admin/audit/Patient/:id',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    getPatientAuditLog(req, res);
  }
);

// GET /admin/cache - View cache statistics
app.get('/admin/cache',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    getCacheStats(req, res);
  }
);

// POST /admin/cache/clear - Clear cache
app.post('/admin/cache/clear',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    clearAllCache(req, res);
  }
);

// ====== PRACTITIONER (DOCTOR) ENDPOINTS ======

// GET /Practitioner - List all doctors
app.get('/Practitioner',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(600),
  async (req, res) => {
    try {
      const result = await doctorService.search();
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: result.total,
        entry: result.data.map(doctor => ({
          fullUrl: `/Practitioner/${doctor.id}`,
          resource: doctor
        }))
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// GET /Practitioner/:id - Get specific doctor
app.get('/Practitioner/:id',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(300),
  async (req, res) => {
    try {
      const result = await doctorService.searchById(req.params.id);
      if (result.error) {
        return res.status(404).json({ error: result.error });
      }
      const doctor = result.data[0];
      res.set('ETag', doctor.eTag);
      res.json(doctor);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /Practitioner - Create new doctor (admin only)
app.post('/Practitioner',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const doctor = await doctorService.create(req.body);
      res.status(201).set('ETag', doctor.eTag).json(doctor);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PUT /Practitioner/:id - Update doctor
app.put('/Practitioner/:id',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const ifMatch = req.get('If-Match');
      const doctor = await doctorService.searchById(req.params.id);
      
      if (doctor.error) {
        return res.status(404).json({ error: 'Doctor not found' });
      }

      if (ifMatch && doctor.data[0].eTag !== ifMatch) {
        return res.status(412).json({
          error: 'Precondition Failed',
          message: 'ETag mismatch'
        });
      }

      const updated = await doctorService.update(req.params.id, req.body);
      res.set('ETag', updated.eTag).json(updated);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// DELETE /Practitioner/:id - Delete doctor
app.delete('/Practitioner/:id',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const result = await doctorService.deleteDoctor(req.params.id);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  }
);

// ====== APPOINTMENT ENDPOINTS ======

// GET /Appointment - List appointments
app.get('/Appointment',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(300),
  async (req, res) => {
    try {
      const result = await appointmentService.search(req.query);
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: result.total,
        entry: result.data.map(apt => ({
          fullUrl: `/Appointment/${apt.id}`,
          resource: apt
        }))
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// GET /Appointment/:id - Get specific appointment
app.get('/Appointment/:id',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(300),
  async (req, res) => {
    try {
      const result = await appointmentService.searchById(req.params.id);
      if (result.error) {
        return res.status(404).json({ error: result.error });
      }
      const apt = result.data[0];
      res.set('ETag', apt.eTag);
      res.json(apt);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /Appointment - Create new appointment
app.post('/Appointment',
  verifyToken,
  requireRole('doctor', 'admin'),
  async (req, res) => {
    try {
      const apt = await appointmentService.create(req.body);
      res.status(201).set('ETag', apt.eTag).json(apt);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PUT /Appointment/:id - Update appointment
app.put('/Appointment/:id',
  verifyToken,
  requireRole('doctor', 'admin'),
  async (req, res) => {
    try {
      const ifMatch = req.get('If-Match');
      const apt = await appointmentService.searchById(req.params.id);
      
      if (apt.error) {
        return res.status(404).json({ error: 'Appointment not found' });
      }

      if (ifMatch && apt.data[0].eTag !== ifMatch) {
        return res.status(412).json({
          error: 'Precondition Failed',
          message: 'ETag mismatch'
        });
      }

      const updated = await appointmentService.update(req.params.id, req.body);
      res.set('ETag', updated.eTag).json(updated);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// DELETE /Appointment/:id - Delete appointment
app.delete('/Appointment/:id',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const result = await appointmentService.deleteAppointment(req.params.id);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  }
);

// ====== AUDIT & ADMIN ENDPOINTS ======

// GET /admin/audit - View audit logs (admin only)
app.get('/admin/audit',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    getAuditLogs(req, res);
  }
);

// GET /admin/audit/Patient/:id - View audit log for specific patient
app.get('/admin/audit/Patient/:id',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    getPatientAuditLog(req, res);
  }
);

// GET /admin/cache - View cache statistics
app.get('/admin/cache',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    getCacheStats(req, res);
  }
);

// POST /admin/cache/clear - Clear cache
app.post('/admin/cache/clear',
  verifyToken,
  requireRole('admin'),
  (req, res) => {
    clearAllCache(req, res);
  }
);

// ====== OBSERVATION ENDPOINTS ======

// GET /Observation - List observations (lab results, vitals)
app.get('/Observation',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(300),
  async (req, res) => {
    try {
      const result = await observationService.search(req.query);
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: result.total,
        entry: result.data.map(obs => ({
          fullUrl: `/Observation/${obs.id}`,
          resource: obs
        }))
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// GET /Observation/:id - Get specific observation
app.get('/Observation/:id',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(300),
  async (req, res) => {
    try {
      const result = await observationService.searchById(req.params.id);
      if (result.error) {
        return res.status(404).json({ error: result.error });
      }
      const obs = result.data[0];
      res.set('ETag', obs.eTag);
      res.json(obs);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /Observation - Create new observation
app.post('/Observation',
  verifyToken,
  requireRole('doctor', 'admin'),
  async (req, res) => {
    try {
      const obs = await observationService.create(req.body);
      res.status(201).set('ETag', obs.eTag).json(obs);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PUT /Observation/:id - Update observation
app.put('/Observation/:id',
  verifyToken,
  requireRole('doctor', 'admin'),
  async (req, res) => {
    try {
      const ifMatch = req.get('If-Match');
      const obs = await observationService.searchById(req.params.id);
      
      if (obs.error) {
        return res.status(404).json({ error: 'Observation not found' });
      }

      if (ifMatch && obs.data[0].eTag !== ifMatch) {
        return res.status(412).json({
          error: 'Precondition Failed',
          message: 'ETag mismatch'
        });
      }

      const updated = await observationService.update(req.params.id, req.body);
      res.set('ETag', updated.eTag).json(updated);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// DELETE /Observation/:id - Delete observation
app.delete('/Observation/:id',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const result = await observationService.deleteObservation(req.params.id);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  }
);

// ====== ORGANIZATION ENDPOINTS ======

// GET /Organization - List organizations
app.get('/Organization',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(600),
  async (req, res) => {
    try {
      const result = await organizationService.search();
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: result.total,
        entry: result.data.map(org => ({
          fullUrl: `/Organization/${org.id}`,
          resource: org
        }))
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// GET /Organization/:id - Get specific organization
app.get('/Organization/:id',
  verifyToken,
  requirePermission('read'),
  cacheMiddleware(600),
  async (req, res) => {
    try {
      const result = await organizationService.searchById(req.params.id);
      if (result.error) {
        return res.status(404).json({ error: result.error });
      }
      const org = result.data[0];
      res.set('ETag', org.eTag);
      res.json(org);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /Organization - Create new organization (admin only)
app.post('/Organization',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const org = await organizationService.create(req.body);
      res.status(201).set('ETag', org.eTag).json(org);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PUT /Organization/:id - Update organization
app.put('/Organization/:id',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const ifMatch = req.get('If-Match');
      const org = await organizationService.searchById(req.params.id);
      
      if (org.error) {
        return res.status(404).json({ error: 'Organization not found' });
      }

      if (ifMatch && org.data[0].eTag !== ifMatch) {
        return res.status(412).json({
          error: 'Precondition Failed',
          message: 'ETag mismatch'
        });
      }

      const updated = await organizationService.update(req.params.id, req.body);
      res.set('ETag', updated.eTag).json(updated);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// DELETE /Organization/:id - Delete organization
app.delete('/Organization/:id',
  verifyToken,
  requireRole('admin'),
  async (req, res) => {
    try {
      const result = await organizationService.deleteOrganization(req.params.id);
      res.json(result);
    } catch (err) {
      res.status(404).json({ error: err.message });
    }
  }
);

// ====== ERROR HANDLING ======
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// ====== API OPERATIONS & DOCUMENTATION ======
app.use('/', operationsRouter);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path
  });
});

// ====== START SERVER ======
app.listen(port, () => {
  console.log(`\n🚀 FHIR Server running: http://localhost:${port}`);
  console.log(`✅ Health check: GET http://localhost:${port}/health`);
  console.log(`✅ Login: POST http://localhost:${port}/auth/login`);
  console.log(`✅ Patients: GET http://localhost:${port}/Patient`);
  console.log(`✅ Audit logs: GET http://localhost:${port}/admin/audit (admin only)`);
  console.log(`\n📚 Documentation: See README.md for API usage\n`);
});

module.exports = app;
