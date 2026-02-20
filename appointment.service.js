const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// In-memory database for appointments
const appointments = new Map();

// Generate ETag
const generateETag = (appointment) => {
  const hash = crypto.createHash('sha256');
  hash.update(JSON.stringify(appointment));
  return `"${hash.digest('hex').substring(0, 8)}"`;
};

// Initialize sample appointments
const initializeSampleData = () => {
  const sampleAppointments = [
    {
      resourceType: "Appointment",
      id: "apt-001",
      status: "booked",
      description: "Annual checkup",
      start: "2026-02-20T09:00:00Z",
      end: "2026-02-20T09:30:00Z",
      participant: [
        { actor: { reference: "Patient/123" }, status: "accepted" },
        { actor: { reference: "Practitioner/doc-001" }, status: "accepted" }
      ],
      reasonCode: [{ coding: [{ system: "http://snomed.info/sct", code: "General Checkup" }] }]
    },
    {
      resourceType: "Appointment",
      id: "apt-002",
      status: "proposed",
      description: "Surgery consultation",
      start: "2026-02-25T14:00:00Z",
      end: "2026-02-25T14:30:00Z",
      participant: [
        { actor: { reference: "Patient/124" }, status: "tentative" },
        { actor: { reference: "Practitioner/doc-002" }, status: "accepted" }
      ],
      reasonCode: [{ coding: [{ system: "http://snomed.info/sct", code: "Surgery Consultation" }] }]
    }
  ];

  sampleAppointments.forEach(appointment => {
    appointment.meta = {
      versionId: "1",
      lastUpdated: new Date().toISOString()
    };
    appointment.eTag = generateETag(appointment);
    appointments.set(appointment.id, appointment);
  });
};

// CRUD Operations
const search = async (query = {}) => {
  let results = Array.from(appointments.values());
  
  // Filter by status
  if (query.status) {
    results = results.filter(apt => apt.status === query.status);
  }
  
  // Filter by patient
  if (query.actor) {
    results = results.filter(apt => 
      apt.participant.some(p => p.actor.reference === query.actor)
    );
  }
  
  return {
    total: results.length,
    data: results
  };
};

const searchById = async (appointmentId) => {
  const appointment = appointments.get(appointmentId);
  if (!appointment) {
    return { error: 'Appointment not found' };
  }
  return { data: [appointment] };
};

const create = async (appointmentData) => {
  const appointmentId = appointmentData.id || `apt-${uuidv4().substring(0, 8)}`;
  
  const newAppointment = {
    resourceType: 'Appointment',
    id: appointmentId,
    ...appointmentData,
    meta: {
      versionId: '1',
      lastUpdated: new Date().toISOString()
    }
  };
  
  newAppointment.eTag = generateETag(newAppointment);
  appointments.set(appointmentId, newAppointment);
  
  return newAppointment;
};

const update = async (appointmentId, appointmentData) => {
  const existing = appointments.get(appointmentId);
  if (!existing) {
    throw new Error('Appointment not found');
  }

  const updated = {
    resourceType: 'Appointment',
    id: appointmentId,
    ...appointmentData,
    meta: existing.meta
  };

  if (!updated.meta) {
    updated.meta = {};
  }
  const currentVersion = parseInt(updated.meta.versionId || 0);
  updated.meta.versionId = String(currentVersion + 1);
  updated.meta.lastUpdated = new Date().toISOString();
  
  updated.eTag = generateETag(updated);
  appointments.set(appointmentId, updated);
  
  return updated;
};

const deleteAppointment = async (appointmentId) => {
  const appointment = appointments.get(appointmentId);
  if (!appointment) {
    throw new Error('Appointment not found');
  }
  
  appointments.delete(appointmentId);
  return { success: true, id: appointmentId };
};

// Initialize sample data
initializeSampleData();

module.exports = {
  search,
  searchById,
  create,
  update,
  deleteAppointment,
  generateETag,
  appointments
};
