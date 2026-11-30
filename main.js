import { CFG, getRoomImage } from './config.js';
import { createAudio } from './audio.js';
import { createAtlas, clean, rude } from './atlas.js';

const $ = id => document.getElementById(id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the address that went wrong ---------- */
let path = '/';
try { path = decodeURIComponent(location.pathname).replace(/\/+$/, '') || '/'; } catch (e) { path = location.pathname; }
const shown = path.length > 44 ? path.slice(0, 41) + '…' : path;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const lev = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const id = hash(path).toString(16) + hash([...path].reverse().join('') + '~').toString(16);

/* ---------- return visitor: each address remembers you, per browser ---------- */
let visits = 1;
try { visits = (+localStorage.getItem('v_' + id) || 0) + 1; localStorage.setItem('v_' + id, visits); } catch (e) { /* storage blocked */ }
const stage = Math.min(visits, 3);
const MOOD = ['', 'Nobody has lived here for years.', 'An upstairs lamp is lit that was not lit before.', 'Someone stands at the upstairs window. They are looking at you.'][stage];

/* ---------- real routes: "it knows the way back" ---------- */
let routes = CFG.routes.slice();
const ranked = () => routes.filter(r => r.p !== '/').map(r => ({ r, d: lev(path.toLowerCase(), r.p) })).sort((a, b) => a.d - b.d).map(x => x.r);
function renderDym() {
  const r = ranked()[0] || { n: 'Home', p: '/' }, el = $('dym'), a = document.createElement('a');
  a.href = r.p; a.textContent = r.n; el.textContent = 'It knows the way back. Did you mean '; el.append(a, '?');
}
const order = [], UNLOCK = ['mirror', 'radio', 'box'];
function renderRoutes() {
  const ul = $('routes'), rk = ranked(); ul.textContent = '';
  for (let i = 0; i < 3; i++) {
    const li = document.createElement('li');
    if (i < order.length) {
      if (rk[i]) { const a = document.createElement('a'); a.href = rk[i].p; a.textContent = rk[i].n; li.append(a); }
      else li.textContent = 'No more doors';
    } else { li.textContent = 'Locked: find a clue'; li.className = 'lock'; }
    ul.append(li);
  }
}
function say(t) { $('msg').textContent = t; $('live').textContent = t; }
function clue(key, msg) {
  const fresh = UNLOCK.includes(key) && !order.includes(key);
  if (fresh) { order.push(key); renderRoutes(); }
  say(msg + (fresh ? ' A route was recovered. See Recovered routes.' : ''));
}

/* ---------- drawing helpers ---------- */
const rect = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const lg = (c, y0, y1, stops) => { const g = c.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const glow = (c, x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

const view = $('view'), vx = view.getContext('2d'), frost = $('frost'), fx = frost.getContext('2d'), stageEl = $('stage'), spotsEl = $('spots');
let W = 0, H = 0, dpr = 1, R = 120, scene = 'window';
let lx = 0, ly = 0, tx = 0, ty = 0, px = 0, py = 0, pointer = false, dirty = true;
let frostDone = false, lampOn = stage >= 2, lanternOn = true, tuned = false;

const img = {};
Object.entries(CFG.images).forEach(([k, src]) => { if (src) { const i = new Image(); i.onload = () => { dirty = true; }; i.src = src; img[k] = i; } });
const ready = i => i && i.complete && i.naturalWidth;
function cover(c, i) { const r = Math.max(W / i.width, H / i.height) * 1.05, w = i.width * r, h = i.height * r; c.drawImage(i, (W - w) / 2, (H - h) / 2, w, h); }

/* ---------- the four rooms ---------- */
function geo() {
  const cx = W / 2, hw = (W < H ? .30 : .16) * W, l = cx - hw, r = cx + hw, top = .50 * H, bot = .74 * H, w = r - l, h = bot - top;
  return { cx, l, r, top, bot, apex: .30 * H, door: [cx - w * .07, bot - h * .5, w * .14, h * .5],
    win: [[l + w * .16, top + h * .12, w * .16, h * .28], [r - w * .32, top + h * .12, w * .16, h * .28]] };
}
function drawWindow(c, t) {
  const g = geo(), m = Math.min(W, H);
  rect(c, lg(c, 0, H, [[0, '#04070a'], [.7, '#111b22'], [1, '#080d10']]), -20, -20, W + 40, H + 40);
  glow(c, W * .8, H * .15, m * .55, 'rgba(190,210,225,.30)');
  c.fillStyle = '#05080b';
  c.beginPath(); c.moveTo(-20, H * .84); c.quadraticCurveTo(W * .5, H * .79, W + 20, H * .85); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.fill();
  c.fillRect(g.l, g.top, g.r - g.l, g.bot - g.top);
  c.beginPath(); c.moveTo(g.l - W * .02, g.top); c.lineTo(g.cx, g.apex); c.lineTo(g.r + W * .02, g.top); c.fill();
  c.fillRect(g.r - (g.r - g.l) * .25, g.apex + (g.top - g.apex) * .1, (g.r - g.l) * .07, (g.top - g.apex) * .5);
  g.win.forEach((w, i) => { c.fillStyle = i === 0 && stage >= 2 ? 'rgba(255,176,90,.95)' : '#0d1317'; c.fillRect(...w); });
  const w0 = g.win[0];
  if (stage >= 2) glow(c, w0[0] + w0[2] / 2, w0[1] + w0[3] / 2, m * .14, 'rgba(255,160,70,.35)');
  if (stage >= 3) {
    if (ready(img.ghost)) { c.globalCompositeOperation = 'screen'; c.drawImage(img.ghost, w0[0], w0[1], w0[2], w0[3]); c.globalCompositeOperation = 'source-over'; }
    else { c.fillStyle = 'rgba(225,235,240,.85)'; c.beginPath(); c.ellipse(w0[0] + w0[2] / 2, w0[1] + w0[3] * .38, w0[2] * .14, w0[3] * .2, 0, 0, 7); c.fill(); c.fillRect(w0[0] + w0[2] * .3, w0[1] + w0[3] * .52, w0[2] * .4, w0[3] * .5); }
  }
  rect(c, '#030506', ...g.door);
  glow(c, g.cx, g.bot, m * .5, 'rgba(120,140,150,.10)');
  c.strokeStyle = 'rgba(170,190,205,.28)'; c.lineWidth = 1; c.beginPath();
  for (let i = 0; i < 110; i++) { const x = (i * 97.3 + t * 40) % W, y = (i * 53.7 + t * 420 * (.6 + (i % 5) / 10)) % H; c.moveTo(x, y); c.lineTo(x - 3, y + 14); }
  c.stroke();
}
function drawHall(c) {
  const m = Math.min(W, H);
  rect(c, lg(c, 0, H, [[0, '#110c0a'], [1, '#1d1511']]), -20, -20, W + 40, H + 40);
  rect(c, '#150f0c', -20, H * .55, W + 40, H * .24);
  rect(c, '#0b0807', -20, H * .78, W + 40, H * .22 + 20);
  c.strokeStyle = 'rgba(255,235,210,.05)'; c.lineWidth = 1; c.beginPath();
  for (let i = -6; i <= 6; i++) { c.moveTo(W / 2 + i * W * .02, H * .78); c.lineTo(W / 2 + i * W * .14, H); } c.stroke();
  rect(c, '#241a14', W * .075, H * .325, W * .145, H * .46); rect(c, '#070504', W * .08, H * .34, W * .135, H * .44);
  c.fillStyle = '#9c8450'; c.beginPath(); c.arc(W * .195, H * .57, Math.max(3, m * .008), 0, 7); c.fill();
  rect(c, '#2a2118', W * .395, H * .17, W * .15, H * .54);
  rect(c, lg(c, H * .18, H * .7, [[0, '#2a3840'], [1, '#0e1519']]), W * .40, H * .18, W * .14, H * .52);
  c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.moveTo(W * .41, H * .18); c.lineTo(W * .45, H * .18); c.lineTo(W * .41, H * .5); c.fill();
  if (stage >= 3) { c.fillStyle = 'rgba(215,228,235,.7)'; c.beginPath(); c.ellipse(W * .47, H * .34, W * .014, H * .045, 0, 0, 7); c.fill(); c.fillRect(W * .452, H * .38, W * .036, H * .3); }
  rect(c, '#1a120d', W * .62, H * .36, W * .11, H * .42); rect(c, 'rgba(150,175,190,.18)', W * .645, H * .40, W * .06, H * .12);
  for (let i = 0; i < 8; i++) rect(c, i % 2 ? '#1b1410' : '#221913', W * .78 + i * W * .02, H * .78 - (i + 1) * H * .08, W * .16 - i * W * .02, H * .08);
}
function drawAttic(c, t) {
  const m = Math.min(W, H);
  rect(c, lg(c, 0, H, [[0, '#0a0706'], [1, '#17100c']]), -20, -20, W + 40, H + 40);
  c.strokeStyle = '#1d140e'; c.lineWidth = Math.max(6, W * .012); c.beginPath();
  c.moveTo(W * .5, -10); c.lineTo(-10, H * .62); c.moveTo(W * .5, -10); c.lineTo(W + 10, H * .62); c.moveTo(W * .15, H * .3); c.lineTo(W * .85, H * .3); c.stroke();
  glow(c, W * .2, H * .28, m * .25, 'rgba(170,195,215,.25)');
  c.strokeStyle = '#2a2018'; c.lineWidth = 5; c.beginPath(); c.arc(W * .2, H * .28, m * .075, 0, 7); c.stroke();
  rect(c, '#0b0807', -20, H * .8, W + 40, H * .2 + 20);
  rect(c, '#241a12', W * .28, H * .66, W * .44, H * .035); rect(c, '#1a120c', W * .30, H * .695, W * .015, H * .1); rect(c, '#1a120c', W * .69, H * .695, W * .015, H * .1);
  rect(c, '#2e2118', W * .42, H * .52, W * .16, H * .14); rect(c, '#120c08', W * .44, H * .545, W * .06, H * .09);
  glow(c, W * .545, H * .585, m * .07, `rgba(255,170,80,${tuned ? .9 : .35 + .15 * Math.sin(t * 2)})`);
  rect(c, '#1c1510', W * .30, H * .58, W * .1, H * .08);
  c.fillStyle = '#0a0705'; [W * .33, W * .37].forEach(x => { c.beginPath(); c.arc(x, H * .615, m * .022, 0, 7); c.fill(); });
  rect(c, '#1c1510', W * .68, H * .64, W * .04, H * .02);
  c.strokeStyle = '#2a2018'; c.lineWidth = 3; c.beginPath(); c.moveTo(W * .70, H * .64); c.lineTo(W * .68, H * .52); c.lineTo(W * .72, H * .49); c.stroke();
  if (lampOn) glow(c, W * .72, H * .52, m * .45, 'rgba(255,190,110,.35)');
  rect(c, '#070504', W * .06, H * .55, W * .14, H * .3);
  for (let i = 0; i < 5; i++) rect(c, '#150e0a', W * .06, H * .58 + i * H * .055, W * .14, 3);
}
function drawVault(c, t) {
  const m = Math.min(W, H);
  rect(c, lg(c, 0, H, [[0, '#04090b'], [1, '#0b1a1d']]), -20, -20, W + 40, H + 40);
  for (let row = 0; row < 3; row++) {
    const y = H * (.28 + row * .14);
    rect(c, '#10181a', -20, y, W + 40, H * .012);
    for (let i = 0; i < 13; i++) rect(c, '#1a2628', (i * .083 + row * .012) * W, y - H * .085, W * .06, H * .085);
  }
  rect(c, lg(c, H * .72, H, [[0, '#0d2a2e'], [1, '#050e10']]), -20, H * .72, W + 40, H * .28 + 20);
  c.strokeStyle = 'rgba(160,210,215,.12)'; c.lineWidth = 1; c.beginPath();
  for (let k = 0; k < 6; k++) { const y = H * .74 + k * H * .04 + Math.sin(t * .8 + k) * 3; c.moveTo(-10, y); c.lineTo(W + 10, y + Math.sin(t + k) * 2); } c.stroke();
  rect(c, '#2a3a3c', W * .40, H * .42, W * .12, H * .12);
  c.fillStyle = '#ff5a4a'; c.font = `700 ${Math.max(14, m * .05)}px ui-monospace,Menlo,monospace`; c.textAlign = 'center'; c.fillText('404', W * .46, H * .50);
  c.strokeStyle = '#1a2224'; c.lineWidth = 2; c.beginPath(); c.moveTo(W * .735, 0); c.lineTo(W * .735, H * .3); c.stroke();
  rect(c, '#2a2418', W * .72, H * .3, W * .03, H * .05);
  if (lanternOn) { glow(c, W * .735, H * .36, m * .4, 'rgba(255,190,110,.32)'); glow(c, W * .735, H * .8, m * .12, 'rgba(255,190,110,.2)'); }
  rect(c, '#060a0b', W * .06, H * .20, W * .14, H * .40);
  for (let i = 0; i < 6; i++) rect(c, '#0f1819', W * .06, H * .23 + i * H * .06, W * .14, 3);
}
function mist(c, t) {
  const m = Math.min(W, H);
  for (let i = 0; i < 14; i++) glow(c, ((i * 131) % 100) / 100 * W + Math.sin(t * .2 + i) * 30, ((i * 71) % 100) / 100 * H, m * (.16 + (i % 4) * .04), 'rgba(190,205,210,.05)');
}
const DRAW = { window: drawWindow, hall: drawHall, attic: drawAttic, vault: drawVault };

/* ---------- rooms, doors and clues (all real buttons for keyboard + screen readers) ---------- */
const S = {
  window: { name: 'Outside the glass', desc: 'Rain on cold glass. A dark Victorian manor stands behind it. The front door is at its centre.',
    spots: [{ label: 'Front door: go inside', go: 'hall', r: () => { const d = geo().door; return [d[0] / W, d[1] / H, d[2] / W, d[3] / H]; } }] },
  hall: { name: 'Mirror hall, first floor', desc: 'A long hall of dust sheets. A tall mirror, a staircase up, a cellar door down, and the front door.',
    spots: [
      { label: 'Tall mirror: look closer', act: 'mirror', r: () => [.395, .17, .15, .54] },
      { label: 'Staircase up to the attic broadcast room', go: 'attic', r: () => [.78, .12, .16, .66] },
      { label: 'Cellar door down to the flooded archive', go: 'vault', r: () => [.075, .325, .145, .46] },
      { label: 'Front door: go back outside', go: 'window', r: () => [.62, .36, .11, .42] }] },
  attic: { name: 'Attic broadcast room, third floor', desc: 'Sloped beams, a round window, and a radio with a dial that glows at 40.4.',
    spots: [
      { label: 'Radio: tune it', act: 'radio', r: () => [.42, .52, .16, .14] },
      { label: 'Desk lamp: switch it', act: 'lamp', r: () => [.66, .46, .08, .2] },
      { label: 'Stairs down to the mirror hall', go: 'hall', r: () => [.06, .55, .14, .3] }] },
  vault: { name: 'Flooded archive vault, basement', desc: 'Ankle-deep black water, shelves of filing boxes, and a swinging lantern.',
    spots: [
      { label: 'Filing box marked 404: open it', act: 'box', r: () => [.40, .42, .12, .12] },
      { label: 'Lantern: look at the flame', act: 'lantern', r: () => [.70, .28, .07, .14] },
      { label: 'Stairs up to the mirror hall', go: 'hall', r: () => [.06, .2, .14, .4] }] }
};
const MIRROR = ['Dust, and one tall crack of silver. Your reflection is a second late.', 'Your reflection arrived before you did. It is smiling. You are not.', 'Someone stands behind you in the glass. You turn. Nobody. In the glass, they have not moved.'];
function describe() { $('cap').textContent = S[scene].name + '. ' + S[scene].desc + (scene === 'window' ? ' ' + MOOD : ''); }
function buildSpots() {
  spotsEl.textContent = '';
  S[scene].spots.forEach(sp => {
    const [x, y, w, h] = sp.r(), b = document.createElement('button');
    b.type = 'button'; b.className = 'spot'; b.setAttribute('aria-label', sp.label);
    Object.assign(b.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%' });
    b.addEventListener('click', () => act(sp));
    b.addEventListener('focus', () => { pointer = true; tx = (x + w / 2) * W; ty = (y + h / 2) * H; dirty = true; });
    spotsEl.append(b);
  });
}
function go(name) {
  scene = name; describe(); buildSpots();
  frost.classList.toggle('off', name !== 'window' || frostDone);
  $('clear').hidden = !(name === 'window' && !frostDone);
  $('msg').textContent = ''; $('live').textContent = $('cap').textContent;
  audio.scene(name, stage); dirty = true; stageEl.focus({ preventScroll: true });
}
function act(sp) {
  if (sp.go) return go(sp.go);
  if (sp.act === 'mirror') clue('mirror', MIRROR[stage - 1]);
  else if (sp.act === 'radio') { $('tuneD').showModal(); tuneUpdate(); }
  else if (sp.act === 'lamp') { lampOn = !lampOn; dirty = true; say(lampOn ? 'The lamp is on. The bulb is warm: someone was just here.' : 'The lamp is off. The room gets darker, but not emptier.'); }
  else if (sp.act === 'box') clue('box', 'The card in the box reads: “Addresses that lead nowhere are filed here. The way out is always one door over.”');
  else if (sp.act === 'lantern') { lanternOn = !lanternOn; dirty = true; say(lanternOn ? 'The lantern flame leans toward the stairs, as if the air is moving. Nothing is.' : 'You cover the flame. The water keeps shining anyway.'); }
}

/* ---------- the frost on the glass ---------- */
const GW = 24, GH = 14; let cells = [], cleared = 0, lastWipe = null;
function wipeAt(x, y, r, count) {
  fx.globalCompositeOperation = 'destination-out';
  const g = fx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  fx.fillStyle = g; fx.beginPath(); fx.arc(x, y, r, 0, 7); fx.fill();
  if (!count) return;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i; if (!cells[k] && Math.hypot((i + .5) * W / GW - x, (j + .5) * H / GH - y) < r * .8) { cells[k] = 1; cleared++; } }
  if (cleared / (GW * GH) > .42) finishFrost();
}
function paintFrost() {
  fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.globalCompositeOperation = 'source-over'; fx.clearRect(0, 0, W, H);
  fx.fillStyle = 'rgba(168,190,202,.55)'; fx.fillRect(0, 0, W, H);
  for (let i = 0; i < 320; i++) { fx.fillStyle = `rgba(230,240,245,${Math.random() * .1})`; fx.beginPath(); fx.arc(Math.random() * W, Math.random() * H, 1 + Math.random() * R * .06, 0, 7); fx.fill(); }
  fx.strokeStyle = 'rgba(20,30,36,.16)'; fx.lineWidth = 2; fx.beginPath();   // rain runs down the glass
  for (let i = 0; i < 26; i++) { const x = Math.random() * W, y = Math.random() * H * .8; fx.moveTo(x, y); fx.lineTo(x + Math.random() * 6 - 3, y + H * (.08 + Math.random() * .18)); }
  fx.stroke();
  const d = geo().door; wipeAt(d[0] + d[2] / 2, d[1] + d[3] * .3, R * .3, false);   // the pre-cleared keyhole smudge
  cells = new Array(GW * GH).fill(0); cleared = 0;
}
function wipe(x, y) {
  if (scene !== 'window' || frostDone) return;
  if (lastWipe) { const dx = x - lastWipe[0], dy = y - lastWipe[1], d = Math.hypot(dx, dy), s = Math.max(8, R * .2); for (let t = s; t < d; t += s) wipeAt(lastWipe[0] + dx * t / d, lastWipe[1] + dy * t / d, R * .45, true); }
  wipeAt(x, y, R * .45, true); lastWipe = [x, y];
}
function finishFrost() {
  if (frostDone) return; frostDone = true; frost.classList.add('off'); $('clear').hidden = true;
  say('The glass is clear. Behind it, a manor, and its front door.');
}

/* ---------- canvas sizing and the render loop ---------- */
function size() {
  dpr = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight; R = Math.min(W, H) * .28;
  [view, frost].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
  if (!lx) { lx = tx = W * .5; ly = ty = H * .56; }
  if (!frostDone) paintFrost();
  buildSpots(); dirty = true;
}
function glints(c, t) {
  S[scene].spots.forEach(sp => {
    const [x, y, w, h] = sp.r(), cx = (x + w / 2) * W, cy = (y + h / 2) * H, a = Math.max(0, 1 - Math.hypot(lx - cx, ly - cy) / (R * 1.3));
    if (a > 0) glow(c, cx, cy, Math.max(14, R * .14), `rgba(255,235,200,${(.35 * a * (.7 + .3 * Math.sin(t * 3))).toFixed(3)})`);
  });
}
function frame(now) {
  const t = reduce ? 0 : now / 1000;
  if (!reduce || dirty) {
    if (!pointer) { tx = W * (.5 + (reduce ? 0 : .2 * Math.sin(t * .4))); ty = H * (.56 + (reduce ? 0 : .08 * Math.cos(t * .3))); }
    lx += (tx - lx) * (reduce ? 1 : .16); ly += (ty - ly) * (reduce ? 1 : .16);
    vx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vx.save(); vx.translate(-px * 10, -py * 6);
    if (ready(img[scene])) cover(vx, img[scene]); else DRAW[scene](vx, t);
    vx.restore();
    vx.save(); vx.translate(-px * 26, -py * 16); mist(vx, t); vx.restore();
    glints(vx, t);
    const g = vx.createRadialGradient(lx, ly, R * .12, lx, ly, R * 1.7);
    g.addColorStop(0, 'rgba(3,4,5,0)'); g.addColorStop(.45, 'rgba(3,4,5,.45)'); g.addColorStop(1, 'rgba(3,4,5,.95)');
    vx.fillStyle = g; vx.fillRect(0, 0, W, H);
    vx.globalCompositeOperation = 'lighter'; glow(vx, lx, ly, R * .9, 'rgba(255,214,160,.07)'); vx.globalCompositeOperation = 'source-over';
    dirty = false;
  }
  requestAnimationFrame(frame);
}

/* ---------- input: pointer, touch, arrow keys ---------- */
stageEl.addEventListener('pointermove', e => { pointer = true; tx = e.clientX; ty = e.clientY; px = (e.clientX / W - .5) * 2; py = (e.clientY / H - .5) * 2; dirty = true; wipe(e.clientX, e.clientY); });
stageEl.addEventListener('pointerdown', e => { lastWipe = null; pointer = true; tx = e.clientX; ty = e.clientY; wipe(e.clientX, e.clientY); dirty = true; });
stageEl.addEventListener('pointerleave', e => { lastWipe = null; if (e.pointerType === 'mouse') pointer = false; });
stageEl.addEventListener('keydown', e => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
  e.preventDefault(); pointer = true; tx = Math.max(0, Math.min(W, tx + d[0] * R * .4)); ty = Math.max(0, Math.min(H, ty + d[1] * R * .4)); dirty = true; wipe(tx, ty);
});
$('clear').onclick = finishFrost;
$('back').onclick = () => { history.length > 1 ? history.back() : (location.href = '/'); };

/* ---------- sound (opt-in) ---------- */
const audio = createAudio();
function toggleSound() { const on = audio.toggle(); $('snd').textContent = 'Sound: ' + (on ? 'on' : 'off'); $('snd').setAttribute('aria-pressed', on); }
$('snd').onclick = toggleSound;

/* ---------- the radio ---------- */
const tuneIn = $('tune'), TARGET = 404; tuneIn.value = hash(path) % 2 ? 384 : 424;
function tuneUpdate() {
  const v = +tuneIn.value, d = Math.abs(v - TARGET), s = Math.max(0, 1 - d / 20), f = (v / 10).toFixed(1);
  $('tfreq').textContent = f + ' MHz'; $('tmeter').style.width = s * 100 + '%'; audio.tune(s);
  tuneIn.setAttribute('aria-valuetext', f + ' megahertz, ' + (d <= 1 ? 'locked' : d < 6 ? 'a voice' : 'static'));
  if (d <= 1 && !tuned) {
    tuned = true; dirty = true;
    const m = '“This is the night operator. The station never went off air. The addresses did.”';
    $('tsay').textContent = m; clue('radio', 'The radio locks onto 40.4. ' + m);
  }
}
tuneIn.oninput = tuneUpdate;
$('tauto').onclick = () => { tuneIn.value = TARGET; tuneUpdate(); };

/* ---------- the Atlas of Nowhere ---------- */
const atlas = createAtlas(CFG, id, shown); let named = null;
async function loadAtlas() {
  $('astate').textContent = atlas.live ? '' : 'Notes are saved on this device only until the shared atlas is connected.';
  try {
    const r = await atlas.load(); named = r.name; $('nin').hidden = $('nlab').hidden = !!named;
    $('aname').textContent = named ? `This place is called “${named}”. You are not the first to be lost here.` : 'You are the first person ever lost here. Name this place.';
    const u = $('notes'); u.textContent = ''; r.notes.forEach(t => { const li = document.createElement('li'); li.textContent = `“${t}”`; u.append(li); });
  } catch (e) { $('astate').textContent = 'The atlas is out of range right now. You can still go home.'; }
}
$('atl').onclick = () => { $('atlasD').showModal(); loadAtlas(); };
$('aform').addEventListener('submit', async e => {
  e.preventDefault();
  const nm = named ? null : clean($('nin').value).slice(0, 28), tx = clean($('tin').value).slice(0, 120), st = $('astate');
  if (!tx || (!named && !nm)) { st.textContent = named ? 'Write a note first.' : 'Give this place a name and a note.'; return; }
  if ((nm && rude(nm)) || rude(tx)) { st.textContent = 'Keep it kind. Try different words.'; return; }
  let last = 0; try { last = +localStorage.getItem('a_t') || 0; } catch (x) { /* storage blocked */ }
  if (Date.now() - last < 30000) { st.textContent = 'Slow down. One note every 30 seconds.'; return; }
  $('asend').disabled = true;
  try {
    await atlas.save(nm, tx); try { localStorage.setItem('a_t', Date.now()); } catch (x) { /* storage blocked */ }
    $('tin').value = ''; $('nin').value = ''; await loadAtlas(); st.textContent = 'Left here. The next person who gets lost will find it.';
  } catch (x) { st.textContent = 'The atlas is out of range right now. Nothing was saved.'; }
  $('asend').disabled = false;
});

/* ---------- a secret: triple-click the stamp, or type 404 ---------- */
function secret() { if (!document.querySelector('dialog[open]')) $('secretD').showModal(); }
let clicks = []; $('stamp').addEventListener('click', () => { const n = Date.now(); clicks = clicks.filter(t => n - t < 900); clicks.push(n); if (clicks.length >= 3) { clicks = []; secret(); } });
let buf = '';
addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input')) return;
  if (e.key === 'm' || e.key === 'M') return toggleSound();
  if (/^\d$/.test(e.key)) { buf = (buf + e.key).slice(-3); if (buf === '404') { buf = ''; secret(); } } else if (e.key.length === 1) buf = '';
});
document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });

/* ---------- start ---------- */
$('why').textContent = `The page ${shown} doesn’t exist: the server answered “404, not found”. The house behind that address does.`;
renderDym(); renderRoutes(); describe(); size();
$('live').textContent = `404. The page ${shown} does not exist. ${S.window.name}. ${S.window.desc} ${MOOD}`;
const known = Object.fromEntries(CFG.routes.map(r => [r.p, r.n])), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
if (CFG.sitemap) fetch('/sitemap.xml').then(r => (r.ok ? r.text() : Promise.reject())).then(t => {
  const l = [...new DOMParser().parseFromString(t, 'text/xml').getElementsByTagName('loc')].map(e => {
    try { const p = new URL(e.textContent.trim()).pathname; return { n: known[p] || (p === '/' ? 'Home' : cap(p.replace(/^\/|\/$/g, '').replace(/[-/]/g, ' '))), p }; } catch (x) { return null; }
  }).filter(Boolean);
  if (l.length) { routes = l; renderDym(); renderRoutes(); }
}).catch(() => {});
addEventListener('resize', size);
requestAnimationFrame(frame);

// Set dynamic room background on load
if (typeof getRoomImage === 'function') {
  document.body.style.setProperty('--room-bg', 'url("' + getRoomImage(window.location.pathname) + '")');
}
