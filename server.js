const { initialize, loggers, constants } = require('@asymmetrik/node-fhir-server-core');
const path = require('path');

// Versions import karo
const { VERSIONS } = constants;

// Patient service file banao pehle
const patientService = require('./patient.service');

let config = {
  profiles: {
    Patient: {
      service: './patient.service.js',  // Yeh missing tha!
      versions: [VERSIONS['4_0_0']]     // R4 version
    }
  }
};

let server = initialize(config);
let logger = loggers.get('default');

server.listen(3000, () => {
  logger.info('🚀 FHIR Server chal raha hai: http://localhost:3000');
  console.log('✅ Test: http://localhost:3000/Patient');
  console.log('✅ Test: http://localhost:3000/Patient/123');
});