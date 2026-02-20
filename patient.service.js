const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// In-memory patient database (replace with real DB)
const patients = new Map();

// Initialize with sample data
const initializeSampleData = () => {
  const samplePatients = [
    {
      resourceType: "Patient",
      id: "123",
      name: [{ text: "Ahmed Khan" }],
      gender: "male",
      birthDate: "1990-05-15",
      contact: [{ value: "+92-300-1234567" }],
      address: [{ city: "Karachi", country: "Pakistan" }]
    },
    {
      resourceType: "Patient",
      id: "124",
      name: [{ text: "Fatima Ali" }],
      gender: "female",
      birthDate: "1985-08-22",
      contact: [{ value: "+92-300-9876543" }],
      address: [{ city: "Lahore", country: "Pakistan" }]
    }
  ];

  samplePatients.forEach(patient => {
    patient.meta = {
      versionId: "1",
      lastUpdated: new Date().toISOString()
    };
    patient.eTag = generateETag(patient);
    patients.set(patient.id, patient);
  });
};

// Generate ETag from patient data
const generateETag = (patient) => {
  const hash = crypto.createHash('sha256');
  hash.update(JSON.stringify(patient));
  return `"${hash.digest('hex').substring(0, 8)}"`;
};

// Increment version
const incrementVersion = (patient) => {
  if (!patient.meta) {
    patient.meta = {};
  }
  const currentVersion = parseInt(patient.meta.versionId || 0);
  patient.meta.versionId = String(currentVersion + 1);
  patient.meta.lastUpdated = new Date().toISOString();
};

// Search all patients
const search = async (args, context, logger) => {
  logger.info('🔍 Patient search');
  return {
    total: patients.size,
    data: Array.from(patients.values())
  };
};

// Search patient by ID
const searchById = async (args, context, logger) => {
  logger.info('🔍 Patient by ID:', args.id);
  const patient = patients.get(args.id);
  if (!patient) {
    return { error: 'Patient not found' };
  }
  return { data: [patient] };
};

// Create new patient
const create = async (patientData) => {
  const patientId = patientData.id || uuidv4();
  
  const newPatient = {
    resourceType: 'Patient',
    id: patientId,
    ...patientData,
    meta: {
      versionId: '1',
      lastUpdated: new Date().toISOString()
    }
  };
  
  newPatient.eTag = generateETag(newPatient);
  patients.set(patientId, newPatient);
  
  return newPatient;
};

// Update patient (full replacement)
const update = async (patientId, patientData) => {
  const existing = patients.get(patientId);
  if (!existing) {
    throw new Error('Patient not found');
  }

  const updated = {
    resourceType: 'Patient',
    id: patientId,
    ...patientData,
    meta: existing.meta
  };

  incrementVersion(updated);
  updated.eTag = generateETag(updated);
  patients.set(patientId, updated);
  
  return updated;
};

// Partial update (PATCH)
const patch = async (patientId, patchData, eTag) => {
  const existing = patients.get(patientId);
  if (!existing) {
    throw new Error('Patient not found');
  }

  // Check ETag for conflict detection
  if (eTag && existing.eTag !== eTag) {
    throw new Error('Conflict: Patient has been modified. ETag mismatch.');
  }

  // Apply patch
  const updated = { ...existing };
  
  Object.keys(patchData).forEach(key => {
    if (key !== 'id' && key !== 'resourceType' && key !== 'meta') {
      updated[key] = patchData[key];
    }
  });

  incrementVersion(updated);
  updated.eTag = generateETag(updated);
  patients.set(patientId, updated);
  
  return updated;
};

// Delete patient
const deletePatient = async (patientId) => {
  const patient = patients.get(patientId);
  if (!patient) {
    throw new Error('Patient not found');
  }
  
  patients.delete(patientId);
  return { success: true, id: patientId };
};

// Get patient history (versions)
const getHistory = async (patientId) => {
  const patient = patients.get(patientId);
  if (!patient) {
    throw new Error('Patient not found');
  }
  
  return {
    id: patientId,
    currentVersion: patient.meta.versionId,
    lastUpdated: patient.meta.lastUpdated
  };
};

// Initialize sample data
initializeSampleData();

module.exports = {
  search,
  searchById,
  create,
  update,
  patch,
  deletePatient,
  getHistory,
  generateETag,
  patients
};