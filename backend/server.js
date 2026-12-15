require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'advanced_crud_lab',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

app.get('/api/health', async (_req, res) => {
  try { await db.query('SELECT 1'); res.json({ message: 'API and MySQL are connected' }); }
  catch (error) { res.status(500).json({ error: 'Database connection failed' }); }
});

// Search is performed by the database, not only in the browser.
app.get('/api/students', async (req, res) => {
  try {
    const search = (req.query.email || '').trim();
    let sql = 'SELECT id, name, email FROM students';
    const params = [];
    if (search) { sql += ' WHERE email LIKE ?'; params.push(`%${search}%`); }
    sql += ' ORDER BY id DESC';
    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (error) { console.error(error); res.status(500).json({ error: 'Could not fetch students' }); }
});

app.post('/api/students', async (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
    const [result] = await db.execute('INSERT INTO students (name, email) VALUES (?, ?)', [name, email]);
    res.status(201).json({ message: 'Student added successfully', id: result.insertId });
  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'This email is already registered' });
    res.status(500).json({ error: 'Could not add student' });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = (req.body.name || '').trim();
    const email = (req.body.email || '').trim();
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid student ID' });
    if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });
    const [result] = await db.execute('UPDATE students SET name = ?, email = ? WHERE id = ?', [name, email, id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student updated successfully' });
  } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'This email is already registered' });
    res.status(500).json({ error: 'Could not update student' });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid student ID' });
    const [result] = await db.execute('DELETE FROM students WHERE id = ?', [id]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student deleted successfully' });
  } catch (error) { console.error(error); res.status(500).json({ error: 'Could not delete student' }); }
});

const port = process.env.PORT || 3001;
db.getConnection().then(connection => {
  console.log('MySQL Connected!'); connection.release();
  app.listen(port, () => console.log(`Backend running at http://localhost:${port}`));
}).catch(error => {
  console.error('MySQL connection failed:', error.message);
  process.exit(1);
});
