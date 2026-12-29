const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';
const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const WORKSPACE_FILE = path.join(DATA_DIR, 'workspace.json');
const ACTIVITY_FILE = path.join(DATA_DIR, 'activity.json');
const REMINDERS_FILE = path.join(DATA_DIR, 'reminders.json');
const MAX_BODY = 2 * 1024 * 1024;

fs.mkdirSync(BACKUP_DIR, { recursive: true });

function readWorkspace() {
  try { return JSON.parse(fs.readFileSync(WORKSPACE_FILE, 'utf8')); }
  catch { return { data: {}, updatedAt: null }; }
}
function writeJson(file, value) {
  fs.writeFileSync(file, JSON.stringify(value, null, 2), { encoding: 'utf8', mode: 0o600 });
}
function send(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > MAX_BODY) {
        reject(Object.assign(new Error('Request body is too large.'), { status: 413 }));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')); }
      catch { reject(Object.assign(new Error('Invalid JSON body.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}
function listBackups() {
  return fs.readdirSync(BACKUP_DIR)
    .filter(name => /^workspace-\d{8}T\d{6}Z\.json$/.test(name))
    .sort().reverse();
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' };
function serveStatic(req, res, pathname) {
  const requested = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  const file = path.resolve(ROOT, '.' + requested);
  if (!file.startsWith(ROOT + path.sep) || file === WORKSPACE_FILE || file.startsWith(DATA_DIR + path.sep)) return send(res, 403, { error: 'Forbidden.' });
  fs.readFile(file, (error, content) => {
    if (error) return send(res, error.code === 'ENOENT' ? 404 : 500, { error: 'File not found.' });
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(content);
  });
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://' + (req.headers.host || 'localhost'));
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res, 200, { ok: true, service: 'ClearPath API', version: '1.0.0', storage: 'file-backed-json' });
  }
  if (req.method === 'GET' && url.pathname === '/api/sync') {
    return send(res, 200, readWorkspace());
  }
  if (req.method === 'PUT' && url.pathname === '/api/sync') {
    try {
      const body = await readBody(req);
      if (!body.data || typeof body.data !== 'object' || Array.isArray(body.data)) return send(res, 400, { error: 'Expected a data object.' });
      const data = {};
      for (const [key, value] of Object.entries(body.data)) {
        if (!key.startsWith('clearpath-') || typeof value !== 'string') continue;
        if (value.length > 500000) return send(res, 413, { error: 'A saved item is too large.' });
        data[key] = value;
      }
      const workspace = { data, updatedAt: new Date().toISOString() };
      writeJson(WORKSPACE_FILE, workspace);
      return send(res, 200, { ok: true, updatedAt: workspace.updatedAt, keys: Object.keys(data).length });
    } catch (error) { return send(res, error.status || 500, { error: error.message || 'Could not save workspace.' }); }
  }
  if (req.method === 'POST' && url.pathname === '/api/backups') {
    const workspace = readWorkspace();
    if (!Object.keys(workspace.data || {}).length) return send(res, 409, { error: 'There is no server workspace to back up yet.' });
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const filename = 'workspace-' + stamp + '.json';
    writeJson(path.join(BACKUP_DIR, filename), { ...workspace, backupCreatedAt: new Date().toISOString() });
    const backups = listBackups();
    for (const old of backups.slice(10)) fs.unlinkSync(path.join(BACKUP_DIR, old));
    return send(res, 201, { ok: true, backup: filename, retained: Math.min(backups.length, 10) });
  }
  if (req.method === 'GET' && url.pathname === '/api/backups') {
    return send(res, 200, { backups: listBackups() });
  }
  if (req.method === 'POST' && url.pathname === '/api/backups/restore-latest') {
    const latest = listBackups()[0];
    if (!latest) return send(res, 404, { error: 'No server backup exists yet.' });
    const backup = JSON.parse(fs.readFileSync(path.join(BACKUP_DIR, latest), 'utf8'));
    writeJson(WORKSPACE_FILE, { data: backup.data || {}, updatedAt: new Date().toISOString() });
    return send(res, 200, { ok: true, backup: latest, data: backup.data || {} });
  }

  if (req.method === 'GET' && url.pathname === '/api/activity') {
    let events = [];
    try { events = JSON.parse(fs.readFileSync(ACTIVITY_FILE, 'utf8')); } catch {}
    return send(res, 200, { events: Array.isArray(events) ? events.slice(0, 100) : [] });
  }
  if (req.method === 'POST' && url.pathname === '/api/activity') {
    try {
      const body = await readBody(req);
      const event = String(body.event || '').trim().slice(0, 140);
      if (!event) return send(res, 400, { error: 'An activity description is required.' });
      let events = [];
      try { events = JSON.parse(fs.readFileSync(ACTIVITY_FILE, 'utf8')); } catch {}
      if (!Array.isArray(events)) events = [];
      const entry = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), event, createdAt: new Date().toISOString() };
      events.unshift(entry);
      writeJson(ACTIVITY_FILE, events.slice(0, 100));
      return send(res, 201, { ok: true, event: entry });
    } catch (error) { return send(res, error.status || 500, { error: error.message || 'Could not record activity.' }); }
  }
  if (req.method === 'GET' && url.pathname === '/api/reminders') {
    let reminders = [];
    try { reminders = JSON.parse(fs.readFileSync(REMINDERS_FILE, 'utf8')); } catch {}
    return send(res, 200, { reminders: Array.isArray(reminders) ? reminders : [] });
  }
  if (req.method === 'POST' && url.pathname === '/api/reminders') {
    try {
      const body = await readBody(req);
      const title = String(body.title || '').trim().slice(0, 100);
      const date = String(body.date || '');
      if (!title || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date) || Number.isNaN(Date.parse(date + 'T12:00:00Z'))) {
        return send(res, 400, { error: 'Enter a reminder title and a valid date.' });
      }
      let reminders = [];
      try { reminders = JSON.parse(fs.readFileSync(REMINDERS_FILE, 'utf8')); } catch {}
      if (!Array.isArray(reminders)) reminders = [];
      const reminder = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), title, date, completed: false, createdAt: new Date().toISOString() };
      reminders.push(reminder);
      writeJson(REMINDERS_FILE, reminders);
      return send(res, 201, { ok: true, reminder });
    } catch (error) { return send(res, error.status || 500, { error: error.message || 'Could not save reminder.' }); }
  }
  if (req.method === 'PATCH' && url.pathname.startsWith('/api/reminders/')) {
    try {
      const id = decodeURIComponent(url.pathname.slice('/api/reminders/'.length));
      const body = await readBody(req);
      let reminders = [];
      try { reminders = JSON.parse(fs.readFileSync(REMINDERS_FILE, 'utf8')); } catch {}
      if (!Array.isArray(reminders)) reminders = [];
      const reminder = reminders.find(item => item.id === id);
      if (!reminder) return send(res, 404, { error: 'Reminder not found.' });
      reminder.completed = Boolean(body.completed);
      reminder.updatedAt = new Date().toISOString();
      writeJson(REMINDERS_FILE, reminders);
      return send(res, 200, { ok: true, reminder });
    } catch (error) { return send(res, error.status || 500, { error: error.message || 'Could not update reminder.' }); }
  }
  if (req.method === 'GET' || req.method === 'HEAD') return serveStatic(req, res, url.pathname);
  return send(res, 404, { error: 'Route not found.' });
});
server.listen(PORT, HOST, () => {
  console.log('ClearPath API listening on http://' + HOST + ':' + PORT);
  console.log('Health check: http://' + HOST + ':' + PORT + '/api/health');
});
