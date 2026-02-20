const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// In-memory database for practitioners/doctors
const doctors = new Map();

// Generate ETag
const generateETag = (doctor) => {
  const hash = crypto.createHash('sha256');
  hash.update(JSON.stringify(doctor));
  return `"${hash.digest('hex').substring(0, 8)}"`;
};

// Initialize sample doctors
const initializeSampleData = () => {
  const sampleDoctors = [
    {
      resourceType: "Practitioner",
      id: "doc-001",
      name: [{ text: "Dr. Ahmed Hassan", use: "official" }],
      telecom: [{ system: "phone", value: "+92-300-1111111" }],
      address: [{ city: "Karachi", country: "Pakistan" }],
      qualification: [{ code: { coding: [{ system: "http://snomed.info/sct", code: "Doctor" }] } }]
    },
    {
      resourceType: "Practitioner",
      id: "doc-002",
      name: [{ text: "Dr. Fatima Ali", use: "official" }],
      telecom: [{ system: "phone", value: "+92-300-2222222" }],
      address: [{ city: "Lahore", country: "Pakistan" }],
      qualification: [{ code: { coding: [{ system: "http://snomed.info/sct", code: "Surgeon" }] } }]
    }
  ];

  sampleDoctors.forEach(doctor => {
    doctor.meta = {
      versionId: "1",
      lastUpdated: new Date().toISOString()
    };
    doctor.eTag = generateETag(doctor);
    doctors.set(doctor.id, doctor);
  });
};

// CRUD Operations
const search = async () => {
  return {
    total: doctors.size,
    data: Array.from(doctors.values())
  };
};

const searchById = async (doctorId) => {
  const doctor = doctors.get(doctorId);
  if (!doctor) {
    return { error: 'Doctor not found' };
  }
  return { data: [doctor] };
};

const create = async (doctorData) => {
  const doctorId = doctorData.id || `doc-${uuidv4().substring(0, 8)}`;
  
  const newDoctor = {
    resourceType: 'Practitioner',
    id: doctorId,
    ...doctorData,
    meta: {
      versionId: '1',
      lastUpdated: new Date().toISOString()
    }
  };
  
  newDoctor.eTag = generateETag(newDoctor);
  doctors.set(doctorId, newDoctor);
  
  return newDoctor;
};

const update = async (doctorId, doctorData) => {
  const existing = doctors.get(doctorId);
  if (!existing) {
    throw new Error('Doctor not found');
  }

  const updated = {
    resourceType: 'Practitioner',
    id: doctorId,
    ...doctorData,
    meta: existing.meta
  };

  if (!updated.meta) {
    updated.meta = {};
  }
  const currentVersion = parseInt(updated.meta.versionId || 0);
  updated.meta.versionId = String(currentVersion + 1);
  updated.meta.lastUpdated = new Date().toISOString();
  
  updated.eTag = generateETag(updated);
  doctors.set(doctorId, updated);
  
  return updated;
};

const deleteDoctor = async (doctorId) => {
  const doctor = doctors.get(doctorId);
  if (!doctor) {
    throw new Error('Doctor not found');
  }
  
  doctors.delete(doctorId);
  return { success: true, id: doctorId };
};

// Initialize sample data
initializeSampleData();

module.exports = {
  search,
  searchById,
  create,
  update,
  deleteDoctor,
  generateETag,
  doctors
};
