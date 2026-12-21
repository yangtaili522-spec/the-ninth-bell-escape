// Close-up panels: the cabinet keypad, the stopped clock, the painting,
// the symbol dial lock, and the escape ending. Esc or the corner cross closes.

import { DIAL_SYMBOLS } from './state.js';
import { W, H, drawSymbol } from './render.js';

const INK = '#e8dfc8';
const DIM = '#9a917c';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, str, x, y, size, color = INK, align = 'center', weight = '400') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function frame(c, title, subtitle) {
  c.fillStyle = 'rgba(6,8,14,0.72)';
  c.fillRect(0, 0, W, H);
  c.fillStyle = '#1b2130';
  rr(c, 380, 110, 520, 500, 18); c.fill();
  c.strokeStyle = '#c8a15a'; c.lineWidth = 2;
  rr(c, 380, 110, 520, 500, 18); c.stroke();
  text(c, title, W / 2, 152, 27, INK, 'center', '700');
  if (subtitle) text(c, subtitle, W / 2, 186, 16, DIM);
  // close cross
  c.strokeStyle = DIM; c.lineWidth = 3; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(856, 132); c.lineTo(876, 152);
  c.moveTo(876, 132); c.lineTo(856, 152);
  c.stroke();
  text(c, 'Esc to step back', W / 2, 584, 14, DIM);
}

export function keypadKeys() {
  const keys = [];
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];
  labels.forEach((label, i) => {
    keys.push({ label, x: 520 + (i % 3) * 88, y: 322 + Math.floor(i / 3) * 62, w: 72, h: 50 });
  });
  return keys;
}

function drawKeypad(c, s, now) {
  frame(c, 'Cabinet keypad', 'Four digits. Somebody in this room kept a date.');
  const shake = now < s.codeShake ? Math.sin(now / 18) * 7 : 0;
  for (let i = 0; i < 4; i++) {
    const x = 528 + i * 62 + shake;
    c.fillStyle = '#10141f';
    rr(c, x, 222, 52, 64, 8); c.fill();
    c.strokeStyle = s.codeEntry.length === i ? '#e8b34b' : '#39445c';
    c.lineWidth = 2;
    rr(c, x, 222, 52, 64, 8); c.stroke();
    if (s.codeEntry[i]) text(c, s.codeEntry[i], x + 26, 256, 34, '#ffe9b0', 'center', '700');
    else text(c, '·', x + 26, 256, 30, DIM);
  }
  for (const k of keypadKeys()) {
    c.fillStyle = k.label === '↵' ? '#6d5426' : '#2c3448';
    rr(c, k.x, k.y, k.w, k.h, 10); c.fill();
    c.strokeStyle = '#59637a'; c.lineWidth = 1.5;
    rr(c, k.x, k.y, k.w, k.h, 10); c.stroke();
    text(c, k.label, k.x + k.w / 2, k.y + k.h / 2 + 1, 24, k.label === '↵' ? '#ffe9b0' : INK, 'center', '700');
  }
}

function drawClockPanel(c) {
  frame(c, 'The stopped clock', 'It did not run down. Somebody stopped it, carefully.');
  const cx = 560, cy = 350;
  c.fillStyle = '#e9e0c8';
  c.beginPath(); c.arc(cx, cy, 118, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6d3b'; c.lineWidth = 8;
  c.beginPath(); c.arc(cx, cy, 118, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.strokeStyle = '#4a4234';
    c.lineWidth = i % 3 === 0 ? 7 : 3;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * 96, cy - Math.cos(a) * 96);
    c.lineTo(cx + Math.sin(a) * 110, cy - Math.cos(a) * 110);
    c.stroke();
    if (i % 3 === 0) text(c, String(i === 0 ? 12 : i), cx + Math.sin(a) * 78, cy - Math.cos(a) * 78, 24, '#4a4234', 'center', '700');
  }
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2;
  const minA = (17 / 60) * Math.PI * 2;
  c.strokeStyle = '#26221a'; c.lineCap = 'round';
  c.lineWidth = 11;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(hourA) * 62, cy - Math.cos(hourA) * 62); c.stroke();
  c.lineWidth = 7;
  c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(minA) * 92, cy - Math.cos(minA) * 92); c.stroke();
  c.fillStyle = '#8c3b3b';
  c.beginPath(); c.arc(cx, cy, 10, 0, Math.PI * 2); c.fill();
  text(c, '4:17', cx, cy + 152, 30, '#ffe9b0', 'center', '700');
  // calendar
  c.fillStyle = '#e6dcc2';
  rr(c, 716, 252, 128, 168, 5); c.fill();
  c.fillStyle = '#8c3b3b';
  c.fillRect(716, 252, 128, 34);
  text(c, 'OCTOBER', 780, 270, 18, '#f3e9d2', 'center', '700');
  text(c, 'the 17th, circled twice', 780, 448, 16, DIM);
  for (let r = 0; r < 4; r++) for (let col = 0; col < 5; col++) {
    const n = r * 5 + col + 1;
    text(c, String(n), 738 + col * 22, 312 + r * 26, 15, '#4a4234');
  }
  c.strokeStyle = '#b33a3a'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(738 + 2 * 22, 312 + 3 * 26, 17, 14, 0, 0, Math.PI * 2); c.stroke();
  text(c, '17', 738 + 2 * 22, 312 + 3 * 26, 17, '#b33a3a', 'center', '700');
}

function drawPaintingPanel(c) {
  frame(c, 'The painting', 'Signed in the corner: “for whoever wakes next.”');
  const x = 470, y = 226, w = 340, h = 240;
  c.fillStyle = '#6d5426';
  rr(c, x - 12, y - 12, w + 24, h + 24, 6); c.fill();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1d2b4d'); sky.addColorStop(1, '#3d3350');
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  drawSymbol(c, 'moon', x + 74, y + 82, 36, '#e9eef7');
  drawSymbol(c, 'star', x + 170, y + 66, 28, '#e8b34b');
  drawSymbol(c, 'key', x + 262, y + 86, 32, '#d8c58f');
  c.fillStyle = '#141b2c';
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x + 90, y + 150); c.lineTo(x + 180, y + 190);
  c.lineTo(x + 252, y + 158); c.lineTo(x + w, y + h);
  c.closePath(); c.fill();
  text(c, 'Moon wakes · Star watches · Key leaves', W / 2, 516, 21, '#ffe9b0', 'center', '700');
  text(c, 'Left to right, the way you would leave.', W / 2, 546, 16, DIM);
}

export function dialWheels() {
  return [0, 1, 2].map((i) => ({ index: i, x: 500 + i * 140, y: 330, r: 56 }));
}

function drawDialPanel(c, s) {
  frame(c, 'The dial lock', s.dialOiled
    ? 'Oiled and turning sweetly. Click a wheel, or use ← → and ↑.'
    : 'Rusted stiff. The wheels will not turn like this.');
  dialWheels().forEach(({ index, x, y, r }) => {
    const grad = c.createRadialGradient(x - 14, y - 16, 8, x, y, r);
    grad.addColorStop(0, '#4a5468'); grad.addColorStop(1, '#232a3c');
    c.fillStyle = grad;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = s.dialOpen ? '#5da46a' : '#c8a15a'; c.lineWidth = 3;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      c.strokeStyle = 'rgba(232,223,200,0.35)'; c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x + Math.sin(a) * (r - 9), y - Math.cos(a) * (r - 9));
      c.lineTo(x + Math.sin(a) * (r - 3), y - Math.cos(a) * (r - 3));
      c.stroke();
    }
    drawSymbol(c, DIAL_SYMBOLS[s.dials[index]], x, y, 30, s.dialOpen ? '#7fc98b' : '#ffe9b0');
    text(c, DIAL_SYMBOLS[s.dials[index]], x, y + r + 26, 17, DIM);
    if (!s.dialOiled) {
      c.fillStyle = 'rgba(176,116,66,0.5)';
      c.beginPath(); c.arc(x + 30, y + 34, 13, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x - 36, y + 18, 9, 0, Math.PI * 2); c.fill();
    }
  });
  text(c, s.dialOpen ? 'The bolt slides home. Lock 3 is open.' : 'Three wheels, five symbols each. One order is a sentence.', W / 2, 500, 17, s.dialOpen ? '#7fc98b' : DIM);
}

function drawEnding(c, s) {
  const secs = Math.floor((s.finishedAt - s.startedAt) / 1000);
  const mm = Math.floor(secs / 60), ss = secs % 60;
  c.fillStyle = 'rgba(20,16,8,0.45)';
  c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(27,33,48,0.96)';
  rr(c, 340, 170, 600, 380, 20); c.fill();
  c.strokeStyle = '#e8b34b'; c.lineWidth = 2.5;
  rr(c, 340, 170, 600, 380, 20); c.stroke();
  drawSymbol(c, 'bell', W / 2, 248, 34, '#e8b34b');
  text(c, 'YOU ESCAPED', W / 2, 316, 44, '#ffe9b0', 'center', '700');
  text(c, 'The ninth bell rings behind you. Morning, at last.', W / 2, 358, 18, INK);
  text(c, `Time ${mm}m ${String(ss).padStart(2, '0')}s   ·   Clicks ${s.clicks}   ·   Hints ${s.hintsUsed}`, W / 2, 404, 19, DIM);
  const rank = s.hintsUsed === 0 && secs < 300 ? 'Clockmaker’s heir — no hints, under five minutes.'
    : s.hintsUsed === 0 ? 'Sharp-eyed. The room never had to help you.'
    : 'Out is out. The bell does not grade style.';
  text(c, rank, W / 2, 440, 17, INK);
  c.fillStyle = '#6d5426';
  rr(c, 520, 472, 240, 52, 12); c.fill();
  c.strokeStyle = '#e8b34b'; c.lineWidth = 2;
  rr(c, 520, 472, 240, 52, 12); c.stroke();
  text(c, 'Play again  (R)', W / 2, 499, 20, '#ffe9b0', 'center', '700');
}

export function drawPanel(c, s, now) {
  if (s.escaped) { drawEnding(c, s); return; }
  if (!s.panel) return;
  if (s.panel === 'keypad') drawKeypad(c, s, now);
  else if (s.panel === 'clock') drawClockPanel(c);
  else if (s.panel === 'painting') drawPaintingPanel(c);
  else if (s.panel === 'dial') drawDialPanel(c, s);
}
