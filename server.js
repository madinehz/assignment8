import express from 'express';
import path from 'node:path';

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/hello', (req, res) => {
  res.type('text/plain').send("Hello from Madineh's server");
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /api/admin\n');
});

app.get('/old-page', (req, res) => {
  res.redirect('/hello');
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});