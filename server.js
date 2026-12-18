const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory store
const events = [];
let nextId = 1;

// Health check for local verification and Railway/Render probes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    nodeVersion: process.version,
    timestamp: new Date().toISOString(),
  });
});

// List all stored events (newest first)
app.get('/api/events', (req, res) => {
  res.json({
    count: events.length,
    events,
  });
});

// Create a new event
app.post('/api/events', (req, res) => {
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (!message) {
    return res.status(400).json({ error: 'Field "message" is required.' });
  }

  const event = {
    id: nextId++,
    message,
    createdAt: new Date().toISOString(),
  };

  events.unshift(event);
  res.status(201).json(event);
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
