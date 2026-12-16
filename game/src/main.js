// Twin Lanterns — spot the difference.
// State, input, HUD and the staged ?shot= scenes for screenshots.
import { LEVELS, DIFFERENCES, SCORE, PANEL_W, PANEL_H } from './config.js';
import { drawHarbour } from './scene.js';
import * as sfx from './audio.js';

const W = 1280, H = 940;
const PANELS = [
  { x: 28, y: 128 },   // left picture
  { x: 662, y: 128 },  // right picture
];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const state = {
  screen: 'title',           // title | play | clear | win | timeup
  levelIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hintsLeft: 0,
  timeLeft: 0,
  message: '',
  messageUntil: 0,
  hintId: null,
  hintUntil: 0,
  wrongMarks: [],            // {panel, x, y, until}
  popMarks: [],              // {id, at} ring-pop animation on find
  lastTickSecond: -1,
  startedAt: 0,
};

const level = () => LEVELS[state.levelIndex];
const remaining = () => level().differences.length - state.found.size;
const now = () => performance.now();

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.streak = 0;
  state.mistakes = 0;
  state.hintsLeft = level().hints;
  state.timeLeft = level().timeLimit;
  state.hintId = null;
  state.wrongMarks = [];
  state.popMarks = [];
  if (!keepScore) state.score = 0;
  state.screen = 'play';
  state.message = `Level ${index + 1}: ${level().name} — find ${level().differences.length} differences!`;
  state.messageUntil = now() + 3200;
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function clickPanel(px, py) {
  for (let i = 0; i < 2; i++) {
    const p = PANELS[i];
    if (px >= p.x && px < p.x + PANEL_W && py >= p.y && py < p.y + PANEL_H) {
      return { panel: i, x: px - p.x, y: py - p.y };
    }
  }
  return null;
}

function handleFind(id) {
  state.found.add(id);
  state.streak += 1;
  const gained = SCORE.findBase + (state.streak - 1) * SCORE.streakBonus;
  state.score += gained;
  state.popMarks.push({ id, at: now() });
  if (state.hintId === id) state.hintId = null;
  sfx.playFind(state.streak);
  state.message = `${DIFFERENCES[id].label}  (+${gained})`;
  state.messageUntil = now() + 2600;
  if (remaining() === 0) {
    const bonus = Math.ceil(state.timeLeft) * SCORE.timeBonusPerSecond;
    state.score += bonus;
    state.message = `All found! Time bonus +${bonus}`;
    state.messageUntil = now() + 4000;
    sfx.playFanfare();
    state.screen = state.levelIndex === LEVELS.length - 1 ? 'win' : 'clear';
  }
}

function handleWrong(hit) {
  state.streak = 0;
  state.mistakes += 1;
  state.timeLeft = Math.max(0, state.timeLeft - SCORE.wrongSeconds);
  state.wrongMarks.push({ panel: hit.panel, x: hit.x, y: hit.y, until: now() + 700 });
  sfx.playWrong();
  state.message = `Not there — ${SCORE.wrongSeconds} seconds gone.`;
  state.messageUntil = now() + 1800;
}

function useHint() {
  if (state.screen !== 'play' || state.hintsLeft <= 0) return;
  const unfound = level().differences.filter(id => !state.found.has(id));
  if (!unfound.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - SCORE.hintPenalty);
  state.hintId = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = now() + 1600;
  sfx.playHint();
  state.message = `Hint used (−${SCORE.hintPenalty}). Watch the pulsing ring!`;
  state.messageUntil = now() + 2000;
}

// ---------- drawing helpers ----------

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

function text(str, x, y, font, fill, align = 'left') {
  ctx.font = font; ctx.fillStyle = fill;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#232946'); g.addColorStop(1, '#161a30');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Faint lantern dots in the frame.
  for (let i = 0; i < 46; i++) {
    const x = ((i * 173) % 1240) + 20, y = ((i * 269) % 900) + 20;
    ctx.globalAlpha = 0.1 + ((i * 37) % 10) / 60;
    ctx.beginPath(); ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = '#ffb26b'; ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud() {
  text('🏮 Twin Lanterns', 30, 40, 'bold 34px Georgia, serif', '#ffe8c2');
  text('spot the difference', 32, 74, 'italic 17px Georgia, serif', '#b8c0e0');
  text(`Level ${state.levelIndex + 1} · ${level().name}`, 640, 34,
    'bold 22px system-ui, sans-serif', '#eef1ff', 'center');

  // The big remaining counter, centre stage.
  const rem = remaining();
  rr(540, 52, 200, 56, 14);
  ctx.fillStyle = rem > 0 ? '#e4572e' : '#2a9d8f'; ctx.fill();
  ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 2.4; ctx.stroke();
  text(`${rem} to find`, 640, 81, 'bold 30px system-ui, sans-serif', '#ffffff', 'center');

  // Found pips.
  const total = level().differences.length;
  const pipW = Math.min(26, 220 / total);
  const x0 = 640 - (total * pipW) / 2;
  for (let i = 0; i < total; i++) {
    ctx.beginPath();
    ctx.arc(x0 + i * pipW + pipW / 2, 118, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < state.found.size ? '#ffd93b' : 'rgba(255,255,255,0.22)';
    ctx.fill();
  }

  // Timer bar + clock, top right.
  const frac = Math.max(0, state.timeLeft / level().timeLimit);
  rr(980, 24, 270, 18, 9); ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  rr(980, 24, 270 * frac, 18, 9);
  ctx.fillStyle = state.timeLeft < 30 ? '#e63946' : '#57cc99'; ctx.fill();
  text(`⏱ ${fmtTime(state.timeLeft)}`, 1250, 62, 'bold 26px system-ui, sans-serif',
    state.timeLeft < 30 ? '#ff8fa3' : '#eef1ff', 'right');
  text(`Score ${state.score}`, 1250, 94, 'bold 20px system-ui, sans-serif', '#ffd93b', 'right');
  text(`Streak ×${state.streak} · Mistakes ${state.mistakes}`, 30, 104,
    '16px system-ui, sans-serif', '#b8c0e0');
}

function drawMarker(x, y, r, colour, width) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.stroke();
}

function drawPanels() {
  const mutated = new Set(level().differences);
  PANELS.forEach((p, i) => {
    // Frame and drop shadow.
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    rr(p.x - 6, p.y - 6, PANEL_W + 12, PANEL_H + 12, 18);
    ctx.fillStyle = '#f6e7c8'; ctx.fill();
    ctx.restore();
    ctx.save();
    rr(p.x, p.y, PANEL_W, PANEL_H, 12); ctx.clip();
    ctx.translate(p.x, p.y);
    drawHarbour(ctx, level().palette, i === 1 ? mutated : new Set());
    ctx.restore();

    // Found markers ring the same spot in both pictures.
    for (const id of state.found) {
      const d = DIFFERENCES[id];
      const pop = state.popMarks.find(m => m.id === id);
      let r = Math.max(26, d.r * 0.78);
      if (pop) {
        const t = Math.min(1, (now() - pop.at) / 380);
        r *= 1.7 - 0.7 * (1 - Math.pow(1 - t, 3));
      }
      drawMarker(p.x + d.x, p.y + d.y, r, '#e63946', 5);
      text('✓', p.x + d.x + r * 0.72, p.y + d.y - r * 0.72,
        'bold 22px system-ui, sans-serif', '#e63946', 'center');
    }
    // Hint pulse on the right picture only.
    if (i === 1 && state.hintId && now() < state.hintUntil) {
      const d = DIFFERENCES[state.hintId];
      const pulse = 34 + Math.sin(now() / 130) * 9;
      drawMarker(p.x + d.x, p.y + d.y, pulse, '#ffd93b', 5);
    }
    // Wrong-click crosses.
    for (const m of state.wrongMarks) {
      if (m.panel !== i || now() > m.until) continue;
      ctx.strokeStyle = '#e63946'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x + m.x - 14, p.y + m.y - 14); ctx.lineTo(p.x + m.x + 14, p.y + m.y + 14);
      ctx.moveTo(p.x + m.x + 14, p.y + m.y - 14); ctx.lineTo(p.x + m.x - 14, p.y + m.y + 14);
      ctx.stroke();
    }
    text(i === 0 ? 'ORIGINAL' : 'SPOT THE CHANGES', p.x + PANEL_W / 2, p.y + PANEL_H + 24,
      'bold 15px system-ui, sans-serif', '#8f97bd', 'center');
  });
}

const BUTTONS = [
  { id: 'hint', x: 980, y: 792, w: 130, h: 52, label: () => `💡 Hint ×${state.hintsLeft}` },
  { id: 'restart', x: 1122, y: 792, w: 130, h: 52, label: () => '↻ Restart' },
];

function drawBottomBar() {
  // Message line.
  const msg = now() < state.messageUntil ? state.message
    : 'Click a difference in either picture. Wrong clicks cost 5 seconds.';
  text(msg, 30, 806, '19px system-ui, sans-serif', '#ffe8c2');

  // Found list chips.
  let cx = 30;
  const foundIds = level().differences.filter(id => state.found.has(id));
  if (!foundIds.length) {
    text('Found: nothing yet — compare the two harbours!', 30, 852,
      '16px system-ui, sans-serif', '#8f97bd');
  }
  for (const id of foundIds) {
    const label = `✓ ${DIFFERENCES[id].label}`;
    ctx.font = '15px system-ui, sans-serif';
    const w = ctx.measureText(label).width + 24;
    if (cx + w > 960) break;
    rr(cx, 834, w, 34, 17);
    ctx.fillStyle = 'rgba(42,157,143,0.28)'; ctx.fill();
    ctx.strokeStyle = 'rgba(87,204,153,0.7)'; ctx.lineWidth = 1.6; ctx.stroke();
    text(label, cx + 12, 852, '15px system-ui, sans-serif', '#c9f2e4');
    cx += w + 10;
  }
  text('Keys: H hint · R restart · M mute', 30, 906, '14px system-ui, sans-serif', '#6d7599');

  for (const b of BUTTONS) {
    const disabled = b.id === 'hint' && (state.hintsLeft <= 0 || state.screen !== 'play');
    rr(b.x, b.y, b.w, b.h, 12);
    ctx.fillStyle = disabled ? '#3a4066' : '#e4572e'; ctx.fill();
    ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 2; ctx.stroke();
    text(b.label(), b.x + b.w / 2, b.y + b.h / 2, 'bold 19px system-ui, sans-serif',
      disabled ? '#8f97bd' : '#ffffff', 'center');
  }
}

function drawOverlay(title, lines, cta) {
  ctx.fillStyle = 'rgba(18,20,40,0.72)'; ctx.fillRect(0, 0, W, H);
  rr(340, 250, 600, 430, 24);
  ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4; ctx.stroke();
  text(title, 640, 330, 'bold 52px Georgia, serif', '#232946', 'center');
  lines.forEach((line, i) =>
    text(line, 640, 398 + i * 36, '21px system-ui, sans-serif', '#454b6e', 'center'));
  rr(490, 566, 300, 64, 16);
  ctx.fillStyle = '#e4572e'; ctx.fill();
  text(cta, 640, 599, 'bold 24px system-ui, sans-serif', '#ffffff', 'center');
}

function draw() {
  drawBackdrop();
  drawHud();
  drawPanels();
  drawBottomBar();
  if (state.screen === 'title') {
    drawOverlay('🏮 Twin Lanterns', [
      'Two harbours, side by side — but not quite twins.',
      'Click every difference you can spot, in either picture.',
      'Wrong clicks cost 5 seconds. Hints cost 50 points.',
      'Three levels: morning, lantern night, and snow.',
    ], '▶  Start finding');
  } else if (state.screen === 'clear') {
    drawOverlay(`Level ${state.levelIndex + 1} clear! 🎉`, [
      `Every difference in ${level().name} found.`,
      `Score so far: ${state.score}`,
      `Mistakes: ${state.mistakes} · Time left: ${fmtTime(state.timeLeft)}`,
      `Next: ${LEVELS[state.levelIndex + 1].name} — ${LEVELS[state.levelIndex + 1].differences.length} differences.`,
    ], '▶  Next level');
  } else if (state.screen === 'win') {
    drawOverlay('🏆 Master of Twins!', [
      'All three harbours solved — every last difference.',
      `Final score: ${state.score}`,
      'The cat, the gulls and the lighthouse salute you.',
    ], '↻  Play again');
  } else if (state.screen === 'timeup') {
    drawOverlay('⏰ Time up!', [
      `${remaining()} difference${remaining() === 1 ? '' : 's'} stayed hidden in ${level().name}.`,
      `Score: ${state.score}`,
      'The lanterns will wait for you.',
    ], '↻  Try again');
  }
}

// ---------- loop & input ----------

let lastFrame = now();
function frame() {
  const t = now();
  const dt = Math.min(0.1, (t - lastFrame) / 1000);
  lastFrame = t;
  if (state.screen === 'play') {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec; sfx.playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.screen = 'timeup';
      sfx.playTimeUp();
    }
  }
  state.wrongMarks = state.wrongMarks.filter(m => t < m.until);
  draw();
  requestAnimationFrame(frame);
}

function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointerdown', (evt) => {
  const { x, y } = canvasPos(evt);
  if (state.screen === 'title') { startLevel(0, false); return; }
  if (state.screen === 'clear') { startLevel(state.levelIndex + 1, true); return; }
  if (state.screen === 'win' || state.screen === 'timeup') { startLevel(0, false); return; }
  for (const b of BUTTONS) {
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) {
      if (b.id === 'hint') useHint();
      if (b.id === 'restart') startLevel(state.levelIndex, state.levelIndex > 0);
      return;
    }
  }
  const hit = clickPanel(x, y);
  if (!hit) return;
  // Nearest unfound difference within its radius wins.
  let best = null, bestDist = Infinity;
  for (const id of level().differences) {
    if (state.found.has(id)) continue;
    const d = DIFFERENCES[id];
    const dist = Math.hypot(hit.x - d.x, hit.y - d.y);
    if (dist <= d.r && dist < bestDist) { best = id; bestDist = dist; }
  }
  if (best) handleFind(best); else handleWrong(hit);
});

window.addEventListener('keydown', (evt) => {
  const k = evt.key.toLowerCase();
  if (k === 'h') useHint();
  if (k === 'm') {
    state.message = sfx.toggleMute() ? 'Sound off.' : 'Sound on.';
    state.messageUntil = now() + 1500;
  }
  if (k === 'r' && state.screen === 'play') startLevel(state.levelIndex, state.levelIndex > 0);
  if ((k === 'enter' || k === ' ') && state.screen !== 'play') {
    if (state.screen === 'clear') startLevel(state.levelIndex + 1, true);
    else startLevel(0, false);
  }
});

// ---------- staged screenshot scenes (?shot=...) ----------

function stageShot(name) {
  if (name === 'title') {
    startLevel(0, false); state.screen = 'title';
  } else if (name === 'play') {
    // Cover: mid-game, markers on found differences, several still
    // hidden, the remaining counter, timer and a hint ring all visible.
    startLevel(0, false);
    state.found = new Set(['lighthouseStripe', 'signText', 'applesGreen']);
    state.score = 375; state.streak = 3; state.mistakes = 1;
    state.timeLeft = 107; state.hintsLeft = 2;
    state.hintId = 'catMissing'; state.hintUntil = now() + 60000;
    state.message = 'Tea sign now reads SEA  (+150)';
    state.messageUntil = now() + 60000;
  } else if (name === 'night') {
    startLevel(1, true);
    state.found = new Set(['lanternColour', 'windowDark', 'clockHands', 'awningStripe']);
    state.score = 920; state.streak = 4; state.mistakes = 2;
    state.timeLeft = 96; state.hintsLeft = 2;
    state.message = 'The gable clock tells another time  (+175)';
    state.messageUntil = now() + 60000;
  } else if (name === 'win') {
    startLevel(2, true);
    state.found = new Set(level().differences);
    state.score = 2840; state.streak = 12; state.mistakes = 3;
    state.timeLeft = 74;
    state.screen = 'win';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot); else startLevel(0, false), state.screen = 'title';
requestAnimationFrame(frame);
