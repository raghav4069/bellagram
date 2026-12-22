'use strict';
const express = require('express');
const { timingSafeEqual } = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const { DATABASE_URL, ADMIN_JWT_SECRET, ADMIN_SETUP_SECRET, JWT_SECRET, ADMIN_PORT = 4000 } = process.env;
const SECRET = ADMIN_JWT_SECRET || JWT_SECRET;
if (!DATABASE_URL) throw new Error('DATABASE_URL is required');
if (!SECRET || SECRET.length < 32) throw new Error('Set ADMIN_JWT_SECRET (32+ characters) or JWT_SECRET');

const db = new Pool({ connectionString: DATABASE_URL, ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : undefined });
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '12kb' }));
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization'
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const attempts = new Map();
app.use('/api/admin', (req, res, next) => {
  const key = req.ip;
  const now = Date.now();
  const entry = attempts.get(key) || { count: 0, until: now + 60000 };
  if (now > entry.until) { entry.count = 0; entry.until = now + 60000; }
  entry.count++;
  attempts.set(key, entry);
  if (entry.count > 12) return res.status(429).json({ error: 'Too many attempts. Try again in a minute.' });
  next();
});

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const tokenFor = username => jwt.sign({ sub: username, role: 'admin' }, SECRET, { expiresIn: '12h', issuer: 'bellygram-admin' });
const requireAdmin = (req, res, next) => {
  try {
    const raw = String(req.headers.authorization || '');
    if (!raw.startsWith('Bearer ')) throw new Error('Missing token');
    const payload = jwt.verify(raw.slice(7), SECRET, { issuer: 'bellygram-admin' });
    if (payload.role !== 'admin') throw new Error('Invalid role');
    req.admin = payload.sub;
    next();
  } catch { res.status(401).json({ error: 'Session expired. Please log in again.' }); }
};

async function initialize() {
  await db.query(`CREATE TABLE IF NOT EXISTS bellygram_admin_accounts (
    id SMALLINT PRIMARY KEY CHECK (id = 1),
    username VARCHAR(32) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
}
app.get('/health', asyncRoute(async (_req, res) => {
  await db.query('SELECT 1');
  res.json({ ok: true, service: 'bellygram-admin-api' });
}));
app.get('/api/admin/setup-status', asyncRoute(async (_req, res) => {
  const r = await db.query('SELECT 1 FROM bellygram_admin_accounts WHERE id = 1');
  res.json({ configured: r.rowCount === 1, setupAvailable: Boolean(ADMIN_SETUP_SECRET && ADMIN_SETUP_SECRET.length >= 24) });
}));
app.post('/api/admin/setup', asyncRoute(async (req, res) => {
  if (!ADMIN_SETUP_SECRET || ADMIN_SETUP_SECRET.length < 24) return res.status(503).json({ error: 'First-admin setup is locked until ADMIN_SETUP_SECRET is configured on the server.' });
  const suppliedKey = Buffer.from(String(req.body.setupKey || ''));
  const expectedKey = Buffer.from(ADMIN_SETUP_SECRET);
  if (suppliedKey.length !== expectedKey.length || !timingSafeEqual(suppliedKey, expectedKey)) return res.status(403).json({ error: 'Invalid one-time setup key.' });
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) return res.status(400).json({ error: 'Username must be 3–32 letters, numbers, dots, underscores or hyphens.' });
  if (password.length < 10 || password.length > 128) return res.status(400).json({ error: 'Password must be 10–128 characters.' });
  const hash = await bcrypt.hash(password, 12);
  const r = await db.query(
    'INSERT INTO bellygram_admin_accounts(id, username, password_hash) VALUES (1, $1, $2) ON CONFLICT (id) DO NOTHING RETURNING username',
    [username, hash]
  );
  if (!r.rowCount) return res.status(409).json({ error: 'The first admin account has already been created. Registration is permanently closed.' });
  res.status(201).json({ token: tokenFor(username), username });
}));
app.post('/api/admin/login', asyncRoute(async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const r = await db.query('SELECT username, password_hash FROM bellygram_admin_accounts WHERE id = 1');
  const account = r.rows[0];
  if (!account || account.username !== username || !(await bcrypt.compare(password, account.password_hash))) {
    return res.status(401).json({ error: 'Incorrect username or password.' });
  }
  res.json({ token: tokenFor(account.username), username: account.username });
}));
app.get('/api/admin/stats', requireAdmin, asyncRoute(async (_req, res) => {
  const [users, posts, reels, stories] = await Promise.all([
    db.query('SELECT COUNT(*)::int AS count FROM users'),
    db.query('SELECT COUNT(*)::int AS count FROM posts'),
    db.query('SELECT COUNT(*)::int AS count FROM reels'),
    db.query('SELECT COUNT(*)::int AS count FROM stories')
  ]);
  res.json({
    users: users.rows[0].count,
    posts: posts.rows[0].count,
    reels: reels.rows[0].count,
    stories: stories.rows[0].count
  });
}));
app.use((err, _req, res, _next) => {
  console.error('[admin-api]', err.message);
  res.status(500).json({ error: 'The admin service could not complete that request.' });
});

initialize().then(() => {
  const server = app.listen(Number(ADMIN_PORT), '0.0.0.0', () => console.log('Bellygram Admin API listening on', ADMIN_PORT));
  const stop = () => server.close(() => db.end(() => process.exit(0)));
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}).catch(err => { console.error(err); process.exit(1); });
