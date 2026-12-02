#!/usr/bin/env node
// Exports the full character set (A to Z, 0 to 9, symbols, a stock of emoji) plus one of every spacer bead as Bambu 3MF files,
// in four variants (vertical / horizontal cord hole, letters on one side / both sides) for each Bambu printer.
// Spacer beads go on their own plate; every other setting is the page default.
//
//   node tools/export_charset.mjs [output dir] [--printer a1,p1s,x1c,p2s,h2s]
//
// Output dir defaults to ~/Downloads. Without --printer it exports for every printer below. One file per printer and
// variant, e.g. strungcharms_p1s_vertical_double_sided.3mf: Bambu Handy and MakerWorld only print a file on the printer it
// was set up for, so each printer needs its own upload. The A1 mini is left out: its 180 mm plate needs a different layout.
//
// Needs Node 18+ and Google Chrome or Chromium (set CHROME=/path/to/chrome to pick one). No npm packages:
// it serves this folder on a local port, opens index.html in headless Chrome and drives it over the DevTools protocol.
// The page loads its libraries and fonts from public CDNs, so it needs an internet connection.
import { createServer } from 'node:http';
import { readFile, copyFile, mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, extname, resolve, dirname } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Bambu model (the page's #bblPrinter value) -> file name part
const PRINTERS = { a1: 'a1', p1s: 'p1s', x1c: 'x1c', p2s: 'p2s', h2s: 'h2s' };
const args = process.argv.slice(2), pi = args.indexOf('--printer');
const printers = pi < 0 ? Object.keys(PRINTERS) : (args.splice(pi, 2)[1] || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
const bad = printers.filter(x => !PRINTERS[x]);
if (bad.length || !printers.length) { console.error(`Unknown printer ${bad.join(', ')}. Choose from: ${Object.keys(PRINTERS).join(', ')}`); process.exit(1); }
const OUT = resolve(args[0] || join(homedir(), 'Downloads'));
// one cord per line; one of every spacer bead is added as the last cord
const LINES = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', '0123456789', '!@#$?&*=-',
  '😀😁🤣🫠🥰😍🤩😘😋😛😜🤪😝🤗🤭',
  '🤑🤗🤭🫣🤫🤐🤨😏😬🤥🤢🤮🥶🥵🥴',
  '🥳😎😮😲😳🥹😺😻🙈🙉🙊💔💯👌🤌',
  '✌🤞🫰🫵👊👏🙌🫶🤝🙏💪👀👁🫦👄',
  '🐵🐶🐕🦮🐱🦁🦄🐧🦉🦩🦜🐸🐲🐬🦈'];
const VARIANTS = [ // [file name part, cord hole axis, letter on both faces]
  ['vertical_double_sided', 'y', true], ['vertical_single_sided', 'y', false],
  ['horizontal_double_sided', 'x', true], ['horizontal_single_sided', 'x', false],
];

const chrome = process.env.CHROME || ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']
  .flatMap(n => (process.env.PATH || '').split(':').map(d => join(d, n))).find(existsSync);
if (!chrome) { console.error('Google Chrome or Chromium not found. Set CHROME=/path/to/chrome.'); process.exit(1); }

// static server for the page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = resolve(ROOT, '.' + (path === '/' ? '/index.html' : path));
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }).end(await readFile(file)); }
  catch { res.writeHead(404).end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

// headless Chrome with the DevTools protocol on a free port; WebGL through SwiftShader
const profile = await mkdtemp(join(tmpdir(), 'strung-chrome-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=1600,1000', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, fail) => {
  let buf = '';
  proc.stderr.on('data', d => { buf += d; const m = buf.match(/DevTools listening on (ws:\S+)/); if (m) ok(m[1]); });
  proc.on('exit', c => fail(new Error('Chrome exited (' + c + ')')));
  setTimeout(() => fail(new Error('Chrome did not start')), 20000);
});

let ws, nextId = 1, loaded = null, downloaded = null;
const waiting = new Map();
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
  const id = nextId++; waiting.set(id, { ok, fail });
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});
async function cleanup() { try { ws?.close(); } catch {} proc.kill(); server.close(); await rm(profile, { recursive: true, force: true }).catch(() => {}); }

try {
  ws = new WebSocket(wsUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.method === 'Runtime.exceptionThrown' && process.env.DEBUG) console.error('page:', m.params.exceptionDetails.exception?.description);
    if (m.method === 'Runtime.consoleAPICalled' && process.env.DEBUG) console.error('page:', m.params.args.map(a => a.value ?? a.description).join(' '));
    if (m.method === 'Page.loadEventFired') { loaded?.(); loaded = null; }
    if (m.method === 'Browser.downloadProgress' && m.params.state !== 'inProgress') { downloaded?.(m.params); downloaded = null; }
    if (m.id && waiting.has(m.id)) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.fail(new Error(m.error.message)) : w.ok(m.result); }
  };
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const run = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true, timeout: 600000 }, sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  // the setup wizard stays shut, and the page starts from its defaults
  const log = t => process.env.DEBUG && console.error('..', t);
  await send('Page.enable', {}, sessionId); await send('Runtime.enable', {}, sessionId);
  const open = async url => { const done = new Promise(r => loaded = r); await send('Page.navigate', { url }, sessionId); await done; };
  await open(`http://127.0.0.1:${port}/?setup`);
  await run(`localStorage.clear(); localStorage.setItem('strung.wizOff', '1'); 1`);
  await open(`http://127.0.0.1:${port}/#name=A`);
  log('page opened');
  // the page's own download goes to the Chrome profile folder under a random name; it is copied out from there
  const dlDir = join(profile, 'downloads');
  await send('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: dlDir, eventsEnabled: true });
  await run(`new Promise((ok, fail) => { const t0 = Date.now(), t = setInterval(() => {
    if (window.beads?.built) { clearInterval(t); ok(); }
    else if (Date.now() - t0 > 90000) { clearInterval(t); fail(new Error('The page did not finish loading: ' + (document.getElementById('status')?.textContent || document.readyState))); }
  }, 250); })`);

  for (const printer of printers) for (const [variant, axis, both] of VARIANTS) {
    const label = `${PRINTERS[printer]}_${variant}`;
    const got = new Promise(r => downloaded = r);
    const info = await run(`(async () => {
      const $ = id => document.getElementById(id);
      const set = (id, v) => { const e = $(id); if (e.type === 'checkbox') e.checked = v; else e.value = v;
        e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
      const spacers = [...document.querySelectorAll('[data-ins]')].map(b => b.dataset.ins).join('');
      const name = ${JSON.stringify(LINES)}.concat(spacers).join('\\n');
      set('letterMode', 'inlay'); set('splitPlates', true); set('holeAxis', ${JSON.stringify(axis)}); set('backLetter', ${both}); set('bblPrinter', ${JSON.stringify(printer)}); set('name', name);
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      await sleep(300);
      while (!beads.built || beads.built.p.name !== name || beads.built.p.holeAxis !== ${JSON.stringify(axis)} || !!beads.built.p.backLetter !== ${both}
        || beads.built.p.bblPrinter !== ${JSON.stringify(printer)}) await sleep(250);
      $('exp3mf').click();
      $('projName').value = ''; $('projForm').requestSubmit(); // the project name box: none (this script names the files itself)
      return JSON.stringify({ beads: beads.built.items.length, warn: $('warn').textContent.trim() });
    })()`);
    const { beads, warn } = JSON.parse(info);
    const dl = await got;
    if (dl.state !== 'completed') throw new Error(`The ${label} export was ${dl.state}`);
    const file = join(OUT, `strungcharms_${label}.3mf`);
    await copyFile(join(dlDir, dl.guid), file);
    console.log(`${file}: ${beads} beads${warn ? ' (warning: ' + warn + ')' : ''}`);
  }
} catch (e) { console.error(e.message); process.exitCode = 1; }
finally { await cleanup(); }
