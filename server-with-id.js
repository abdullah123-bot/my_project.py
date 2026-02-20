const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');

const patientService = require('./patient.service');
const { login } = require('./auth.middleware');
const { validateLogin } = require('./validation.middleware');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const logger = console;

app.get('/Patient', async (req, res) => {
  try {
    const result = await patientService.search(req.query, null, logger);
    res.json({ total: result.total, data: result.data });
  } catch (err) {
    logger.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Return login link for this server
app.get('/auth/login-link', (req, res) => {
  const port = process.env.PORT || 3001;
  res.json({ loginUrl: `http://localhost:${port}/auth/login` });
});

// Login endpoint (reuses existing auth middleware)
app.post('/auth/login', validateLogin, (req, res) => {
  try {
    login(req, res);
  } catch (err) {
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

app.get('/Patient/:id', async (req, res) => {
  try {
    const result = await patientService.searchById({ id: req.params.id }, null, logger);
    if (result.error) return res.status(404).json({ error: result.error });
    res.json(result.data[0]);
  } catch (err) {
    logger.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/Patient', async (req, res) => {
  try {
    const newPatient = await patientService.create(req.body || {});
    res.status(201)
      .location(`/Patient/${newPatient.id}`)
      .json(newPatient);
  } catch (err) {
    logger.error(err);
    res.status(400).json({ error: err.message });
  }
});

app.put('/Patient/:id', async (req, res) => {
  try {
    const updated = await patientService.update(req.params.id, req.body || {});
    res.json(updated);
  } catch (err) {
    logger.error(err);
    res.status(404).json({ error: err.message });
  }
});

app.patch('/Patient/:id', async (req, res) => {
  try {
    const eTag = req.header('If-Match');
    const updated = await patientService.patch(req.params.id, req.body || {}, eTag);
    res.json(updated);
  } catch (err) {
    logger.error(err);
    if (err.message && err.message.startsWith('Conflict')) return res.status(412).json({ error: err.message });
    res.status(404).json({ error: err.message });
  }
});

app.delete('/Patient/:id', async (req, res) => {
  try {
    const result = await patientService.deletePatient(req.params.id);
    res.status(204).end();
  } catch (err) {
    logger.error(err);
    res.status(404).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`server-with-id listening on ${PORT}`));

module.exports = app;
