const express = require('express');
const path = require('node:path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;

const BLOCKED_PREFIXES = ['/tests', '/node_modules', '/server.js', '/package.json', '/package-lock.json', '/metadata.json'];

app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  if (BLOCKED_PREFIXES.some((prefix) => reqPath === prefix || reqPath.startsWith(prefix + '/'))) {
    return res.status(404).send('Not found');
  }
  next();
});

app.use(express.static(ROOT_DIR, {
  dotfiles: 'ignore',
  extensions: ['html'],
}));

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`PREPSTACK listening on http://${HOST}:${PORT}`);
});
