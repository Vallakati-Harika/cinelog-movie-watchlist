import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import sqlite3 from 'sqlite3';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbFile = path.resolve(process.cwd(), 'cinelog.db');
let db;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const sqlite = sqlite3.verbose();
    db = new sqlite.Database(dbFile, (err) => {
      if (err) {
        return reject(err);
      }
      db.run(
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          name TEXT NOT NULL,
          password TEXT NOT NULL,
          avatar_color TEXT NOT NULL,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )`,
        (createErr) => {
          if (createErr) {
            return reject(createErr);
          }
          resolve();
        }
      );
    });
  });
}

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

const csvFile = path.resolve(process.cwd(), 'user-data.csv');

app.get('/', (req, res) => {
  res.send('API server is running. Use /api/auth/register, /api/auth/login, or /health.');
});

async function appendUserCsv(entry) {
  const row = `${entry.id},${escapeCsv(entry.name)},${escapeCsv(entry.email)},${escapeCsv(entry.movie)}\n`;
  const exists = await fileExists(csvFile);
  if (!exists) {
    await fs.writeFile(csvFile, 'id,name,email,movie\n', 'utf8');
  }
  await fs.appendFile(csvFile, row, 'utf8');
}

function escapeCsv(value) {
  const str = value == null ? '' : String(value);
  if (/[",\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, avatarColor } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    if (!db) {
      return res.status(500).json({ success: false, error: 'Database not initialized.' });
    }

    const existingUser = await dbGet('SELECT 1 FROM users WHERE email = ?', [normalizedEmail]);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }

    const result = await dbRun(
      'INSERT INTO users (name, email, password, avatar_color) VALUES (?, ?, ?, ?)',
      [name.trim(), normalizedEmail, password, avatarColor || '#8b5cf6']
    );

    const userId = result.lastID || null;
    console.log(`New user created: id=${userId}, name=${name.trim()}, email=${normalizedEmail}`);

    await appendUserCsv({
      id: userId,
      name: name.trim(),
      email: normalizedEmail,
      movie: ''
    });

    res.json({
      success: true,
      user: {
        id: userId,
        email: normalizedEmail,
        name: name.trim(),
        avatarColor: avatarColor || '#8b5cf6'
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, error: 'Internal database error.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Missing email or password' });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    if (!db) {
      return res.status(500).json({ success: false, error: 'Database not initialized.' });
    }

    const user = await dbGet('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (!user) {
      return res.status(400).json({ success: false, error: 'No account found with this email.' });
    }

    if (user.password !== password) {
      return res.status(400).json({ success: false, error: 'Incorrect password.' });
    }

    res.json({
      success: true,
      user: {
        email: user.email,
        name: user.name,
        avatarColor: user.avatar_color
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, error: 'Internal database error.' });
  }
});

app.get('/api/auth/check-email', async (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ exists: false });
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  try {
    if (!db) {
      return res.status(500).json({ exists: false });
    }

    const existingUser = await dbGet('SELECT 1 FROM users WHERE email = ?', [normalizedEmail]);
    res.json({ exists: !!existingUser });
  } catch (err) {
    console.error('Check email error:', err);
    res.status(500).json({ exists: false });
  }
});

app.get('/api/auth/users', async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ success: false, error: 'Database not initialized.' });
    }

    const rows = await dbAll('SELECT id, name, email, avatar_color AS avatarColor, created_at AS createdAt FROM users');
    return res.json({ success: true, users: rows, totalUsers: rows.length });
  } catch (err) {
    console.error('Users fetch error:', err);
    return res.status(500).json({ success: false, error: 'Failed to load user list.' });
  }
});

app.get('/users', async (req, res) => {
  try {
    if (!db) {
      return res.status(500).json({ error: 'Database not initialized.' });
    }

    const results = await dbAll('SELECT * FROM users');
    return res.json(results);
  } catch (err) {
    console.error('Users route error:', err);
    return res.status(500).json({ error: 'Failed to load users.' });
  }
});

app.get('/health', async (req, res) => {
  if (!db) {
    return res.status(503).json({ status: 'error', message: 'Database not initialized' });
  }

  try {
    await dbGet('SELECT 1');
    res.json({ status: 'ok', database: dbFile });
  } catch (err) {
    res.status(503).json({ status: 'error', message: 'Database query failed', detail: err.message });
  }
});

async function startServer() {
  try {
    await openDatabase();
    console.log('✅ Local SQLite database initialized:', dbFile);
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Server startup failed:', err.message || err);
    process.exit(1);
  }
}

startServer();
