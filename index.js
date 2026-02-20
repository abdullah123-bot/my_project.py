const app = require('./app');

const port = process.env.PORT || 3002;

app.listen(port, () => {
  console.log(`\n🚀 FHIR Server running: http://localhost:${port}`);
  console.log(`📄 API Documentation: http://localhost:${port}/docs\n`);
});