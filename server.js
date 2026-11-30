import express from 'express';
import path from 'node:path';

const app = express();
const PORT = process.env.PORT || 3000;

const COURSES = Object.freeze([
  { id: 1, title: 'Introduction to Web Programming', credits: 6 },
  { id: 2, title: 'Database Management', credits: 5 },
  { id: 3, title: 'Software Engineering', credits: 5 },
]);

// NEW: request counter (our own variable)
let requestsServed = 0;

// NEW: middleware 1 - logger
function logger(req, res, next) {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
}

// NEW: middleware 2 - counter
function counter(req, res, next) {
  requestsServed++;
  next();
}

// NEW: register middleware BEFORE all routes
app.use(logger);
app.use(counter);

app.get('/hello', (req, res) => {
  res.type('text/plain').send("Hello from Madineh's server");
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

app.post('/api/subscribe', (req, res) => {
  res.status(201).json({ subscribed: true });
});

app.get('/api/admin', (req, res) => {
  res.status(403).json({ error: 'Forbidden' });
});

// NEW: stats route
app.get('/api/stats', (req, res) => {
  res.json({ requestsServed });
});

// 404 fallback (must stay after all routes)
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: 'Not found' });
  } else {
    res.status(404).type('text/plain').send('404 - Page not found');
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});