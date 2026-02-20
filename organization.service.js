const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

// In-memory database for healthcare organizations
const organizations = new Map();

// Generate ETag
const generateETag = (org) => {
  const hash = crypto.createHash('sha256');
  hash.update(JSON.stringify(org));
  return `"${hash.digest('hex').substring(0, 8)}"`;
};

// Initialize sample organizations
const initializeSampleData = () => {
  const sampleOrgs = [
    {
      resourceType: "Organization",
      id: "org-001",
      name: "City Hospital",
      alias: ["City Healthcare", "City General Hospital"],
      telecom: [
        { system: "phone", value: "+92-21-111-223-344" },
        { system: "email", value: "info@cityhospital.com" }
      ],
      address: [
        {
          use: "work",
          type: "physical",
          line: ["123 Medical Street"],
          city: "Karachi",
          state: "Sindh",
          postalCode: "75500",
          country: "Pakistan"
        }
      ],
      contact: [
        {
          name: { text: "Dr. Muhammad Ahmed" },
          telecom: [{ system: "phone", value: "+92-300-0000001" }],
          address: { city: "Karachi", country: "Pakistan" }
        }
      ]
    },
    {
      resourceType: "Organization",
      id: "org-002",
      name: "Medical Research Institute",
      alias: ["MRI Pakistan"],
      telecom: [
        { system: "phone", value: "+92-42-111-555-666" },
        { system: "email", value: "contact@mri.edu.pk" }
      ],
      address: [
        {
          use: "work",
          type: "physical",
          line: ["456 Research Avenue"],
          city: "Lahore",
          state: "Punjab",
          postalCode: "54000",
          country: "Pakistan"
        }
      ]
    }
  ];

  sampleOrgs.forEach(org => {
    org.meta = {
      versionId: "1",
      lastUpdated: new Date().toISOString()
    };
    org.eTag = generateETag(org);
    organizations.set(org.id, org);
  });
};

// CRUD Operations
const search = async () => {
  return {
    total: organizations.size,
    data: Array.from(organizations.values())
  };
};

const searchById = async (orgId) => {
  const org = organizations.get(orgId);
  if (!org) {
    return { error: 'Organization not found' };
  }
  return { data: [org] };
};

const create = async (orgData) => {
  const orgId = orgData.id || `org-${uuidv4().substring(0, 8)}`;
  
  const newOrg = {
    resourceType: 'Organization',
    id: orgId,
    ...orgData,
    meta: {
      versionId: '1',
      lastUpdated: new Date().toISOString()
    }
  };
  
  newOrg.eTag = generateETag(newOrg);
  organizations.set(orgId, newOrg);
  
  return newOrg;
};

const update = async (orgId, orgData) => {
  const existing = organizations.get(orgId);
  if (!existing) {
    throw new Error('Organization not found');
  }

  const updated = {
    resourceType: 'Organization',
    id: orgId,
    ...orgData,
    meta: existing.meta
  };

  if (!updated.meta) updated.meta = {};
  const currentVersion = parseInt(updated.meta.versionId || 0);
  updated.meta.versionId = String(currentVersion + 1);
  updated.meta.lastUpdated = new Date().toISOString();
  
  updated.eTag = generateETag(updated);
  organizations.set(orgId, updated);
  
  return updated;
};

const deleteOrganization = async (orgId) => {
  const org = organizations.get(orgId);
  if (!org) {
    throw new Error('Organization not found');
  }
  
  organizations.delete(orgId);
  return { success: true, id: orgId };
};

initializeSampleData();

module.exports = {
  search,
  searchById,
  create,
  update,
  deleteOrganization,
  generateETag,
  organizations
};
