const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'FHIR Medical Records API',
      version: '1.0.0',
      description: 'A secure, HIPAA-compliant HL7 FHIR-based medical records API with role-based access control, audit logging, and versioning support.',
      contact: {
        name: 'API Support',
        email: 'support@hospital.com'
      },
      license: {
        name: 'FHIR License',
        url: 'http://hl7.org/fhir/R4/license.html'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development Server'
      },
      {
        url: 'https://api.hospital.com',
        description: 'Production Server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Patient: {
          type: 'object',
          required: ['resourceType', 'name', 'gender'],
          properties: {
            resourceType: {
              type: 'string',
              default: 'Patient'
            },
            id: {
              type: 'string',
              format: 'uuid'
            },
            name: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  use: { type: 'string', enum: ['usual', 'official', 'temp', 'nickname', 'previous', 'maiden'] },
                  text: { type: 'string' }
                }
              }
            },
            gender: {
              type: 'string',
              enum: ['male', 'female', 'other', 'unknown']
            },
            birthDate: {
              type: 'string',
              format: 'date'
            },
            contact: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  system: { type: 'string', enum: ['phone', 'fax', 'email', 'pager', 'url', 'sms', 'other'] },
                  value: { type: 'string' }
                }
              }
            },
            address: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  use: { type: 'string', enum: ['home', 'work', 'temp', 'old', 'billing'] },
                  type: { type: 'string', enum: ['postal', 'physical', 'both'] },
                  line: { type: 'array', items: { type: 'string' } },
                  city: { type: 'string' },
                  state: { type: 'string' },
                  postalCode: { type: 'string' },
                  country: { type: 'string' }
                }
              }
            },
            meta: {
              type: 'object',
              properties: {
                versionId: { type: 'string' },
                lastUpdated: { type: 'string', format: 'date-time' }
              }
            }
          }
        },
        Practitioner: {
          type: 'object',
          required: ['resourceType', 'name'],
          properties: {
            resourceType: {
              type: 'string',
              default: 'Practitioner'
            },
            id: {
              type: 'string',
              format: 'uuid'
            },
            name: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  use: { type: 'string', enum: ['usual', 'official', 'temp', 'nickname', 'previous', 'maiden'] },
                  text: { type: 'string' }
                }
              }
            },
            telecom: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  system: { type: 'string' },
                  value: { type: 'string' }
                }
              }
            },
            qualification: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  code: { type: 'string' },
                  issuer: { type: 'string' }
                }
              }
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email'
            },
            password: {
              type: 'string',
              format: 'password'
            }
          }
        },
        LoginResponse: {
          type: 'object',
          properties: {
            token: {
              type: 'string',
              description: 'JWT access token'
            },
            user: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                email: { type: 'string' },
                role: { type: 'string' },
                institution: { type: 'string' }
              }
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string'
            },
            message: {
              type: 'string'
            },
            statusCode: {
              type: 'integer'
            }
          }
        }
      }
    },
    security: [
      {
        BearerAuth: []
      }
    ]
  },
  apis: ['./swagger-docs.js', './app.js']
};

const specs = swaggerJsdoc(options);

module.exports = { swaggerUi, specs };
