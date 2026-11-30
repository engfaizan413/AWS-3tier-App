const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

if (process.env.SERVE_FRONTEND === 'true') {
  const path = require('path');
  app.use(express.static(path.join(__dirname, '../frontend')));
}

// Connection details come from environment variables (set in /opt/notes-api/.env)
const pool = mysql.createPool({
  host: process.env.DB_HOST,          // RDS endpoint
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
});

// Create the table on startup if it doesn't exist
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      content VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

// Health check (tests the DB connection too)
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', db: err.code || err.message });
  }
});

app.get('/api/notes', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM notes ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/notes', async (req, res) => {
  const content = (req.body.content || '').trim();
  if (!content) return res.status(400).json({ error: 'Content required' });
  try {
    const [result] = await pool.query('INSERT INTO notes (content) VALUES (?)', [content]);
    res.status(201).json({ id: result.insertId, content });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/notes/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM notes WHERE id = ?', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

const PORT = 3000;
initDb()
  .then(() => app.listen(PORT, '0.0.0.0', () => console.log(`API running on :${PORT}`)))
  .catch((err) => {
    console.error('DB init failed:', err.code, err.message);
    process.exit(1); // systemd will restart and retry
  });