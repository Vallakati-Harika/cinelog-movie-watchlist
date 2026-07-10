import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

let pool;

// Auto-initialize MySQL Database and Users table
async function initDb() {
  try {
    // Connect to MySQL engine to ensure DB exists
    const connection = await mysql.createConnection(dbConfig);
    const dbName = process.env.DB_DATABASE || 'cinelog';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.end();
    
    // Connect to the specific DB
    pool = mysql.createPool({
      ...dbConfig,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        avatar_color VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log(`Connected to MySQL at ${dbConfig.host}. Database "${dbName}" is active.`);
  } catch (err) {
    console.error('MySQL Connection/Init Error:', err.message);
    console.log('Ensure MySQL is running and the credentials in your .env are correct.');
  }
}
initDb();

// Authentication Endpoints
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, avatarColor } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  const normalizedEmail = email.toLowerCase().trim();

  try {
    if (!pool) {
      return res.status(500).json({ success: false, error: 'Database server is currently unavailable.' });
    }

    // Check if user already exists
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (rows.length > 0) {
      return res.status(400).json({ success: false, error: 'An account with this email already exists.' });
    }

    // Insert user
    await pool.query(
      'INSERT INTO users (name, email, password, avatar_color) VALUES (?, ?, ?, ?)',
      [name.trim(), normalizedEmail, password, avatarColor || '#8b5cf6']
    );

    res.json({
      success: true,
      user: {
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
    if (!pool) {
      return res.status(500).json({ success: false, error: 'Database server is currently unavailable.' });
    }

    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
    if (rows.length === 0) {
      return res.status(400).json({ success: false, error: 'No account found with this email.' });
    }

    const user = rows[0];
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

// Endpoint to check if email exists
app.get('/api/auth/check-email', async (req, res) => {
  const { email } = req.query;
  if (!email) {
    return res.status(400).json({ exists: false });
  }
  try {
    if (!pool) return res.json({ exists: false });
    const [rows] = await pool.query('SELECT 1 FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    res.json({ exists: rows.length > 0 });
  } catch (err) {
    res.status(500).json({ exists: false });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
