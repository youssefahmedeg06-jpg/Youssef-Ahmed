import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Increase JSON body limits for screenshot/SVG data if needed
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'qc_database.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface DatabasePayload {
  clients?: unknown[];
  issues?: unknown[];
  feedbacks?: unknown[];
  audits?: unknown[];
  companies?: unknown[];
  lastUpdated?: string;
  version?: number;
}

function readDatabase(): DatabasePayload | null {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading database file:', err);
  }
  return null;
}

function writeDatabase(payload: DatabasePayload): boolean {
  try {
    const dataToSave = {
      ...payload,
      lastUpdated: new Date().toISOString(),
      version: (payload.version || 1) + 1,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing database file:', err);
    return false;
  }
}

// ---------------- API ROUTES ----------------

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// GET all QC Data
app.get('/api/qc-data', (req, res) => {
  const db = readDatabase();
  if (db && (db.clients?.length || db.issues?.length || db.companies?.length)) {
    return res.json({
      success: true,
      hasData: true,
      data: db,
    });
  }
  return res.json({
    success: true,
    hasData: false,
    data: null,
  });
});

// POST update full QC Data (used for saving mutations and syncing across devices)
app.post('/api/qc-data', (req, res) => {
  const payload = req.body as DatabasePayload;
  if (!payload) {
    return res.status(400).json({ success: false, error: 'Empty payload' });
  }

  const success = writeDatabase(payload);
  if (success) {
    return res.json({
      success: true,
      message: 'Data saved successfully',
      lastUpdated: new Date().toISOString(),
    });
  } else {
    return res.status(500).json({ success: false, error: 'Failed to write to database' });
  }
});

// POST sync from client (if server has no custom data yet, adopt client data)
app.post('/api/qc-data/sync', (req, res) => {
  const clientPayload = req.body as DatabasePayload;
  const currentDb = readDatabase();

  if (!currentDb || !currentDb.clients || currentDb.clients.length === 0) {
    if (clientPayload && clientPayload.clients && clientPayload.clients.length > 0) {
      writeDatabase(clientPayload);
      return res.json({
        success: true,
        action: 'initialized_from_client',
        data: clientPayload,
      });
    }
  }

  return res.json({
    success: true,
    action: 'server_authoritative',
    data: currentDb || clientPayload,
  });
});

// POST reset to defaults
app.post('/api/qc-data/reset', (req, res) => {
  try {
    if (fs.existsSync(DB_FILE)) {
      fs.unlinkSync(DB_FILE);
    }
    return res.json({ success: true, message: 'Database reset to default' });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to reset database' });
  }
});

// ---------------- VITE & STATIC SERVING ----------------

async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QC Master System Server running on http://0.0.0.0:${PORT}`);
  });
}

start().catch(err => {
  console.error('Failed to start server:', err);
});
