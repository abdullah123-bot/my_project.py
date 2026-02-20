/**
 * @swagger
 * /health:
 *   get:
 *     tags:
 *       - System
 *     summary: Health check endpoint
 *     description: Verify API is running
 *     responses:
 *       200:
 *         description: API is healthy
 */

/**
 * @swagger
 * /:
 *   get:
 *     tags:
 *       - System
 *     summary: API information
 *     description: Get API version and available endpoints
 *     responses:
 *       200:
 *         description: API information
 */

/**
 * @swagger
 * /operations:
 *   get:
 *     tags:
 *       - Documentation
 *     summary: All API Operations Reference
 *     description: Complete documentation of all CRUD operations, authorization requirements, and test credentials
 *     responses:
 *       200:
 *         description: Complete operations documentation
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 title:
 *                   type: string
 *                 version:
 *                   type: string
 *                 baseUrl:
 *                   type: string
 *                 operations:
 *                   type: object
 *                   description: All CRUD operations for all resources
 *                 authentication:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                     header:
 *                       type: string
 *                     expiry:
 *                       type: string
 *                 authorization:
 *                   type: object
 *                   description: Role-based access control (RBAC) with 5 roles
 */

/**
 * @swagger
 * /auth/login:
 *   post:
 *     tags:
 *       - Authentication
 *     summary: User login
 *     description: Authenticate and receive JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: doctor@hospital.com
 *               password:
 *                 type: string
 *                 example: hashed_password
 *     responses:
 *       200:
 *         description: Login successful with JWT token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                 user:
 *                   type: object
 *                   properties:
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *       401:
 *         description: Invalid credentials
 */

/**
 * @swagger
 * /Patient:
 *   get:
 *     tags:
 *       - Patients
 *     summary: List all patients
 *     description: Retrieve all patients with pagination and filtering options
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: _count
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of results per page
 *       - name: _offset
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of results to skip
 *       - name: name
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by patient name
 *       - name: gender
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [male, female, other, unknown]
 *         description: Filter by gender
 *       - name: birthDate
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by birth date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: List of patients
 *       401:
 *         description: Unauthorized
 *   post:
 *     tags:
 *       - Patients
 *     summary: Create new patient
 *     description: Create a new patient record (doctor, nurse, or admin)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - gender
 *             properties:
 *               name:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     text:
 *                       type: string
 *                     given:
 *                       type: array
 *                       items:
 *                         type: string
 *                     family:
 *                       type: string
 *               gender:
 *                 type: string
 *                 enum: [male, female, other, unknown]
 *               birthDate:
 *                 type: string
 *                 format: date
 *                 description: Birth date in YYYY-MM-DD format
 *               telecom:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     system:
 *                       type: string
 *                       enum: [phone, email, fax, sms, url]
 *                     value:
 *                       type: string
 *               address:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     line:
 *                       type: array
 *                       items:
 *                         type: string
 *                     city:
 *                       type: string
 *                     state:
 *                       type: string
 *                     postalCode:
 *                       type: string
 *                     country:
 *                       type: string
 *     responses:
 *       201:
 *         description: Patient created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                   description: Optional resource ID (server will generate if omitted)
 *                 resourceType:
 *                   type: string
 *                 meta:
 *                   type: object
 *                   properties:
 *                     versionId:
 *                       type: string
 *                     lastUpdated:
 *                       type: string
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */

/**
 * @swagger
 * /Patient/{id}:
 *   get:
 *     tags:
 *       - Patients
 *     summary: Get patient by ID
 *     description: Retrieve a specific patient record by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Patient ID
 *     responses:
 *       200:
 *         description: Patient record
 *       404:
 *         description: Patient not found
 *       401:
 *         description: Unauthorized
 *   patch:
 *     tags:
 *       - Patients
 *     summary: Update patient
 *     description: Partially update a patient record (requires ETag for concurrency control)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Patient ID
 *       - name: If-Match
 *         in: header
 *         required: false
 *         schema:
 *           type: string
 *         description: ETag for optimistic concurrency control (optional but recommended)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: array
 *                 items:
 *                   type: object
 *               gender:
 *                 type: string
 *                 enum: [male, female, other, unknown]
 *               birthDate:
 *                 type: string
 *                 format: date
 *               telecom:
 *                 type: array
 *                 items:
 *                   type: object
 *               address:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Patient updated successfully
 *       404:
 *         description: Patient not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       412:
 *         description: Precondition failed (ETag mismatch)
 *   delete:
 *     tags:
 *       - Patients
 *     summary: Delete patient
 *     description: Delete a patient record (admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Patient ID
 *     responses:
 *       204:
 *         description: Patient deleted successfully
 *       404:
 *         description: Patient not found
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /Practitioner:
 *   get:
 *     tags:
 *       - Practitioners
 *     summary: List all practitioners
 *     description: Retrieve all medical practitioners (doctors, nurses, etc.)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: _count
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of results per page
 *       - name: _offset
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of results to skip
 *       - name: name
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by practitioner name
 *       - name: specialty
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by medical specialty
 *     responses:
 *       200:
 *         description: List of practitioners
 *       401:
 *         description: Unauthorized
 *   post:
 *     tags:
 *       - Practitioners
 *     summary: Create new practitioner
 *     description: Create a new medical practitioner record (admin only)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     text:
 *                       type: string
 *               telecom:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     system:
 *                       type: string
 *                       enum: [phone, email, fax, sms, url]
 *                     value:
 *                       type: string
 *               address:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     line:
 *                       type: array
 *                       items:
 *                         type: string
 *                     city:
 *                       type: string
 *                     state:
 *                       type: string
 *                     postalCode:
 *                       type: string
 *                     country:
 *                       type: string
 *               qualification:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     code:
 *                       type: string
 *                       description: Medical degree/certification code
 *                     issuer:
 *                       type: string
 *                       description: Issuing board/organization
 *     responses:
 *       201:
 *         description: Practitioner created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 resourceType:
 *                   type: string
 *                 meta:
 *                   type: object
 *                   properties:
 *                     versionId:
 *                       type: string
 *                     lastUpdated:
 *                       type: string
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (admin only)
 */

/**
 * @swagger
 * /Practitioner/{id}:
 *   get:
 *     tags:
 *       - Practitioners
 *     summary: Get practitioner by ID
 *     description: Retrieve a specific practitioner record by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Practitioner ID
 *     responses:
 *       200:
 *         description: Practitioner record
 *       404:
 *         description: Practitioner not found
 *       401:
 *         description: Unauthorized
 *   patch:
 *     tags:
 *       - Practitioners
 *     summary: Update practitioner
 *     description: Partially update a practitioner record
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Practitioner ID
 *       - name: If-Match
 *         in: header
 *         required: false
 *         schema:
 *           type: string
 *         description: ETag for optimistic concurrency control
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Practitioner updated successfully
 *       404:
 *         description: Practitioner not found
 *       401:
 *         description: Unauthorized
 *   delete:
 *     tags:
 *       - Practitioners
 *     summary: Delete practitioner
 *     description: Delete a practitioner record (admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Practitioner ID
 *     responses:
 *       204:
 *         description: Practitioner deleted successfully
 *       404:
 *         description: Practitioner not found
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /Appointment:
 *   get:
 *     tags:
 *       - Appointments
 *     summary: List all appointments
 *     description: Retrieve all scheduled appointments with filtering options
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: _count
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of results per page
 *       - name: _offset
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of results to skip
 *       - name: status
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [proposed, pending, booked, arrived, fulfilled, cancelled, noshow, entered-in-error, checked-in, waitlist]
 *         description: Filter by appointment status
 *       - name: date
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by appointment date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: List of appointments
 *       401:
 *         description: Unauthorized
 *   post:
 *     tags:
 *       - Appointments
 *     summary: Create new appointment
 *     description: Schedule a new appointment
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *               - start
 *               - end
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [proposed, pending, booked, arrived, fulfilled, cancelled, noshow, entered-in-error, checked-in, waitlist]
 *               start:
 *                 type: string
 *                 format: date-time
 *                 description: Appointment start time (ISO 8601)
 *               end:
 *                 type: string
 *                 format: date-time
 *                 description: Appointment end time (ISO 8601)
 *               participant:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     actor:
 *                       type: string
 *                       description: Reference to Patient, Practitioner, etc.
 *                     status:
 *                       type: string
 *                       enum: [accepted, declined, tentative, needs-action]
 *               description:
 *                 type: string
 *                 description: Appointment reason/description
 *               appointmentType:
 *                 type: string
 *                 description: Type of appointment (consultation, follow-up, etc.)
 *     responses:
 *       201:
 *         description: Appointment created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 resourceType:
 *                   type: string
 *                 meta:
 *                   type: object
 *                   properties:
 *                     versionId:
 *                       type: string
 *                     lastUpdated:
 *                       type: string
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /Appointment/{id}:
 *   get:
 *     tags:
 *       - Appointments
 *     summary: Get appointment by ID
 *     description: Retrieve a specific appointment record by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Appointment ID
 *     responses:
 *       200:
 *         description: Appointment record
 *       404:
 *         description: Appointment not found
 *       401:
 *         description: Unauthorized
 *   patch:
 *     tags:
 *       - Appointments
 *     summary: Update appointment
 *     description: Partially update an appointment (reschedule, change status, etc.)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Appointment ID
 *       - name: If-Match
 *         in: header
 *         required: false
 *         schema:
 *           type: string
 *         description: ETag for optimistic concurrency control
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *               start:
 *                 type: string
 *                 format: date-time
 *               end:
 *                 type: string
 *                 format: date-time
 *               participant:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Appointment updated successfully
 *       404:
 *         description: Appointment not found
 *       401:
 *         description: Unauthorized
 *   delete:
 *     tags:
 *       - Appointments
 *     summary: Delete appointment
 *     description: Cancel/delete an appointment (admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Appointment ID
 *     responses:
 *       204:
 *         description: Appointment deleted successfully
 *       404:
 *         description: Appointment not found
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /Observation:
 *   get:
 *     tags:
 *       - Observations
 *     summary: List all observations
 *     description: Retrieve all clinical observations (lab results, vitals, etc.)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: _count
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of results per page
 *       - name: _offset
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of results to skip
 *       - name: status
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [registered, preliminary, final, amended, corrected, cancelled, entered-in-error, unknown]
 *         description: Filter by observation status
 *       - name: code
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by observation code (LOINC or SNOMED)
 *       - name: date
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by observation date
 *     responses:
 *       200:
 *         description: List of observations
 *       401:
 *         description: Unauthorized
 *   post:
 *     tags:
 *       - Observations
 *     summary: Create new observation
 *     description: Record a clinical observation (lab result, vital sign, etc.)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *               - code
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [registered, preliminary, final, amended, corrected, cancelled, entered-in-error, unknown]
 *               code:
 *                 type: object
 *                 properties:
 *                   coding:
 *                     type: array
 *                     items:
 *                       type: object
 *                       properties:
 *                         system:
 *                           type: string
 *                           description: Code system (e.g., http://loinc.org, http://snomed.info/sct)
 *                         code:
 *                           type: string
 *                         display:
 *                           type: string
 *               subject:
 *                 type: string
 *                 description: Reference to Patient
 *               effectiveDateTime:
 *                 type: string
 *                 format: date-time
 *                 description: Observation date/time
 *               performer:
 *                 type: array
 *                 items:
 *                   type: string
 *                   description: Reference to Practitioner
 *               valueQuantity:
 *                 type: object
 *                 properties:
 *                   value:
 *                     type: number
 *                   unit:
 *                     type: string
 *                   system:
 *                     type: string
 *                   code:
 *                     type: string
 *               valueString:
 *                 type: string
 *                 description: Text result
 *               interpretation:
 *                 type: string
 *                 enum: [L, H, LL, HH, A, AA, U, null]
 *                 description: Lab value interpretation (Low, High, etc.)
 *               referenceRange:
 *                 type: object
 *                 properties:
 *                   low:
 *                     type: number
 *                   high:
 *                     type: number
 *                   text:
 *                     type: string
 *     responses:
 *       201:
 *         description: Observation created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                 resourceType:
 *                   type: string
 *                 meta:
 *                   type: object
 *                   properties:
 *                     versionId:
 *                       type: string
 *                     lastUpdated:
 *                       type: string
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /Observation/{id}:
 *   get:
 *     tags:
 *       - Observations
 *     summary: Get observation by ID
 *     description: Retrieve a specific observation/lab result by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Observation ID
 *     responses:
 *       200:
 *         description: Observation record
 *       404:
 *         description: Observation not found
 *       401:
 *         description: Unauthorized
 *   patch:
 *     tags:
 *       - Observations
 *     summary: Update observation
 *     description: Correct or amend an observation record
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Observation ID
 *       - name: If-Match
 *         in: header
 *         required: false
 *         schema:
 *           type: string
 *         description: ETag for optimistic concurrency control
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Observation updated successfully
 *       404:
 *         description: Observation not found
 *       401:
 *         description: Unauthorized
 *   delete:
 *     tags:
 *       - Observations
 *     summary: Delete observation
 *     description: Mark observation as entered-in-error (admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Observation ID
 *     responses:
 *       204:
 *         description: Observation deleted successfully
 *       404:
 *         description: Observation not found
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /Organization:
 *   get:
 *     tags:
 *       - Organizations
 *     summary: List all organizations
 *     description: Retrieve all healthcare organizations, facilities, and departments
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: _count
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of results per page
 *       - name: _offset
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of results to skip
 *       - name: name
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by organization name
 *       - name: type
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by organization type (hospital, clinic, laboratory, etc.)
 *     responses:
 *       200:
 *         description: List of organizations
 *       401:
 *         description: Unauthorized
 *   post:
 *     tags:
 *       - Organizations
 *     summary: Create new organization
 *     description: Create a new healthcare organization record (admin only)
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Organization name
 *               type:
 *                 type: string
 *                 description: Organization type (hospital, clinic, laboratory, pharmacy, etc.)
 *               telecom:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     system:
 *                       type: string
 *                       enum: [phone, email, fax, sms, url]
 *                     value:
 *                       type: string
 *               address:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     type:
 *                       type: string
 *                       enum: [postal, physical, both]
 *                     use:
 *                       type: string
 *                       enum: [home, work, temp, old, billing]
 *                     line:
 *                       type: array
 *                       items:
 *                         type: string
 *                     city:
 *                       type: string
 *                     state:
 *                       type: string
 *                     postalCode:
 *                       type: string
 *                     country:
 *                       type: string
 *               contact:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     purpose:
 *                       type: string
 *                     name:
 *                       type: string
 *                     telecom:
 *                       type: array
 *                       items:
 *                         type: object
 *     responses:
 *       201:
 *         description: Organization created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   format: uuid
 *                   description: Optional resource ID (server will generate if omitted)
 *                 resourceType:
 *                   type: string
 *               name:
 *                 type: string
 *                 description: Organization name
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden (admin only)

/**
 * @swagger
 * /Organization/{id}:
 *   get:
 *     tags:
 *       - Organizations
 *     summary: Get organization by ID
 *     description: Retrieve a specific organization record by ID
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *     responses:
 *       200:
 *         description: Organization record
 *       404:
 *         description: Organization not found
 *       401:
 *         description: Unauthorized
 *   patch:
 *     tags:
 *       - Organizations
 *     summary: Update organization
 *     description: Update organization details
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *       - name: If-Match
 *         in: header
 *         required: false
 *         schema:
 *           type: string
 *         description: ETag for optimistic concurrency control
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *               telecom:
 *                 type: array
 *               address:
 *                 type: array
 *     responses:
 *       200:
 *         description: Organization updated successfully
 *       404:
 *         description: Organization not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *   delete:
 *     tags:
 *       - Organizations
 *     summary: Delete organization
 *     description: Delete an organization record (admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Organization ID
 *     responses:
 *       204:
 *         description: Organization deleted successfully
 *       404:
 *         description: Organization not found
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /admin/audit:
 *   get:
 *     tags:
 *       - Admin
 *     summary: View audit logs
 *     description: View complete operation audit logs with filtering (admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: _count
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Number of log entries per page
 *       - name: _offset
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of entries to skip
 *       - name: user
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter by user email
 *       - name: operation
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [CREATE, READ, UPDATE, DELETE]
 *         description: Filter by operation type
 *       - name: resource
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [Patient, Practitioner, Appointment, Observation, Organization]
 *         description: Filter by resource type
 *       - name: fromDate
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter from date (ISO 8601)
 *       - name: toDate
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           format: date-time
 *         description: Filter to date (ISO 8601)
 *     responses:
 *       200:
 *         description: Audit logs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 logs:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       timestamp:
 *                         type: string
 *                         format: date-time
 *                       user:
 *                         type: string
 *                       role:
 *                         type: string
 *                       operation:
 *                         type: string
 *                       resource:
 *                         type: string
 *                       resourceId:
 *                         type: string
 *                       changes:
 *                         type: object
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /admin/audit/{resourceType}/{id}:
 *   get:
 *     tags:
 *       - Admin
 *     summary: View audit log for specific resource
 *     description: View complete audit history for a specific resource
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: resourceType
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           enum: [Patient, Practitioner, Appointment, Observation, Organization]
 *         description: Type of resource
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Resource ID
 *     responses:
 *       200:
 *         description: Audit history for resource
 *       404:
 *         description: Resource not found
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /admin/cache:
 *   get:
 *     tags:
 *       - Admin
 *     summary: View cache statistics
 *     description: View cache performance statistics and metrics (admin only)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cache statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 cacheStats:
 *                   type: object
 *                   properties:
 *                     totalItems:
 *                       type: integer
 *                       description: Total cached items
 *                     hitRate:
 *                       type: string
 *                       description: Cache hit rate percentage
 *                     entries:
 *                       type: object
 *                       description: Items cached by resource type
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

/**
 * @swagger
 * /admin/cache/{key}:
 *   delete:
 *     tags:
 *       - Admin
 *     summary: Clear cache entry
 *     description: Clear a specific cache entry (admin only)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: key
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *         description: Cache key to clear (e.g., Patient:12345)
 *     responses:
 *       204:
 *         description: Cache entry cleared successfully
 *       404:
 *         description: Cache key not found
 *       403:
 *         description: Forbidden (admin only)
 *       401:
 *         description: Unauthorized
 */

module.exports = {};
