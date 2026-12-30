#!/usr/bin/env node
// Exports sets of beads as Bambu 3MF files, in four variants (vertical / horizontal cord hole, letters on one side / both
// sides) for each Bambu printer. Single-sided plates print face down (the letter face on the bed, so it comes out smooth);
// double-sided ones print face up. Letter beads are always 50 mm across and 14 mm thick; the script stops if a set is not.
//   charset: the full character set (A to Z, 0 to 9, symbols including apostrophes/punctuation, 2026–2028 year beads,
//            and a stock of emoji) plus one of every spacer bead, which go on their own plate; every other setting is the page default
//   greek:   the Greek alphabet, capitals and lowercase (Lato Black, the only heavy font here with Greek), with the settings of the share link in SETS below
//   emoji:   a big set of emoji faces, hearts and more, with the settings of the share link in SETS below
//
//   node tools/export_charset.mjs [output dir] [--printer a1,p1s,x1c,p2s,h2s] [--set charset,emoji,greek] [--curve 2-24]
//
// Output dir defaults to ~/Downloads. Without --printer it exports for every printer below, and without --set every set.
// One file per set, printer and variant, e.g. strungcharms_p1s_vertical_double_sided.3mf (charset) or
// strungcharms_emoji_p1s_vertical_double_sided.3mf: Bambu Handy and MakerWorld only print a file on the printer it was set
// up for, so each printer needs its own upload. The A1 mini is left out: its 180 mm plate needs a different layout.
//
// To add a set, design it in StrungCharms, press Copy link, and put the part after # in SETS as its hash. The variant
// (cord hole direction, sides) and printer are set by this script; everything else comes from the link.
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
// one cord per line; one of every spacer bead is added as the last cord
const LINES = ['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ', '0123456789', "!@#$?&*=-'’.,+/",
  "<2026><'26><20\\n26><2027><'27><20\\n27><2028><'28><20\\n28>",
  '😀😁🤣🫠🥰😍🤩😘😋😛😜🤪😝🤗🤭',
  '🤑🤗🤭🫣🤫🤐🤨😏😬🤥🤢🤮🥶🥵🥴',
  '🥳😎😮😲😳🥹😺😻🙈🙉🙊💔💯👌🤌',
  '✌🤞🫰🫵👊👏🙌🫶🤝🙏💪👀👁🫦👄',
  '🐵🐶🐕🦮🐱🦁🦄🐧🦉🦩🦜🐸🐲🐬🦈'];
// set -> [file name prefix, share link hash (the settings), name to type over the link's (null keeps it), extra settings]
// Every set is 50 mm beads, 14 mm thick (the page defaults). Each hash names them: a link without them opens at 55 mm and
// 16 mm, the defaults when such links were made.
const SETS = {
  charset: ['', 'name=A&diameter=50&thick=14', LINES, { letterMode: 'inlay', splitPlates: true }],
  emoji: ['emoji_', 'name=%F0%9F%98%80%F0%9F%98%83%F0%9F%98%84%F0%9F%98%81%F0%9F%98%86%F0%9F%98%85%F0%9F%A4%A3%F0%9F%98%82%F0%9F%99%82%F0%9F%AB%A0%F0%9F%98%89%F0%9F%98%8A%F0%9F%98%87%F0%9F%A5%B0%F0%9F%98%8D%0A%F0%9F%A4%A9%F0%9F%98%98%F0%9F%98%97%E2%98%BA%F0%9F%98%9A%F0%9F%98%99%F0%9F%A5%B2%F0%9F%98%8B%F0%9F%98%9B%F0%9F%98%9C%F0%9F%A4%AA%F0%9F%98%9D%F0%9F%A4%91%F0%9F%A4%97%F0%9F%A4%AD%0A%F0%9F%AB%A2%F0%9F%AB%A3%F0%9F%A4%AB%F0%9F%A4%94%F0%9F%AB%A1%F0%9F%A4%90%F0%9F%A4%A8%F0%9F%98%90%F0%9F%98%91%F0%9F%98%B6%F0%9F%AB%A5%F0%9F%98%8F%F0%9F%98%92%F0%9F%99%84%F0%9F%98%AC%0A%F0%9F%A4%A5%F0%9F%AB%A8%F0%9F%98%8C%F0%9F%98%94%F0%9F%98%AA%F0%9F%A4%A4%F0%9F%98%B4%F0%9F%98%B7%F0%9F%A4%92%F0%9F%A4%95%F0%9F%A4%A2%F0%9F%A4%AE%F0%9F%A4%A7%F0%9F%A5%B5%F0%9F%A5%B6%0A%F0%9F%A5%B4%F0%9F%98%B5%F0%9F%A4%AF%F0%9F%A4%A0%F0%9F%A5%B3%F0%9F%A5%B8%F0%9F%98%8E%F0%9F%A4%93%F0%9F%A7%90%F0%9F%98%95%F0%9F%AB%A4%F0%9F%98%9F%F0%9F%99%81%E2%98%B9%F0%9F%98%AE%0A%F0%9F%98%AF%F0%9F%98%B2%F0%9F%98%B3%F0%9F%A5%BA%F0%9F%A5%B9%F0%9F%98%A6%F0%9F%98%A7%F0%9F%98%A8%F0%9F%98%B0%F0%9F%98%A5%F0%9F%98%A2%F0%9F%98%AD%F0%9F%98%B1%F0%9F%98%96%F0%9F%98%A3%0A%F0%9F%98%9E%F0%9F%98%93%F0%9F%98%A9%F0%9F%98%AB%F0%9F%A5%B1%F0%9F%98%A4%F0%9F%98%A1%F0%9F%98%A0%F0%9F%A4%AC%F0%9F%98%88%F0%9F%91%BF%F0%9F%92%80%E2%98%A0%F0%9F%92%A9%F0%9F%A4%A1%0A%F0%9F%91%B9%F0%9F%91%BA%F0%9F%91%BB%F0%9F%91%BD%F0%9F%91%BE%F0%9F%A4%96%F0%9F%98%BA%F0%9F%98%B8%F0%9F%98%B9%F0%9F%98%BB%F0%9F%98%BC%F0%9F%98%BD%F0%9F%99%80%F0%9F%98%BF%F0%9F%98%BE%0A%F0%9F%92%98%F0%9F%92%9D%F0%9F%92%96%F0%9F%92%97%F0%9F%92%93%F0%9F%92%9E%F0%9F%92%95%F0%9F%92%94%F0%9F%A4%8D%F0%9F%92%8B%F0%9F%92%AF%F0%9F%92%A5%F0%9F%92%AB%F0%9F%92%A6%F0%9F%92%A8&font=Luckiest+Guy&backLetter=1&plate=p1&diameter=50&thick=14', null, {}],
  greek: ['greek_', 'name=%CE%91%CE%B1%CE%92%CE%B2%CE%93%CE%B3%CE%94%CE%B4%CE%95%CE%B5%CE%96%CE%B6%0A%CE%97%CE%B7%CE%98%CE%B8%CE%99%CE%B9%CE%9A%CE%BA%CE%9B%CE%BB%CE%9C%CE%BC%0A%CE%9D%CE%BD%CE%9E%CE%BE%CE%9F%CE%BF%CE%A0%CF%80%CE%A1%CF%81%CE%A3%CF%83%CF%82%0A%CE%A4%CF%84%CE%A5%CF%85%CE%A6%CF%86%CE%A7%CF%87%CE%A8%CF%88%CE%A9%CF%89&font=Lato+Black&upper=0&plate=p1&diameter=50&thick=14', null, {}],
};
const args = process.argv.slice(2);
const listArg = (flag, all, what) => {
  const i = args.indexOf(flag), list = i < 0 ? Object.keys(all) : (args.splice(i, 2)[1] || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);
  const bad = list.filter(x => !all[x]);
  if (bad.length || !list.length) { console.error(`Unknown ${what} ${bad.join(', ')}. Choose from: ${Object.keys(all).join(', ')}`); process.exit(1); }
  return list;
};
// --curve N: the page's "Letter smoothness" (curve segments per letter curve, default 8); fewer makes smaller files
const ci = args.indexOf('--curve'), curve = ci < 0 ? 0 : +args.splice(ci, 2)[1];
if (ci >= 0 && !(curve >= 2 && curve <= 24)) { console.error('--curve takes a number from 2 to 24'); process.exit(1); }
const printers = listArg('--printer', PRINTERS, 'printer'), sets = listArg('--set', SETS, 'set');
const OUT = resolve(args[0] || join(homedir(), 'Downloads'));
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
  // the page's own download goes to the Chrome profile folder under a random name; it is copied out from there
  const dlDir = join(profile, 'downloads');
  await send('Browser.setDownloadBehavior', { behavior: 'allowAndName', downloadPath: dlDir, eventsEnabled: true });

  for (const setName of sets) {
    const [prefix, hash, lines, extra] = SETS[setName];
    // the query differs per set, so each set is a fresh page load that starts from its link
    await open(`http://127.0.0.1:${port}/?set=${setName}#${hash}`);
    log('page opened: ' + setName);
    await run(`new Promise((ok, fail) => { const t0 = Date.now(), t = setInterval(() => {
      if (window.beads?.built) { clearInterval(t); ok(); }
      else if (Date.now() - t0 > 90000) { clearInterval(t); fail(new Error('The page did not finish loading: ' + (document.getElementById('status')?.textContent || document.readyState))); }
    }, 250); })`);

  for (const printer of printers) for (const [variant, axis, both] of VARIANTS) {
    const label = `${prefix}${PRINTERS[printer]}_${variant}`;
    const got = new Promise(r => downloaded = r);
    const info = await run(`(async () => {
      const $ = id => document.getElementById(id);
      const set = (id, v) => { const e = $(id); if (e.type === 'checkbox') e.checked = v; else e.value = v;
        e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
      const lines = ${JSON.stringify(lines)}, spacers = [...document.querySelectorAll('[data-ins]')].map(b => b.dataset.ins).join('');
      const name = lines ? lines.concat(spacers).join('\\n') : $('name').value;
      for (const [id, v] of Object.entries(${JSON.stringify(curve ? { ...extra, curveSeg: curve } : extra)})) set(id, v);
      set('holeAxis', ${JSON.stringify(axis)}); set('backLetter', ${both}); set('faceDown', ${!both}); set('bblPrinter', ${JSON.stringify(printer)});
      if (lines) set('name', name);
      const sleep = ms => new Promise(r => setTimeout(r, ms));
      await sleep(300);
      while (!beads.built || beads.built.p.name !== name || beads.built.p.holeAxis !== ${JSON.stringify(axis)} || !!beads.built.p.backLetter !== ${both}
        || beads.built.p.bblPrinter !== ${JSON.stringify(printer)} || !!beads.built.p.faceDown !== ${!both}) await sleep(250);
      const p = beads.built.p;
      if (p.diameter !== 50 || p.thick !== 14) throw new Error('Letter beads are ' + p.diameter + ' x ' + p.thick + ' mm, not 50 x 14 mm');
      if (${!both} && p.letterMode === 'raised') throw new Error('Raised letters cannot print face down');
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
  }
} catch (e) { console.error(e.message); process.exitCode = 1; }
finally { await cleanup(); }
