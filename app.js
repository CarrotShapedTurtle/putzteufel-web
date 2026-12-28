'use strict';

// ---- Settings (milliseconds) ----
const MIN_MS = 3000;    // shortest "deletion"
const MAX_MS = 6000;    // longest "deletion"
const HOLD_MS = 190;    // key stays down before the panel opens
const CLOSE_MS = 3200;  // the confirmation closes by itself

const $ = (id) => document.getElementById(id);
const items = GROUPS.flatMap((g) => g.items);
const rows = new Map();
const gone = new Set();
let current = null, finished = false, closeTimer = 0;

// ---- Sound: made on the fly, no files needed ----
let soundOn = true, audio = null;

function ac() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!soundOn || !AC || document.hidden) return null;
  if (!audio) {
    // iPhone: play even if the ring switch is on silent
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    audio = new AC();
  }
  if (audio.state !== 'running') audio.resume();
  return audio;
}
function noise(at, len, type, from, to, vol) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + at;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * len), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = type;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
}
function tone(at, len, from, to, vol, type) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + len);
}
function clickSound() {
  noise(0, 0.025, 'bandpass', 2600, 1500, 0.9);
  tone(0, 0.05, 190, 90, 0.5);
  noise(0.075, 0.018, 'bandpass', 3600, 2600, 0.45);
}
function tickSound() { tone(0, 0.03, 900 + Math.random() * 500, 500, 0.05, 'triangle'); }
function deleteSound() {
  noise(0, 0.38, 'lowpass', 6500, 220, 0.55);
  tone(0.3, 0.2, 150, 48, 0.8);
  tone(0.46, 0.5, 660, 659, 0.16);
  tone(0.57, 0.8, 990, 989, 0.16);
}
function buzz(pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }

// ---- Full screen: browsers allow it only as the result of a tap ----
let wantFullscreen = matchMedia('(pointer: coarse)').matches;
function goFullscreen() {
  if (!wantFullscreen || document.fullscreenElement) return;
  wantFullscreen = false; // ask once, so someone who leaves full screen is not dragged back
  const el = document.documentElement;
  const request = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!request) return;
  try {
    const p = request.call(el, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(() => {});
  } catch (e) {}
}
document.addEventListener('click', goFullscreen, true);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) wantFullscreen = matchMedia('(pointer: coarse)').matches;
});
document.addEventListener('touchstart', () => {}, { passive: true }); // lets iPhones show pressed keys

// ---- Menu ----
const BIN = '<span class="bin" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></span>';
const CHECK = '<svg viewBox="0 0 24 24" role="img" aria-label="Gelöscht"><path d="M4 12.5l5 5L20 6.5"/></svg>';

function make(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
for (const group of GROUPS) {
  $('list').append(make('h2', '', group.title));
  for (const item of group.items) {
    const row = make('div', 'row');
    const key = make('button', 'key');
    key.type = 'button';
    const words = make('span');
    words.append(make('b', '', item.name), make('small', '', item.info));
    key.append(words);
    key.insertAdjacentHTML('beforeend', BIN);
    key.addEventListener('click', () => press(item));
    const rest = make('div', 'gone');
    const isLast = item.id === 'knopf';
    rest.append(make(isLast ? 'span' : 's', '', isLast ? 'Hier war ein Knopf' : item.name));
    rest.insertAdjacentHTML('beforeend', CHECK);
    row.append(key, rest);
    $('list').append(row);
    rows.set(item.id, { key, rest });
  }
}
function refresh() {
  for (const [id, r] of rows) { r.key.hidden = gone.has(id); r.rest.hidden = !gone.has(id); }
  const all = items.length, n = gone.size;
  $('summary').textContent = n === 0 ? all + ' Dinge gefunden. Einfach antippen.'
    : n === all ? 'Alles weg. Sehr ordentlich.' : n + ' von ' + all + ' gelöscht';
  $('sound').textContent = soundOn ? 'Ton an' : 'Ton aus';
}

// ---- The joke ----
let targets = [], cleared = 0;

function press(item) {
  if (current) return;
  current = item; finished = false;
  const key = rows.get(item.id).key;
  key.classList.add('held');
  clickSound(); buzz(18);
  setTimeout(() => { key.classList.remove('held'); work(item); }, HOLD_MS);
}

function drawBlocks(seed) {
  targets = []; cleared = 0;
  const box = $('blocks');
  box.textContent = '';
  for (let i = 0; i < 108; i++) {
    const kind = (i * 37 + seed * 13 + (i % 7) * i) % 10;
    const b = make('i', kind < 4 ? 'target' : kind < 8 ? 'other' : '');
    if (kind < 4) targets.push(b);
    box.append(b);
  }
}

// Fast start, stalls near 87 %, then done
function pace(t) {
  if (t >= 1) return 1;
  if (t < 0.45) return t / 0.45 * 0.72;
  if (t < 0.88) return 0.72 + (t - 0.45) / 0.43 * 0.15;
  return 0.87 + (t - 0.88) / 0.12 * 0.13;
}

function setText(el, s) { if (el.textContent !== s) el.textContent = s; }

function show(item, p) {
  const n = Math.floor(p * targets.length);
  if (n > cleared) {
    while (cleared < n) targets[cleared++].classList.add('cleared');
    if (p < 1) tickSound();
  }
  $('fill').style.width = p * 100 + '%';
  setText($('percent'), Math.round(p * 100) + '\u00A0%');
  if (p < 1) setText($('status'), p < 0.3 ? 'Wird gesucht …' : p < 0.8 ? item.working : 'Reste werden weggewischt …');
}

// Gives the back gesture something to close instead of leaving the page
function rememberBack() {
  if (!history.state || !history.state.panel) { try { history.pushState({ panel: true }, ''); } catch (e) {} }
}

function work(item) {
  drawBlocks(items.indexOf(item));
  $('headline').textContent = item.name + (item.plural ? ' werden' : ' wird') + ' gelöscht';
  $('stamp').hidden = true;
  $('working').classList.remove('off');
  $('done').classList.add('off');
  show(item, 0);
  $('scrim').hidden = false;
  $('app').inert = true;
  rememberBack();

  const length = MIN_MS + Math.random() * (MAX_MS - MIN_MS);
  const start = performance.now();
  (function frame() {
    const t = (performance.now() - start) / length;
    if (t >= 1) return finish(item);
    show(item, pace(t));
    requestAnimationFrame(frame);
  })();
}

function finish(item) {
  finished = true;
  show(item, 1);
  $('headline').textContent = item.done;
  $('status').textContent = item.after;
  $('stamp').hidden = false;
  $('working').classList.add('off');
  $('done').classList.remove('off');
  $('done').focus({ preventScroll: true, focusVisible: false });
  deleteSound(); buzz([0, 30, 60, 60]);
  gone.add(item.id);
  refresh();
  closeTimer = setTimeout(close, CLOSE_MS);
}

function close() {
  if (!current || !finished) return;
  clearTimeout(closeTimer);
  current = null;
  $('scrim').hidden = true;
  $('app').inert = false;
}

$('done').addEventListener('click', () => { clickSound(); close(); });
$('sound').addEventListener('click', () => { soundOn = !soundOn; clickSound(); refresh(); });

// "Sitzung beenden": show the message, then start afresh for the next person
$('end').addEventListener('click', () => {
  if (current) return;
  clickSound(); buzz(18);
  $('message').hidden = false;
  $('app').inert = true;
  rememberBack();
  $('ok').focus({ preventScroll: true, focusVisible: false });
});
function endSession() {
  $('message').hidden = true;
  $('app').inert = false;
  gone.clear();
  refresh();
  $('scroll').scrollTo({ top: 0, behavior: 'smooth' });
}
$('ok').addEventListener('click', () => { clickSound(); endSession(); });

// Back gesture: ignored while working, closes the confirmation or the message
addEventListener('popstate', () => {
  if (!$('message').hidden) return endSession();
  if (!current) return;
  if (finished) close();
  else { try { history.pushState({ panel: true }, ''); } catch (e) {} }
});

refresh();

// Works offline after the first visit
try {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
} catch (e) {}
