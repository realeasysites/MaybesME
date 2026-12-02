'use strict';
// Maybe's (flowers, plants, gifts, Saco ME): front site + owner dashboard.
// Online ordering stays on their Floranext store; every "Order" button deep-links there.
// Built by Real Easy Sites (getrealeasysites.com)

const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const multer = require('multer');
const Database = require('better-sqlite3');
const seed = require('./content/seed');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'maybesadmin';
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'maybesmaine@gmail.com';
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');
// Where the Floranext store lives. Today: maybesmaine.com. After the domain split: e.g. https://shop.maybesmaine.com
const SHOP_URL = (process.env.SHOP_URL || 'https://maybesmaine.com').replace(/\/$/, '');
const FACEBOOK_URL = process.env.FACEBOOK_URL || '';
const INSTAGRAM_URL = process.env.INSTAGRAM_URL || 'https://www.instagram.com/maybesmaine';

if (!process.env.ADMIN_PASSWORD) console.warn('[warn] ADMIN_PASSWORD is not set, using the default. Set it before launch.');

const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const db = new Database(path.join(DATA_DIR, 'maybes.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cat TEXT NOT NULL, name TEXT NOT NULL, descr TEXT DEFAULT '',
    price INTEGER DEFAULT 0, img TEXT DEFAULT '', link TEXT DEFAULT '',
    visible INTEGER DEFAULT 1, sort INTEGER DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL, name TEXT, phone TEXT, email TEXT,
    details TEXT, photos TEXT DEFAULT '[]',
    status TEXT DEFAULT 'new', note TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS stats (day TEXT, kind TEXT, count INTEGER DEFAULT 0, PRIMARY KEY (day, kind));
`);

if (db.prepare('SELECT COUNT(*) n FROM products').get().n === 0) {
  const ins = db.prepare('INSERT INTO products (cat, name, descr, price, img, link, sort) VALUES (?,?,?,?,?,?,?)');
  seed.products.forEach((p, i) => ins.run(p.cat, p.name, p.desc, p.price, '/img/shop/' + p.img, '/shop/' + p.slug + '.html', i));
}
{
  const ins = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?,?)');
  for (const [k, v] of Object.entries(seed.settings)) ins.run(k, v);
}

const getSettings = () => Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map(r => [r.key, r.value]));
const allProducts = () => db.prepare('SELECT * FROM products ORDER BY sort, id').all();

// ---------- helpers ----------
const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const clip = (s, n) => String(s == null ? '' : s).trim().slice(0, n);
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
const bump = kind => db.prepare(`INSERT INTO stats (day, kind, count) VALUES (?,?,1)
  ON CONFLICT(day, kind) DO UPDATE SET count = count + 1`).run(today(), kind);
// Product links are stored as paths ("/shop/rosalita.html") so a domain split is one env var.
const shopLink = l => /^https?:\/\//i.test(l || '') ? l : SHOP_URL + (l && l.startsWith('/') ? l : '/' + (l || 'shop.html'));
const money = n => '$' + Number(n || 0).toLocaleString('en-US');

let mailer = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  const nodemailer = require('nodemailer');
  mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}
function notify(subject, lines, files = []) {
  if (!mailer) return;
  mailer.sendMail({
    from: `"Maybe's Website" <${process.env.SMTP_USER}>`, to: NOTIFY_EMAIL, subject,
    text: lines.filter(Boolean).join('\n') + `\n\nSee it in your dashboard: ${SITE_URL || ''}/admin`,
    attachments: files.map(f => ({ filename: f, path: path.join(UPLOAD_DIR, f) }))
  }).catch(err => console.error('[mail]', err.message));
}

const hits = new Map();
function limited(ip, max = 6, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < windowMs);
  list.push(now); hits.set(ip, list);
  return list.length > max;
}

// ---------- page rendering ----------
const CAT_LABELS = { flowers: 'Flowers', holiday: 'Holiday', plants: 'Plants', gifts: 'Gifts' };

function tagCard(p, i) {
  const tilt = [-1.4, 0.9, -0.6, 1.3, -1, 0.5][i % 6];
  return `<li class="tag-card" data-cat="${esc(p.cat)}" style="--tilt:${tilt}deg">
    <a href="${esc(shopLink(p.link))}" rel="noopener">
      <span class="tag-photo"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" width="360" height="360"></span>
      <span class="tag-label">
        <span class="tag-hole" aria-hidden="true"></span>
        <span class="tag-name">${esc(p.name)}</span>
        <span class="tag-desc">${esc(p.descr)}</span>
        <span class="tag-foot"><span class="tag-price">${p.price ? 'from ' + money(p.price) : 'see sizes'}</span><span class="tag-go">Order &rarr;</span></span>
      </span>
    </a>
  </li>`;
}

function dcCard(d) {
  return `<li class="dc">
    <img src="/img/shop/${esc(d.img)}" alt="${esc(d.name)}, hand-drawn" loading="lazy" width="320" height="320">
    <h3>${esc(d.name)}</h3>
    <p>${esc(d.note)}</p>
    <p class="dc-sizes">${d.prices.map(n => `<span>${money(n)}</span>`).join('')}</p>
    <a class="btn btn-ink" href="${esc(shopLink('/shop/' + d.slug + '.html'))}" rel="noopener">Pick a size &rarr;</a>
  </li>`;
}

const pkgRows = list => list.map(w => `<li><span class="pkg-price">${money(w.price)}</span><span class="pkg-items">${esc(w.items)}</span></li>`).join('');

const GALLERY = Array.from({ length: 28 }, (_, i) => `g${String(i + 1).padStart(2, '0')}.jpg`);
const WED_PHOTOS = ['g05.jpg', 'g03.jpg', 'g07.jpg', 'g10.jpg', 'g08.jpg', 'g01.jpg'];

const TEMPLATE_PATH = path.join(__dirname, 'views', 'index.html');
let template = fs.readFileSync(TEMPLATE_PATH, 'utf8');

function renderHome() {
  if (process.env.NODE_ENV !== 'production') template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const s = getSettings();
  const products = allProducts().filter(p => p.visible);
  const cats = Object.keys(CAT_LABELS).filter(c => products.some(p => p.cat === c));
  const catTabs = ['<button type="button" class="chip on" data-filter="all">Everything</button>']
    .concat(cats.map(c => `<button type="button" class="chip" data-filter="${c}">${CAT_LABELS[c]}</button>`)).join('');

  const banner = s.banner ? `<div class="banner" role="status"><span>${esc(s.banner)}</span></div>` : '';
  const hoursNote = s.hours_note ? `<p class="hours-note">${esc(s.hours_note)}</p>` : '';

  const makersByState = {};
  seed.makers.forEach(m => { const st = (m.town.split(', ')[1] || m.town).trim(); (makersByState[st] = makersByState[st] || []).push(m); });
  const stateOrder = ['ME', 'NH', 'VT', 'MA', 'TX'];
  const makerList = seed.makers.map(m => `<li><span class="mk-name">${esc(m.name)}</span><span class="mk-town">${esc(m.town)}</span></li>`).join('');
  const meCount = (makersByState.ME || []).length;

  const fb = FACEBOOK_URL
    ? `<div class="fb-feed"><iframe title="Maybe's on Facebook" src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(FACEBOOK_URL)}&tabs=timeline&width=500&height=560&small_header=true&adapt_container_width=true&hide_cover=false" width="500" height="560" loading="lazy" style="border:0;overflow:hidden" allow="encrypted-media"></iframe></div>`
    : '';

  return template
    .replace(/{{BANNER}}/g, banner)
    .replace(/{{SAMEDAY_OFF}}/g, s.sameday_off === '1' ? '1' : '0')
    .replace(/{{SAMEDAY_NOTE}}/g, esc(s.sameday_note || ''))
    .replace(/{{HOURS_NOTE}}/g, hoursNote)
    .replace(/{{CAT_TABS}}/g, catTabs)
    .replace(/{{PRODUCTS}}/g, products.map(tagCard).join('\n'))
    .replace(/{{DESIGNERS_CHOICE}}/g, seed.designersChoice.map(dcCard).join('\n'))
    .replace(/{{TOWNS}}/g, seed.towns.map(t => `<li>${esc(t)}</li>`).join(''))
    .replace(/{{TOWN_COUNT}}/g, String(seed.towns.length))
    .replace(/{{DELIVERY_SPOTS}}/g, seed.deliverySpots.map(t => `<li>${esc(t)}</li>`).join(''))
    .replace(/{{WED_BASIC}}/g, pkgRows(seed.weddingBasic))
    .replace(/{{WED_FANCY}}/g, pkgRows(seed.weddingFancy))
    .replace(/{{WED_ADDONS}}/g, seed.weddingAddOns.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join(''))
    .replace(/{{WED_PHOTOS}}/g, WED_PHOTOS.map((g, i) => `<img src="/img/gallery/${g}" alt="Wedding flowers by Maybe's" loading="lazy" class="wp wp${i + 1}">`).join(''))
    .replace(/{{GALLERY}}/g, GALLERY.map(g => `<li><button type="button" class="g-item" data-full="/img/gallery/${g}"><img src="/img/gallery/${g}" alt="Flowers by Maybe's" loading="lazy" width="400" height="400"></button></li>`).join(''))
    .replace(/{{MAKERS}}/g, makerList)
    .replace(/{{MAKER_COUNT}}/g, String(seed.makers.length))
    .replace(/{{MAKER_ME_COUNT}}/g, String(meCount))
    .replace(/{{FB_FEED}}/g, fb)
    .replace(/{{SHOP_URL}}/g, esc(SHOP_URL))
    .replace(/{{INSTAGRAM_URL}}/g, esc(INSTAGRAM_URL))
    .replace(/{{FB_SAMEAS}}/g, FACEBOOK_URL ? `, "${esc(FACEBOOK_URL)}"` : '')
    .replace(/{{FB_LINK}}/g, FACEBOOK_URL ? `<a href="${esc(FACEBOOK_URL)}" target="_blank" rel="noopener">Facebook</a>` : '')
    .replace(/{{SITE_URL}}/g, esc(SITE_URL))
    .replace(/{{YEAR}}/g, String(new Date().getFullYear()));
}

// ---------- app ----------
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d', index: false }));

app.get('/', (req, res) => { bump('view'); res.type('html').send(renderHome()); });

// Friendly short links (and the old Floranext page paths, for when the domain moves here)
const goto = hash => (req, res) => res.redirect(301, '/#' + hash);
app.get(['/weddings', '/wedding'], goto('weddings'));
app.get(['/about', '/about-us'], goto('about'));
app.get(['/makers', '/our-vendors'], goto('makers'));
app.get(['/delivery', '/delivery-locations', '/delivery-locations/'], goto('delivery'));
app.get(['/contact', '/contact/', '/contact-us'], goto('visit'));
app.get(['/faq', '/frequently-asked-questions'], goto('faq'));
app.get(['/pictures', '/galleries/pictures.html'], goto('gallery'));
app.get('/:town-maine-flower-delivery', goto('delivery'));
// Anything shop-shaped goes to the Floranext store
app.get(['/shop', '/shop.html', '/shop/*', '/flower-subscriptions.html', '/checkout/*', '/customer/*'], (req, res) =>
  res.redirect(302, SHOP_URL + (req.path === '/shop' ? '/shop.html' : req.originalUrl)));

app.get('/robots.txt', (req, res) => res.type('text').send(
  `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(SITE_URL || '')}/</loc><changefreq>weekly</changefreq></url></urlset>`));
app.get('/healthz', (req, res) => res.send('ok'));

app.post('/api/tap', (req, res) => {
  const kind = clip(req.body && req.body.kind, 20);
  if (['call', 'directions', 'order', 'instagram', 'facebook', 'email'].includes(kind)) bump('tap_' + kind);
  res.status(204).end();
});

// Forms: wedding inquiry (with inspiration photos), maker/consignment pitch, general message
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 3, fields: 30 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|heic|heif|gif)$/.test(file.mimetype))
});

app.post('/api/request', (req, res, next) => upload.array('photos', 3)(req, res, err => {
  if (err) return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Each photo needs to be under 8 MB.' : 'Up to 3 photos, please.' });
  next();
}), (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot
  if (limited(req.ip)) return res.status(429).json({ error: 'Too many requests. Please call us instead.' });

  const type = ['wedding', 'maker', 'message'].includes(b.type) ? b.type : 'message';
  const name = clip(b.name, 80), phone = clip(b.phone, 30), email = clip(b.email, 120);
  if (!name) return res.status(400).json({ error: 'Please add your name.' });
  if (!phone && !email) return res.status(400).json({ error: 'Please add a phone number or email so we can get back to you.' });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'That email doesn’t look right.' });

  const fields = {
    wedding: ['date', 'venue', 'budget', 'package', 'items', 'colors', 'notes'],
    maker: ['business', 'town', 'makes', 'link', 'notes'],
    message: ['topic', 'notes']
  }[type];
  const details = {};
  for (const k of fields) if (b[k]) details[k] = clip(b[k], 1500);
  if (type === 'wedding' && !details.date) return res.status(400).json({ error: 'Please add your wedding date (a rough one is fine).' });
  if (type === 'maker' && !details.makes) return res.status(400).json({ error: 'Tell us what you make.' });
  if (type === 'message' && !details.notes) return res.status(400).json({ error: 'Add a quick message.' });

  const info = db.prepare('INSERT INTO requests (type, name, phone, email, details) VALUES (?,?,?,?,?)')
    .run(type, name, phone, email, JSON.stringify(details));
  const id = info.lastInsertRowid;
  const saved = [];
  (req.files || []).forEach((f, i) => {
    const ext = (f.mimetype.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
    const fname = `r${id}-${i + 1}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, fname), f.buffer);
    saved.push(fname);
  });
  if (saved.length) db.prepare('UPDATE requests SET photos = ? WHERE id = ?').run(JSON.stringify(saved), id);
  bump('req_' + type);

  const label = { wedding: 'New wedding inquiry', maker: 'New maker / consignment pitch', message: 'New message' }[type];
  notify(`${label} from ${name}`, [
    `${label} from the Maybe's website`, '',
    `Name: ${name}`, phone && `Phone: ${phone}`, email && `Email: ${email}`,
    ...Object.entries(details).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`),
    saved.length ? `\n${saved.length} inspiration photo(s) attached.` : ''
  ], saved);
  res.json({ ok: true });
});

// ---------- admin ----------
const sessions = new Map();
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const getCookie = (req, name) => {
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
};
function authed(req) {
  const t = getCookie(req, 'maybes_admin');
  const exp = t && sessions.get(t);
  if (!exp) return false;
  if (exp < Date.now()) { sessions.delete(t); return false; }
  return true;
}
function requireAuth(req, res, next) {
  if (!authed(req)) return res.status(401).json({ error: 'Signed out' });
  if (req.method !== 'GET') {
    const origin = req.headers.origin;
    if (origin && origin !== `${req.protocol}://${req.headers.host}`) return res.status(403).json({ error: 'Bad origin' });
  }
  next();
}
const safeEq = (a, b) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(String(a)).digest(), crypto.createHash('sha256').update(String(b)).digest());

app.get('/admin', (req, res) => { res.set('Cache-Control', 'no-store'); res.sendFile(path.join(__dirname, 'views', 'admin.html')); });

app.post('/api/admin/login', (req, res) => {
  if (limited('login:' + req.ip, 10)) return res.status(429).json({ error: 'Too many tries. Wait a few minutes.' });
  if (!safeEq((req.body && req.body.password) || '', ADMIN_PASSWORD)) return res.status(401).json({ error: 'Wrong password' });
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, Date.now() + SESSION_MS);
  res.set('Set-Cookie', `maybes_admin=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_MS / 1000}${req.secure ? '; Secure' : ''}`);
  res.json({ ok: true });
});
app.post('/api/admin/logout', (req, res) => {
  const t = getCookie(req, 'maybes_admin');
  if (t) sessions.delete(t);
  res.set('Set-Cookie', 'maybes_admin=; Path=/; Max-Age=0');
  res.json({ ok: true });
});
app.get('/api/admin/me', (req, res) => res.json({ authed: authed(req) }));

app.get('/api/admin/data', requireAuth, (req, res) => {
  res.set('Cache-Control', 'no-store');
  const since = new Date(Date.now() - 29 * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const statRows = db.prepare('SELECT kind, SUM(count) n FROM stats WHERE day >= ? GROUP BY kind').all(since);
  res.json({
    settings: getSettings(),
    shopUrl: SHOP_URL,
    products: allProducts(),
    requests: db.prepare('SELECT * FROM requests ORDER BY id DESC').all()
      .map(r => ({ ...r, details: JSON.parse(r.details || '{}'), photos: JSON.parse(r.photos || '[]') })),
    stats: Object.fromEntries(statRows.map(r => [r.kind, r.n]))
  });
});

// Inspiration photos are private: dashboard only
app.get('/api/admin/photo/:file', requireAuth, (req, res) => {
  const f = path.basename(req.params.file);
  const p = path.join(UPLOAD_DIR, f);
  if (!/^r\d+-\d-[0-9a-f]{8}\.\w+$/.test(f) || !fs.existsSync(p)) return res.status(404).end();
  res.set('Cache-Control', 'private, no-store');
  res.sendFile(p);
});

app.post('/api/admin/settings', requireAuth, (req, res) => {
  const allowed = ['banner', 'sameday_off', 'sameday_note', 'hours_note'];
  const up = db.prepare('INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  for (const k of allowed) if (k in (req.body || {})) up.run(k, clip(req.body[k], 240));
  res.json({ ok: true, settings: getSettings() });
});

// Featured picks ("On the counter")
const cleanCat = c => Object.keys(CAT_LABELS).includes(c) ? c : 'flowers';
const cleanUrl = (u, fallback) => {
  u = clip(u, 400);
  if (!u) return fallback;
  if (u.startsWith('/')) return u;
  try {
    const url = new URL(/^https?:\/\//i.test(u) ? u : 'https://' + u);
    // Links into their own store are stored as paths so SHOP_URL controls the domain
    if (url.hostname.replace(/^www\./, '') === new URL(SHOP_URL).hostname.replace(/^www\./, '')) return url.pathname + url.search;
    return url.href;
  } catch { return fallback; }
};
app.post('/api/admin/products', requireAuth, (req, res) => {
  const b = req.body || {};
  const name = clip(b.name, 70);
  if (!name) return res.status(400).json({ error: 'Needs a name' });
  const max = db.prepare('SELECT COALESCE(MAX(sort), 0) m FROM products').get().m;
  db.prepare('INSERT INTO products (cat, name, descr, price, img, link, visible, sort) VALUES (?,?,?,?,?,?,1,?)')
    .run(cleanCat(b.cat), name, clip(b.descr, 220), Math.max(0, parseInt(b.price, 10) || 0),
      cleanUrl(b.img, '/img/shop/designers-choice.jpg'), cleanUrl(b.link, '/shop.html'), b.top ? -1 : max + 1);
  res.json({ ok: true });
});
app.patch('/api/admin/products/:id', requireAuth, (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Not found' });
  const b = req.body || {};
  db.prepare('UPDATE products SET cat=?, name=?, descr=?, price=?, img=?, link=?, visible=? WHERE id=?').run(
    'cat' in b ? cleanCat(b.cat) : p.cat,
    'name' in b ? (clip(b.name, 70) || p.name) : p.name,
    'descr' in b ? clip(b.descr, 220) : p.descr,
    'price' in b ? Math.max(0, parseInt(b.price, 10) || 0) : p.price,
    'img' in b ? cleanUrl(b.img, p.img) : p.img,
    'link' in b ? cleanUrl(b.link, p.link) : p.link,
    'visible' in b ? (b.visible ? 1 : 0) : p.visible, p.id);
  res.json({ ok: true });
});
app.post('/api/admin/products/order', requireAuth, (req, res) => {
  const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids : [];
  const up = db.prepare('UPDATE products SET sort = ? WHERE id = ?');
  db.transaction(() => ids.forEach((id, i) => up.run(i, Number(id))))();
  res.json({ ok: true });
});
app.delete('/api/admin/products/:id', requireAuth, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

app.patch('/api/admin/requests/:id', requireAuth, (req, res) => {
  const r = db.prepare('SELECT * FROM requests WHERE id = ?').get(req.params.id);
  if (!r) return res.status(404).json({ error: 'Not found' });
  const b = req.body || {};
  const status = ['new', 'contacted', 'booked', 'done'].includes(b.status) ? b.status : r.status;
  db.prepare('UPDATE requests SET status = ?, note = ? WHERE id = ?').run(status, 'note' in b ? clip(b.note, 1000) : r.note, r.id);
  res.json({ ok: true });
});
app.delete('/api/admin/requests/:id', requireAuth, (req, res) => {
  const r = db.prepare('SELECT photos FROM requests WHERE id = ?').get(req.params.id);
  if (r) JSON.parse(r.photos || '[]').forEach(f => { try { fs.unlinkSync(path.join(UPLOAD_DIR, path.basename(f))); } catch {} });
  db.prepare('DELETE FROM requests WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});
app.get('/api/admin/requests.csv', requireAuth, (req, res) => {
  const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  const rows = db.prepare('SELECT * FROM requests ORDER BY id').all();
  res.set('Content-Disposition', 'attachment; filename="maybes-requests.csv"');
  res.type('text/csv').send('type,status,name,phone,email,details,note,received\n' +
    rows.map(r => [r.type, r.status, r.name, r.phone, r.email,
      Object.entries(JSON.parse(r.details || '{}')).map(([k, v]) => `${k}: ${v}`).join(' | '), r.note, r.created_at].map(q).join(',')).join('\n'));
});

app.use((req, res) => res.redirect(302, '/'));

app.listen(PORT, () => console.log(`Maybe's running on http://localhost:${PORT}`));
