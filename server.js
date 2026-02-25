const fs = require('fs');
const path = require('path');
const http = require('http');
const { URL } = require('url');

const notifyHandler = require('./api/notify');

const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT || 3000);

loadEnvLocal(path.join(__dirname, '.env.local'));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || `${HOST}:${PORT}`}`);

  if (url.pathname === '/') {
    return serveIndexHtml(res);
  }

  if (url.pathname === '/api/notify' || url.pathname === '/api' || url.pathname === '/api/') {
    const query = {};
    for (const [key, value] of url.searchParams.entries()) {
      query[key] = value;
    }
    const reqLike = { method: req.method, query };
    const resLike = createResponseAdapter(res);
    return notifyHandler(reqLike, resLike);
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: 'Not Found' }));
});

server.listen(PORT, HOST, () => {
  console.log(`Local server started: http://${HOST}:${PORT}`);
});

function serveIndexHtml(res) {
  const filePath = path.join(__dirname, 'index.html');
  const html = fs.readFileSync(filePath, 'utf8');
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(html);
}

function createResponseAdapter(res) {
  const adapter = {
    setHeader(name, value) {
      res.setHeader(name, value);
      return adapter;
    },
    status(code) {
      res.statusCode = code;
      return adapter;
    },
    json(payload) {
      if (!res.getHeader('Content-Type')) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(payload));
      return adapter;
    },
  };

  return adapter;
}

function loadEnvLocal(filePath) {
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const separatorIndex = trimmed.indexOf('=');
    if (separatorIndex === -1) continue;

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();
    if (!key || key in process.env) continue;
    process.env[key] = value;
  }
}
