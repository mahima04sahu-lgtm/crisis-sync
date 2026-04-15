require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const socketIo = require('socket.io');

const Incident = require('./models/Incident');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('[DB] Connected'))
  .catch(err => console.error('[DB] Connection Error:', err));

// --- ONE API ONLY: POST /api/incident ---
app.post('/api/incident', async (req, res) => {
  try {
    const { type, zone } = req.body;

    if (!type || !zone) {
      return res.status(400).json({ error: 'Type and zone are required' });
    }

    const incident = new Incident({ type, zone });
    await incident.save();

    // Emit "incident_created" as per requirements
    io.emit('incident_created', incident);

    res.status(201).json(incident);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create incident' });
  }
});

// GET: Fetch all incidents
app.get('/api/incidents', async (req, res) => {
  try {
    const incidents = await Incident.find().sort({ timestamp: -1 });
    res.json(incidents);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch incidents' });
  }
});

// PATCH: Resolve incident
app.patch('/api/incidents/:id', async (req, res) => {
  try {
    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { status: 'RESOLVED' },
      { new: true }
    );
    // Notify change
    io.emit('incident_created', incident);
    res.json(incident);
  } catch (err) {
    res.status(500).json({ error: 'Failed to resolve' });
  }
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`[SERVER] Running on port ${PORT}`);
});
