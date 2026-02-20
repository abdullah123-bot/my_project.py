const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// In-memory database for observations (lab results, vitals)
const observations = new Map();

// Generate ETag
const generateETag = (observation) => {
  const hash = crypto.createHash('sha256');
  hash.update(JSON.stringify(observation));
  return `"${hash.digest('hex').substring(0, 8)}"`;
};

// Initialize sample observations
const initializeSampleData = () => {
  const sampleObservations = [
    {
      resourceType: "Observation",
      id: "obs-001",
      status: "final",
      code: {
        coding: [{ system: "http://loinc.org", code: "2345-7", display: "Glucose [Mass/volume] in Blood" }]
      },
      subject: { reference: "Patient/123" },
      effectiveDateTime: "2026-02-12T10:30:00Z",
      valueQuantity: {
        value: 120,
        unit: "mg/dL",
        system: "http://unitsofmeasure.org",
        code: "mg/dL"
      },
      referenceRange: [
        {
          low: { value: 70 },
          high: { value: 100 }
        }
      ]
    },
    {
      resourceType: "Observation",
      id: "obs-002",
      status: "final",
      code: {
        coding: [{ system: "http://loinc.org", code: "8480-6", display: "Systolic blood pressure" }]
      },
      subject: { reference: "Patient/124" },
      effectiveDateTime: "2026-02-12T14:00:00Z",
      valueQuantity: {
        value: 140,
        unit: "mmHg",
        system: "http://unitsofmeasure.org",
        code: "mm[Hg]"
      }
    }
  ];

  sampleObservations.forEach(obs => {
    obs.meta = {
      versionId: "1",
      lastUpdated: new Date().toISOString()
    };
    obs.eTag = generateETag(obs);
    observations.set(obs.id, obs);
  });
};

// CRUD Operations
const search = async (query = {}) => {
  let results = Array.from(observations.values());
  
  if (query.subject) {
    results = results.filter(obs => obs.subject?.reference === query.subject);
  }
  
  if (query.code) {
    results = results.filter(obs => 
      obs.code?.coding?.some(c => c.code === query.code)
    );
  }
  
  if (query.status) {
    results = results.filter(obs => obs.status === query.status);
  }
  
  return { total: results.length, data: results };
};

const searchById = async (observationId) => {
  const obs = observations.get(observationId);
  if (!obs) {
    return { error: 'Observation not found' };
  }
  return { data: [obs] };
};

const create = async (observationData) => {
  const obsId = observationData.id || `obs-${uuidv4().substring(0, 8)}`;
  
  const newObs = {
    resourceType: 'Observation',
    id: obsId,
    ...observationData,
    meta: {
      versionId: '1',
      lastUpdated: new Date().toISOString()
    }
  };
  
  newObs.eTag = generateETag(newObs);
  observations.set(obsId, newObs);
  
  return newObs;
};

const update = async (observationId, observationData) => {
  const existing = observations.get(observationId);
  if (!existing) {
    throw new Error('Observation not found');
  }

  const updated = {
    resourceType: 'Observation',
    id: observationId,
    ...observationData,
    meta: existing.meta
  };

  if (!updated.meta) updated.meta = {};
  const currentVersion = parseInt(updated.meta.versionId || 0);
  updated.meta.versionId = String(currentVersion + 1);
  updated.meta.lastUpdated = new Date().toISOString();
  
  updated.eTag = generateETag(updated);
  observations.set(observationId, updated);
  
  return updated;
};

const deleteObservation = async (observationId) => {
  const obs = observations.get(observationId);
  if (!obs) {
    throw new Error('Observation not found');
  }
  
  observations.delete(observationId);
  return { success: true, id: observationId };
};

initializeSampleData();

module.exports = {
  search,
  searchById,
  create,
  update,
  deleteObservation,
  generateETag,
  observations
};
