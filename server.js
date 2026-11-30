import express from 'express';
import path from 'node:path';

const app = express();
const PORT = process.env.PORT || 3000;

const COURSES = Object.freeze([
  { id: 1, title: 'Introduction to Web Programming', credits: 6 },
  { id: 2, title: 'Database Management', credits: 5 },
  { id: 3, title: 'Software Engineering', credits: 5 },
]);

app.get('/hello', (req, res) => {
  res.type('text/plain').send("Hello from Mohammad Amin's server");
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /api/admin\n');
});

app.get('/old-page', (req, res) => {
  res.redirect('/hello');
});

app.get('/api/courses', (req, res) => {
  res.json(COURSES);
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'ok',
    nodeVersion: process.version,
    uptimeSeconds: Math.floor(process.uptime()),
  });
});

app.get('/api/headers', (req, res) => {
  res.json({
    userAgent: req.get('User-Agent'),
    accept: req.get('Accept'),
  });
});

// NEW
app.post('/api/subscribe', (req, res) => {
  res.status(201).json({ subscribed: true });
});

// NEW
app.get('/api/admin', (req, res) => {
  res.status(403).json({ error: 'Forbidden' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});