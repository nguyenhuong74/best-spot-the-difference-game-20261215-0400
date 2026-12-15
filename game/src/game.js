// Mirror Harbor — Seven Little Lies: game state, input, rendering and HUD.
import { SCENES, allLieIds } from './scenes.js';
import { playFound, playWrong, playHint, playWin, playClick, setSoundEnabled, soundEnabled } from './audio.js';

const W = 560, H = 420;
const $ = (id) => document.getElementById(id);
const panels = [$('panel-a'), $('panel-b')];
const ctxs = panels.map((c) => c.getContext('2d'));

const state = {
  sceneIndex: 0,
  found: new Set(),
  completed: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  score: 0,
  streak: 0,
  seconds: 0,
  running: true,
  finished: false,
  hintId: null,
  hintUntil: 0,
  wrongMark: null, // {x, y, until}
  popAt: new Map(), // diff id -> timestamp found, for the ring pop animation
  cursor: null, // {x, y} shared crosshair shown on both panels
  totalSeconds: 0,
};

const scene = () => SCENES[state.sceneIndex];
const remaining = () => scene().diffs.length - state.found.size;
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function setMessage(text, kind = '') {
  const el = $('message');
  el.textContent = text;
  el.className = kind;
}

function buildTabs() {
  const wrap = $('scene-tabs');
  wrap.innerHTML = '';
  SCENES.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'scene-tab' + (i === state.sceneIndex ? ' active' : '') + (state.completed.has(i) ? ' done' : '');
    b.innerHTML = `${i + 1}. ${s.name}<small>${s.sub} · 7 lies</small>`;
    b.addEventListener('click', () => { playClick(); loadScene(i); });
    wrap.appendChild(b);
  });
}

function syncHud() {
  $('remain-count').textContent = remaining();
  $('scene-name').textContent = scene().name;
  $('scene-sub').textContent = scene().sub;
  $('par').textContent = fmt(scene().par);
  $('clock').textContent = fmt(state.seconds);
  $('score').textContent = state.score;
  $('mistakes').textContent = state.mistakes;
  $('hints-left').textContent = `${state.hintsLeft} left`;
  $('hint-btn').disabled = state.hintsLeft <= 0 || state.finished;
  const dots = $('found-dots');
  dots.innerHTML = '';
  scene().diffs.forEach((d) => {
    const i = document.createElement('i');
    if (state.found.has(d.id)) i.className = 'on';
    dots.appendChild(i);
  });
  buildTabs();
}

function loadScene(index, keepScore = true) {
  state.sceneIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.streak = 0;
  state.seconds = 0;
  state.running = true;
  state.finished = false;
  state.hintId = null;
  state.wrongMark = null;
  state.popAt.clear();
  if (!keepScore) { state.score = 0; state.totalSeconds = 0; state.completed.clear(); }
  $('overlay').hidden = true;
  setMessage(`“${scene().name}” — seven little lies hide in panel B. Click either picture where something changed.`);
  syncHud();
}

function drawMarker(g, d, now) {
  const born = state.popAt.get(d.id) || 0;
  const age = Math.min(1, (now - born) / 380);
  const scale = born ? 1 + 0.55 * (1 - age) * (1 - age) : 1;
  const r = Math.max(24, d.r * 0.78) * scale;
  g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(23,48,66,.85)'; g.lineWidth = 6; g.stroke();
  g.beginPath(); g.arc(d.x, d.y, r, 0, Math.PI * 2);
  g.strokeStyle = '#f2b234'; g.lineWidth = 3.6; g.stroke();
  // little tick badge at the ring's shoulder
  const bx = d.x + r * 0.72, by = d.y - r * 0.72;
  g.beginPath(); g.arc(bx, by, 10, 0, Math.PI * 2);
  g.fillStyle = '#1c7a3d'; g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.stroke();
  g.beginPath(); g.moveTo(bx - 4.5, by); g.lineTo(bx - 1, by + 4); g.lineTo(bx + 5, by - 4.5);
  g.strokeStyle = '#fff'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
}

function drawPanel(g, altered, now) {
  g.clearRect(0, 0, W, H);
  scene().draw(g, altered ? allLieIds(scene()) : new Set());
  // hint pulse: two expanding dashed rings around one unfound lie
  if (state.hintId && now < state.hintUntil) {
    const d = scene().diffs.find((v) => v.id === state.hintId);
    if (d && !state.found.has(d.id)) {
      const phase = ((now % 900) / 900);
      for (const off of [0, 0.5]) {
        const p = (phase + off) % 1;
        g.beginPath(); g.arc(d.x, d.y, 18 + p * 46, 0, Math.PI * 2);
        g.strokeStyle = `rgba(239,111,92,${0.9 * (1 - p)})`;
        g.lineWidth = 4; g.setLineDash([8, 7]); g.stroke(); g.setLineDash([]);
      }
      g.beginPath(); g.arc(d.x, d.y, 7, 0, Math.PI * 2);
      g.fillStyle = 'rgba(239,111,92,.9)'; g.fill();
    }
  }
  for (const d of scene().diffs) if (state.found.has(d.id)) drawMarker(g, d, now);
  if (state.wrongMark && now < state.wrongMark.until) {
    const { x, y } = state.wrongMark;
    g.strokeStyle = '#e0524a'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 11, y - 11); g.lineTo(x + 11, y + 11);
    g.moveTo(x + 11, y - 11); g.lineTo(x - 11, y + 11);
    g.stroke();
  }
  if (state.cursor && !state.finished) {
    const { x, y } = state.cursor;
    g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3.4; g.stroke();
    g.beginPath(); g.arc(x, y, 17, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(23,48,66,.75)'; g.lineWidth = 1.6; g.setLineDash([5, 5]); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fillStyle = '#173042'; g.fill();
  }
}

function render(now) {
  drawPanel(ctxs[0], false, now);
  drawPanel(ctxs[1], true, now);
  requestAnimationFrame(render);
}

function guess(x, y) {
  if (state.finished) return;
  const hit = scene().diffs
    .filter((d) => !state.found.has(d.id))
    .map((d) => ({ d, dist: Math.hypot(x - d.x, y - d.y) }))
    .filter(({ d, dist }) => dist <= d.r)
    .sort((a, b) => a.dist - b.dist)[0];
  if (!hit) {
    // clicking an already-found lie is free, anything else is a wrong tap
    const already = scene().diffs.some((d) => state.found.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
    if (already) { setMessage('That lie is already ringed — keep hunting.'); return; }
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.wrongMark = { x, y, until: performance.now() + 650 };
    panels.forEach((p) => { p.classList.remove('shake'); void p.offsetWidth; p.classList.add('shake'); });
    playWrong();
    setMessage('No lie there — the two panels agree at that spot. (−25)', 'bad');
    syncHud();
    return;
  }
  const d = hit.d;
  state.found.add(d.id);
  state.popAt.set(d.id, performance.now());
  state.streak += 1;
  const gained = 100 + Math.min(50, state.streak * 10);
  state.score += gained;
  if (state.hintId === d.id) state.hintId = null;
  playFound(state.streak);
  if (remaining() === 0) { finishScene(); }
  else {
    setMessage(`Found it: ${d.label}. ${remaining()} ${remaining() === 1 ? 'lie remains' : 'lies remain'}. (+${gained})`, 'good');
  }
  syncHud();
}

function finishScene() {
  state.finished = true;
  state.running = false;
  state.completed.add(state.sceneIndex);
  state.totalSeconds += state.seconds;
  const underPar = Math.max(0, scene().par - state.seconds);
  const bonus = underPar * 2;
  state.score += bonus;
  playWin();
  const allDone = state.completed.size === SCENES.length;
  $('overlay-kicker').textContent = allDone ? 'All three scenes cleared' : 'Scene cleared';
  $('overlay-title').textContent = allDone ? 'Master of Mirror Harbor!' : 'Every lie found!';
  $('overlay-text').textContent = allDone
    ? `You unmasked all 21 lies in ${fmt(state.totalSeconds)} of hunting. Final score ${state.score} — the copycats of Mirror Harbor salute you.`
    : `“${scene().name}” solved in ${fmt(state.seconds)} with ${state.mistakes} wrong taps` +
      (bonus ? `, earning a ${bonus}-point speed bonus` : '') + `. Score so far: ${state.score}.`;
  $('next-btn').textContent = allDone ? 'Play again from scene 1' : 'Next scene →';
  $('overlay').hidden = false;
  setMessage(`All seven lies in “${scene().name}” found.`, 'good');
}

function useHint() {
  if (state.finished || state.hintsLeft <= 0) return;
  const open = scene().diffs.filter((d) => !state.found.has(d.id));
  if (!open.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 40);
  state.hintId = open[Math.floor(Math.random() * open.length)].id;
  state.hintUntil = performance.now() + 2600;
  playHint();
  setMessage('Hint: watch the coral pulse — one lie hides inside it. (−40)');
  syncHud();
}

function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

panels.forEach((canvas) => {
  canvas.addEventListener('pointermove', (e) => { state.cursor = panelPoint(e, canvas); });
  canvas.addEventListener('pointerleave', () => { state.cursor = null; });
  canvas.addEventListener('click', (e) => {
    const p = panelPoint(e, canvas);
    state.cursor = p;
    guess(p.x, p.y);
  });
});

$('hint-btn').addEventListener('click', useHint);
$('restart-btn').addEventListener('click', () => { playClick(); loadScene(state.sceneIndex); });
$('sound-btn').addEventListener('click', (e) => {
  const on = !soundEnabled();
  setSoundEnabled(on);
  e.currentTarget.textContent = on ? 'Sound on' : 'Sound off';
  e.currentTarget.setAttribute('aria-pressed', String(on));
});
$('next-btn').addEventListener('click', () => {
  playClick();
  if (state.completed.size === SCENES.length) loadScene(0, false);
  else loadScene((state.sceneIndex + 1) % SCENES.length);
});
$('again-btn').addEventListener('click', () => { playClick(); loadScene(state.sceneIndex); });

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'r') { loadScene(state.sceneIndex); return; }
  if (['1', '2', '3'].includes(key)) { loadScene(Number(key) - 1); return; }
  if (!state.cursor) state.cursor = { x: W / 2, y: H / 2 };
  const step = e.shiftKey ? 26 : 11;
  if (e.key === 'ArrowLeft') state.cursor.x = Math.max(0, state.cursor.x - step);
  else if (e.key === 'ArrowRight') state.cursor.x = Math.min(W, state.cursor.x + step);
  else if (e.key === 'ArrowUp') state.cursor.y = Math.max(0, state.cursor.y - step);
  else if (e.key === 'ArrowDown') state.cursor.y = Math.min(H, state.cursor.y + step);
  else if (e.key === 'Enter' || e.key === ' ') { guess(state.cursor.x, state.cursor.y); }
  else return;
  e.preventDefault();
});

// One-second clock; pauses on the win overlay.
setInterval(() => {
  if (state.running && !state.finished) {
    state.seconds += 1;
    $('clock').textContent = fmt(state.seconds);
  }
}, 1000);

// Screenshot presets (?shot=1..4): staged mid-game states for the entry photos.
function applyShotPreset(n) {
  const presets = {
    1: { scene: 0, found: ['sun', 'flag', 'crate'], seconds: 84, score: 340, mistakes: 1, hints: 3 },
    2: { scene: 1, found: ['moon', 'lantern', 'sign', 'cat'], seconds: 132, score: 780, mistakes: 2, hints: 2, hint: 'awning' },
    3: { scene: 2, found: ['planet', 'owl'], seconds: 96, score: 1010, mistakes: 1, hints: 3 },
    4: { scene: 0, found: ['sun', 'gull', 'window', 'lighthouse', 'flag', 'crate', 'buoy'], seconds: 118, score: 842, mistakes: 1, hints: 3 },
  };
  const p = presets[n];
  if (!p) return false;
  loadScene(p.scene);
  state.found = new Set(p.found);
  state.seconds = p.seconds;
  state.score = p.score;
  state.mistakes = p.mistakes;
  state.hintsLeft = p.hints;
  state.running = false;
  if (p.hint) { state.hintId = p.hint; state.hintUntil = performance.now() + 60000; }
  if (remaining() === 0) finishScene();
  else setMessage(`Found so far: ${state.found.size} of 7 — ${remaining()} lies still hide in panel B.`, 'good');
  syncHud();
  return true;
}

const shot = new URLSearchParams(location.search).get('shot');
if (!applyShotPreset(Number(shot))) loadScene(0);
requestAnimationFrame(render);
