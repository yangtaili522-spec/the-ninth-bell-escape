// Rendering the one room: walls, moonlight, clock, painting, cabinet with its
// keypad, desk, vent, and the door with its padlock and symbol dials.
// Everything is drawn with canvas shapes; there are no image files.

import { DIAL_SYMBOLS, ITEMS, hintReadyAt } from './state.js';

export const W = 1280;
export const H = 720;

export const HOTSPOTS = [
  { id: 'window', label: 'Window', x: 118, y: 104, w: 178, h: 238 },
  { id: 'cabinet', label: 'Glass cabinet', x: 322, y: 168, w: 168, h: 360 },
  { id: 'clock', label: 'Stopped clock', x: 548, y: 92, w: 140, h: 168 },
  { id: 'painting', label: 'Painting', x: 716, y: 104, w: 176, h: 150 },
  { id: 'desk', label: 'Desk drawer', x: 512, y: 408, w: 330, h: 140 },
  { id: 'vent', label: 'Vent grille', x: 902, y: 322, w: 76, h: 92 },
  { id: 'padlock', label: 'Padlock', x: 1012, y: 318, w: 76, h: 96 },
  { id: 'dial', label: 'Dial lock', x: 1096, y: 300, w: 88, h: 132 },
  { id: 'door', label: 'Door handle', x: 1000, y: 96, w: 196, h: 452 },
  { id: 'hint', label: 'Hint', x: 1128, y: 14, w: 132, h: 40 },
];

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

function text(c, str, x, y, size, color = INK, align = 'left', weight = '400', font = 'Georgia, serif') {
  c.fillStyle = color;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

export function drawSymbol(c, name, x, y, r, color) {
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = Math.max(2, r / 6);
  if (name === 'moon') {
    c.beginPath(); c.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(x + r * 0.45, y, r * 0.78, Math.PI * 1.5, Math.PI * 0.5, true); c.stroke();
  } else if (name === 'star') {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  } else if (name === 'key') {
    c.beginPath(); c.arc(x - r * 0.45, y, r * 0.42, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(x - r * 0.05, y); c.lineTo(x + r, y);
    c.moveTo(x + r * 0.65, y); c.lineTo(x + r * 0.65, y + r * 0.45);
    c.moveTo(x + r, y); c.lineTo(x + r, y + r * 0.55);
    c.stroke();
  } else if (name === 'bell') {
    c.beginPath();
    c.moveTo(x - r * 0.7, y + r * 0.6);
    c.quadraticCurveTo(x - r * 0.55, y - r * 0.7, x, y - r * 0.75);
    c.quadraticCurveTo(x + r * 0.55, y - r * 0.7, x + r * 0.7, y + r * 0.6);
    c.closePath(); c.stroke();
    c.beginPath(); c.arc(x, y + r * 0.85, r * 0.18, 0, Math.PI * 2); c.fill();
  } else { // eye
    c.beginPath();
    c.moveTo(x - r, y);
    c.quadraticCurveTo(x, y - r * 0.85, x + r, y);
    c.quadraticCurveTo(x, y + r * 0.85, x - r, y);
    c.stroke();
    c.beginPath(); c.arc(x, y, r * 0.32, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

function drawRoomShell(c, now) {
  const wall = c.createLinearGradient(0, 60, 0, 560);
  wall.addColorStop(0, '#2c3448');
  wall.addColorStop(0.7, '#232a3c');
  wall.addColorStop(1, '#1b2130');
  c.fillStyle = '#11141d';
  c.fillRect(0, 0, W, H);
  c.fillStyle = wall;
  c.fillRect(70, 62, 1140, 498);
  // wallpaper stripes
  c.fillStyle = 'rgba(255,255,255,0.025)';
  for (let x = 86; x < 1210; x += 42) c.fillRect(x, 62, 14, 498);
  // wainscot + skirting
  c.fillStyle = '#171d2b';
  c.fillRect(70, 470, 1140, 90);
  c.fillStyle = '#3a435c';
  c.fillRect(70, 466, 1140, 5);
  // floorboards in perspective
  const floor = c.createLinearGradient(0, 560, 0, 664);
  floor.addColorStop(0, '#4a3826');
  floor.addColorStop(1, '#2e2115');
  c.fillStyle = floor;
  c.beginPath();
  c.moveTo(70, 560); c.lineTo(1210, 560); c.lineTo(1280, 664); c.lineTo(0, 664);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const x = 70 + i * 114;
    c.beginPath(); c.moveTo(x, 560); c.lineTo(x + (x - 640) * 0.22, 664); c.stroke();
  }
  c.beginPath(); c.moveTo(20, 612); c.lineTo(1260, 612); c.stroke();
  // rug
  c.fillStyle = '#5d2f36';
  c.beginPath();
  c.moveTo(430, 578); c.lineTo(900, 578); c.lineTo(960, 652); c.lineTo(370, 652);
  c.closePath(); c.fill();
  c.strokeStyle = '#c8a15a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(452, 588); c.lineTo(878, 588); c.lineTo(926, 642); c.lineTo(404, 642);
  c.closePath(); c.stroke();
  // drifting dust in the moonlight
  c.fillStyle = 'rgba(220,228,255,0.35)';
  for (let i = 0; i < 36; i++) {
    const x = 120 + ((i * 173 + now * 0.008 * (1 + (i % 5))) % 980);
    const y = 120 + ((i * 97 + Math.sin(now / 1600 + i) * 14 + 420) % 420);
    c.beginPath(); c.arc(x, y, i % 3 === 0 ? 1.8 : 1.1, 0, Math.PI * 2); c.fill();
  }
}

function drawWindow(c, now) {
  c.fillStyle = '#0d1526';
  c.fillRect(126, 112, 162, 222);
  const sky = c.createLinearGradient(0, 112, 0, 334);
  sky.addColorStop(0, '#16264a'); sky.addColorStop(1, '#0a1224');
  c.fillStyle = sky;
  c.fillRect(134, 120, 146, 206);
  for (let i = 0; i < 26; i++) {
    c.fillStyle = `rgba(255,255,255,${0.35 + (i % 4) * 0.15})`;
    c.fillRect(140 + ((i * 53) % 132), 128 + ((i * 37) % 150), 2, 2);
  }
  // moon
  const glow = c.createRadialGradient(238, 168, 8, 238, 168, 74);
  glow.addColorStop(0, 'rgba(230,238,255,0.55)');
  glow.addColorStop(1, 'rgba(230,238,255,0)');
  c.fillStyle = glow;
  c.fillRect(150, 84, 180, 180);
  c.fillStyle = '#e9eef7';
  c.beginPath(); c.arc(238, 168, 27, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#cdd6e6';
  c.beginPath(); c.arc(228, 158, 6, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(248, 180, 4, 0, Math.PI * 2); c.fill();
  // rooftops
  c.fillStyle = '#070d1a';
  c.beginPath();
  c.moveTo(134, 326); c.lineTo(134, 292); c.lineTo(178, 268); c.lineTo(222, 292);
  c.lineTo(252, 276); c.lineTo(280, 296); c.lineTo(280, 326);
  c.closePath(); c.fill();
  c.fillStyle = '#e8b34b';
  c.fillRect(196, 300, 7, 9);
  // frame + bars (it is an escape room, after all)
  c.strokeStyle = '#4b3a26';
  c.lineWidth = 10;
  c.strokeRect(126, 112, 162, 222);
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(207, 112); c.lineTo(207, 334); c.stroke();
  c.beginPath(); c.moveTo(126, 223); c.lineTo(288, 223); c.stroke();
  c.strokeStyle = 'rgba(160,170,190,0.8)';
  c.lineWidth = 4;
  for (const x of [160, 207, 254]) {
    c.beginPath(); c.moveTo(x, 116); c.lineTo(x, 330); c.stroke();
  }
  // moonlight spill
  c.fillStyle = 'rgba(170,195,255,0.07)';
  c.beginPath();
  c.moveTo(140, 334); c.lineTo(300, 334); c.lineTo(520, 640); c.lineTo(240, 640);
  c.closePath(); c.fill();
  void now;
}

function drawCabinet(c, s) {
  const x = 330, y = 176, w = 152, h = 352;
  c.fillStyle = '#3d2c1c';
  rr(c, x, y, w, h, 8); c.fill();
  c.fillStyle = '#2c2013';
  rr(c, x + 10, y + 10, w - 20, h - 20, 6); c.fill();
  // shelves with jars and books
  for (const sy of [y + 96, y + 196, y + 296]) {
    c.fillStyle = '#543e26';
    c.fillRect(x + 14, sy, w - 28, 7);
  }
  const jarColors = ['#7fa3a1', '#b08968', '#8d6e9e', '#a26769'];
  jarColors.forEach((col, i) => {
    const jx = x + 24 + i * 32;
    c.fillStyle = col;
    rr(c, jx, y + 52, 22, 44, 5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)';
    c.fillRect(jx + 4, y + 58, 5, 30);
  });
  ['#6d3b47', '#33526b', '#77683a', '#4c5e46', '#5d4a72'].forEach((col, i) => {
    c.fillStyle = col;
    c.fillRect(x + 22 + i * 24, y + 138, 19, 58);
    c.fillStyle = 'rgba(232,223,200,0.7)';
    c.fillRect(x + 25 + i * 24, y + 146, 13, 3);
  });
  // the screwdriver, waiting on the bottom shelf until taken
  if (!s.inventory.includes('screwdriver')) {
    c.save();
    c.translate(x + 76, y + 268);
    c.rotate(-0.5);
    c.fillStyle = '#b33a3a';
    rr(c, -34, -8, 40, 16, 7); c.fill();
    c.fillStyle = '#c9ced6';
    c.fillRect(6, -3, 44, 6);
    c.restore();
    if (s.cabinetOpen) {
      c.strokeStyle = 'rgba(232,179,75,0.9)';
      c.lineWidth = 2;
      c.setLineDash([5, 5]);
      rr(c, x + 26, y + 236, 100, 56, 10); c.stroke();
      c.setLineDash([]);
    }
  }
  // glass door, ajar once opened
  if (!s.cabinetOpen) {
    c.fillStyle = 'rgba(180,210,235,0.13)';
    rr(c, x + 10, y + 10, w - 20, h - 20, 6); c.fill();
    c.strokeStyle = 'rgba(220,235,250,0.35)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(x + 34, y + h - 30); c.lineTo(x + 96, y + 26); c.stroke();
    c.beginPath(); c.moveTo(x + 62, y + h - 30); c.lineTo(x + 118, y + 40); c.stroke();
  } else {
    c.fillStyle = 'rgba(180,210,235,0.10)';
    c.beginPath();
    c.moveTo(x + w - 6, y + 12); c.lineTo(x + w + 44, y + 44);
    c.lineTo(x + w + 44, y + h - 20); c.lineTo(x + w - 6, y + h - 12);
    c.closePath(); c.fill();
    c.strokeStyle = '#543e26'; c.lineWidth = 4; c.stroke();
  }
  // keypad on the cabinet front
  const kx = x + w - 52, ky = y + h - 96;
  c.fillStyle = '#141922';
  rr(c, kx, ky, 44, 82, 6); c.fill();
  c.strokeStyle = s.cabinetOpen ? '#5da46a' : '#c8a15a';
  c.lineWidth = 2;
  rr(c, kx, ky, 44, 82, 6); c.stroke();
  c.fillStyle = s.cabinetOpen ? '#5da46a' : '#e8b34b';
  c.beginPath(); c.arc(kx + 22, ky + 12, 4, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#39445c';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
    rr(c, kx + 6 + col * 12, ky + 24 + r * 14, 9, 10, 2); c.fill();
  }
  text(c, s.cabinetOpen ? 'OPEN' : 'LOCK 1', x + w / 2, y - 16, 13, s.cabinetOpen ? '#7fc98b' : DIM, 'center', '700');
}

function drawClockAndCalendar(c) {
  const cx = 618, cy = 168;
  // calendar page on the wall, the 17th circled twice
  const calX = 904, calY = 128;
  c.fillStyle = '#e6dcc2';
  rr(c, calX, calY, 74, 92, 3); c.fill();
  c.fillStyle = '#8c3b3b';
  c.fillRect(calX, calY, 74, 20);
  text(c, 'OCT', calX + 37, calY + 11, 13, '#f3e9d2', 'center', '700');
  c.fillStyle = '#4a4234';
  for (let r = 0; r < 4; r++) for (let col = 0; col < 5; col++) {
    c.fillRect(calX + 8 + col * 13, calY + 30 + r * 14, 7, 7);
  }
  c.strokeStyle = '#b33a3a';
  c.lineWidth = 3;
  c.beginPath(); c.ellipse(calX + 25, calY + 76, 13, 10, 0, 0, Math.PI * 2); c.stroke();
  text(c, '17', calX + 25, calY + 77, 13, '#b33a3a', 'center', '700');
  // clock case
  c.fillStyle = '#3d2c1c';
  rr(c, cx - 62, cy - 74, 124, 196, 14); c.fill();
  c.fillStyle = '#e9e0c8';
  c.beginPath(); c.arc(cx, cy - 12, 48, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8a6d3b'; c.lineWidth = 4;
  c.beginPath(); c.arc(cx, cy - 12, 48, 0, Math.PI * 2); c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    c.strokeStyle = '#4a4234';
    c.lineWidth = i % 3 === 0 ? 4 : 2;
    c.beginPath();
    c.moveTo(cx + Math.sin(a) * 39, cy - 12 - Math.cos(a) * 39);
    c.lineTo(cx + Math.sin(a) * 45, cy - 12 - Math.cos(a) * 45);
    c.stroke();
  }
  // hands stopped at 4:17
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2;
  const minA = (17 / 60) * Math.PI * 2;
  c.strokeStyle = '#26221a';
  c.lineCap = 'round';
  c.lineWidth = 6;
  c.beginPath(); c.moveTo(cx, cy - 12); c.lineTo(cx + Math.sin(hourA) * 26, cy - 12 - Math.cos(hourA) * 26); c.stroke();
  c.lineWidth = 4;
  c.beginPath(); c.moveTo(cx, cy - 12); c.lineTo(cx + Math.sin(minA) * 38, cy - 12 - Math.cos(minA) * 38); c.stroke();
  c.fillStyle = '#8c3b3b';
  c.beginPath(); c.arc(cx, cy - 12, 5, 0, Math.PI * 2); c.fill();
  // pendulum, still
  c.strokeStyle = '#c8a15a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, cy + 42); c.lineTo(cx + 16, cy + 96); c.stroke();
  c.fillStyle = '#c8a15a';
  c.beginPath(); c.arc(cx + 17, cy + 102, 13, 0, Math.PI * 2); c.fill();
  text(c, 'stopped', cx, cy + 132, 13, DIM, 'center', '400', 'Georgia, serif');
}

function drawPainting(c) {
  const x = 724, y = 112, w = 160, h = 134;
  c.fillStyle = '#6d5426';
  rr(c, x - 8, y - 8, w + 16, h + 16, 4); c.fill();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1d2b4d'); sky.addColorStop(1, '#3d3350');
  c.fillStyle = sky;
  c.fillRect(x, y, w, h);
  drawSymbol(c, 'moon', x + 36, y + 44, 17, '#e9eef7');
  drawSymbol(c, 'star', x + 80, y + 36, 13, '#e8b34b');
  drawSymbol(c, 'key', x + 122, y + 46, 15, '#d8c58f');
  c.fillStyle = '#141b2c';
  c.beginPath();
  c.moveTo(x, y + h); c.lineTo(x + 44, y + 84); c.lineTo(x + 88, y + 104);
  c.lineTo(x + 122, y + 88); c.lineTo(x + w, y + h);
  c.closePath(); c.fill();
  text(c, 'Moon wakes · Star watches · Key leaves', x + w / 2, y + h + 24, 13.5, DIM, 'center');
}

function drawDesk(c, s, now) {
  const x = 522, y = 452;
  // lamp glow
  const flicker = 0.9 + Math.sin(now / 90) * 0.03 + Math.sin(now / 37) * 0.02;
  const glow = c.createRadialGradient(x + 52, y - 66, 6, x + 52, y - 66, 190 * flicker);
  glow.addColorStop(0, 'rgba(255,196,96,0.34)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  c.fillStyle = glow;
  c.fillRect(x - 160, y - 270, 430, 380);
  // desk body
  c.fillStyle = '#4a3520';
  rr(c, x, y, 310, 96, 6); c.fill();
  c.fillStyle = '#5d4429';
  c.fillRect(x - 8, y - 12, 326, 16);
  // drawer
  const dy = s.drawerOpen ? 26 : 0;
  c.fillStyle = '#3a2a18';
  rr(c, x + 150, y + 16 + dy, 140, 62, 4); c.fill();
  c.strokeStyle = '#6d5426'; c.lineWidth = 2;
  rr(c, x + 150, y + 16 + dy, 140, 62, 4); c.stroke();
  c.fillStyle = '#c8a15a';
  c.beginPath(); c.arc(x + 220, y + 47 + dy, 6, 0, Math.PI * 2); c.fill();
  if (s.drawerOpen && !s.inventory.includes('oil')) {
    // oil can peeking out of the open drawer
    c.fillStyle = '#7a8b99';
    rr(c, x + 196, y - 6, 30, 34, 5); c.fill();
    c.beginPath();
    c.moveTo(x + 226, y + 2); c.lineTo(x + 248, y - 16); c.lineTo(x + 252, y - 10); c.lineTo(x + 228, y + 10);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(232,179,75,0.9)';
    c.setLineDash([5, 5]); c.lineWidth = 2;
    rr(c, x + 188, y - 24, 74, 60, 10); c.stroke();
    c.setLineDash([]);
  }
  // papers, mug, plant on top
  c.fillStyle = '#e6dcc2';
  c.save(); c.translate(x + 150, y - 16); c.rotate(-0.06); c.fillRect(-42, -6, 84, 12); c.restore();
  c.fillStyle = '#8c3b3b';
  rr(c, x + 248, y - 38, 26, 28, 4); c.fill();
  c.strokeStyle = '#8c3b3b'; c.lineWidth = 4;
  c.beginPath(); c.arc(x + 280, y - 24, 8, -1.2, 1.2); c.stroke();
  // lamp
  c.strokeStyle = '#2c2c34'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 52, y - 12); c.lineTo(x + 52, y - 58); c.stroke();
  c.fillStyle = '#2e5e4e';
  c.beginPath();
  c.moveTo(x + 22, y - 58); c.lineTo(x + 82, y - 58); c.lineTo(x + 68, y - 92); c.lineTo(x + 36, y - 92);
  c.closePath(); c.fill();
  c.fillStyle = '#ffd98a';
  c.beginPath(); c.ellipse(x + 52, y - 57, 28, 6, 0, 0, Math.PI * 2); c.fill();
  // chair silhouette
  c.fillStyle = '#241a10';
  rr(c, x + 96, y + 58, 84, 14, 6); c.fill();
  c.fillRect(x + 104, y + 72, 10, 52);
  c.fillRect(x + 162, y + 72, 10, 52);
}

function drawVent(c, s) {
  const x = 908, y = 330, w = 64, h = 80;
  c.fillStyle = '#10141f';
  rr(c, x, y, w, h, 4); c.fill();
  if (!s.ventOpen) {
    c.fillStyle = '#5a6474';
    rr(c, x, y, w, h, 4); c.fill();
    c.fillStyle = '#39414f';
    for (let i = 0; i < 5; i++) c.fillRect(x + 8, y + 12 + i * 14, w - 16, 6);
    c.fillStyle = '#c9ced6';
    for (const [sx, sy] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
      c.beginPath(); c.arc(sx, sy, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#39414f'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(sx - 3, sy); c.lineTo(sx + 3, sy); c.stroke();
    }
  } else {
    c.strokeStyle = '#5a6474'; c.lineWidth = 3;
    rr(c, x, y, w, h, 4); c.stroke();
    if (!s.inventory.includes('brassKey')) {
      drawSymbol(c, 'key', x + w / 2, y + h / 2, 17, '#e8b34b');
      c.strokeStyle = 'rgba(232,179,75,0.9)';
      c.setLineDash([5, 5]); c.lineWidth = 2;
      rr(c, x - 6, y + 14, w + 12, 52, 10); c.stroke();
      c.setLineDash([]);
    }
  }
}

function drawDoor(c, s, now) {
  const x = 1006, y = 104, w = 184, h = 448;
  c.fillStyle = '#241a10';
  rr(c, x - 10, y - 10, w + 20, h + 10, 8); c.fill();
  if (s.escaped) {
    const light = c.createLinearGradient(x, y, x + w, y);
    light.addColorStop(0, '#ffe9b0'); light.addColorStop(1, '#fff7dd');
    c.fillStyle = light;
    c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(255,220,140,0.35)';
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w + 60, 664); c.lineTo(x - 150, 664);
    c.closePath(); c.fill();
    // door swung open toward the viewer
    c.fillStyle = '#4a3520';
    c.beginPath();
    c.moveTo(x, y); c.lineTo(x - 92, y + 44); c.lineTo(x - 92, y + h - 30); c.lineTo(x, y + h);
    c.closePath(); c.fill();
    c.strokeStyle = '#2c2013'; c.lineWidth = 3; c.stroke();
    text(c, 'morning', x + w / 2, y + 120, 22, '#8a6d3b', 'center', '400');
    return;
  }
  const wood = c.createLinearGradient(x, y, x + w, y);
  wood.addColorStop(0, '#543e26'); wood.addColorStop(0.5, '#63492c'); wood.addColorStop(1, '#4a3520');
  c.fillStyle = wood;
  c.fillRect(x, y, w, h);
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    c.beginPath(); c.moveTo(x + i * (w / 4), y); c.lineTo(x + i * (w / 4), y + h); c.stroke();
  }
  for (const py of [y + 34, y + 236]) {
    c.strokeStyle = '#3a2a18'; c.lineWidth = 5;
    rr(c, x + 22, py, w - 44, 150, 6); c.stroke();
  }
  // handle
  c.fillStyle = '#c8a15a';
  c.beginPath(); c.arc(x + 30, y + 262, 10, 0, Math.PI * 2); c.fill();
  c.fillRect(x + 30, y + 258, 34, 8);
  // padlock on a hasp (lock 2)
  const px = x + 44, py = y + 252;
  c.fillStyle = '#39414f';
  rr(c, px - 6, py - 26, 56, 16, 4); c.fill();
  if (!s.padlockOpen) {
    c.strokeStyle = '#aeb6c2'; c.lineWidth = 8;
    c.beginPath(); c.arc(px + 22, py + 6, 17, Math.PI, 0); c.stroke();
    c.fillStyle = '#8a6d3b';
    rr(c, px, py + 2, 44, 42, 7); c.fill();
    c.fillStyle = '#141922';
    c.beginPath(); c.arc(px + 22, py + 20, 6, 0, Math.PI * 2); c.fill();
    c.fillRect(px + 19, py + 20, 6, 12);
  } else {
    c.save();
    c.translate(px + 22, py + 30); c.rotate(0.7);
    c.strokeStyle = '#aeb6c2'; c.lineWidth = 8;
    c.beginPath(); c.arc(0, -24, 17, Math.PI * 1.15, Math.PI * 2.1); c.stroke();
    c.fillStyle = '#8a6d3b';
    rr(c, -22, -28, 44, 42, 7); c.fill();
    c.restore();
  }
  text(c, s.padlockOpen ? 'OPEN' : 'LOCK 2', px + 22, py + 62, 13, s.padlockOpen ? '#7fc98b' : DIM, 'center', '700');
  // dial lock plate (lock 3): three symbol wheels
  const dx = x + 108, dy = y + 206;
  c.fillStyle = '#1c2230';
  rr(c, dx - 8, dy - 34, 84, 128, 10); c.fill();
  c.strokeStyle = s.dialOpen ? '#5da46a' : '#c8a15a'; c.lineWidth = 2;
  rr(c, dx - 8, dy - 34, 84, 128, 10); c.stroke();
  text(c, s.dialOpen ? 'OPEN' : 'LOCK 3', dx + 34, dy - 18, 13, s.dialOpen ? '#7fc98b' : DIM, 'center', '700');
  s.dials.forEach((v, i) => {
    const cy = dy + 16 + i * 34;
    c.fillStyle = '#2c3448';
    c.beginPath(); c.arc(dx + 34, cy, 15, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#59637a'; c.lineWidth = 2;
    c.beginPath(); c.arc(dx + 34, cy, 15, 0, Math.PI * 2); c.stroke();
    drawSymbol(c, DIAL_SYMBOLS[v], dx + 34, cy, 9, s.dialOpen ? '#7fc98b' : '#e8dfc8');
  });
  if (!s.dialOiled && !s.dialOpen) text(c, 'rusted', dx + 34, dy + 106, 12, '#b08968', 'center');
  void now;
}

function drawTopBar(c, s, now) {
  c.fillStyle = 'rgba(10,13,20,0.92)';
  c.fillRect(0, 0, W, 62);
  c.fillStyle = '#c8a15a';
  c.fillRect(0, 62, W, 2);
  drawSymbol(c, 'bell', 40, 31, 15, '#e8b34b');
  text(c, 'THE NINTH BELL', 68, 24, 21, INK, 'left', '700');
  text(c, 'one room · three locks · everything in plain sight', 68, 46, 13, DIM);
  const secs = Math.floor(((s.finishedAt || now) - s.startedAt) / 1000);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  text(c, `${mm}:${ss}`, 1010, 31, 22, INK, 'center', '700', 'ui-monospace, monospace');
  const locks = [s.cabinetOpen, s.padlockOpen, s.dialOpen].filter(Boolean).length;
  text(c, `locks open ${locks}/3`, 1010, 50, 12, DIM, 'center');
  // hint button: wakes only after a stall
  const ready = now >= hintReadyAt(s) && !s.escaped;
  c.fillStyle = ready ? '#6d5426' : '#232a3c';
  rr(c, 1128, 14, 132, 40, 8); c.fill();
  c.strokeStyle = ready ? '#e8b34b' : '#39445c'; c.lineWidth = 2;
  rr(c, 1128, 14, 132, 40, 8); c.stroke();
  if (ready) text(c, 'Hint  (H)', 1194, 34, 16, '#ffe9b0', 'center', '700');
  else {
    const wait = Math.max(0, Math.ceil((hintReadyAt(s) - now) / 1000));
    text(c, s.escaped ? 'Escaped' : `Hint in ${wait}s`, 1194, 34, 15, DIM, 'center');
  }
}

function drawInventory(c, s) {
  c.fillStyle = 'rgba(10,13,20,0.95)';
  c.fillRect(0, 664, W, 56);
  c.fillStyle = '#c8a15a';
  c.fillRect(0, 664, W, 2);
  text(c, 'INVENTORY', 24, 692, 13, DIM, 'left', '700');
  if (s.inventory.length === 0) {
    text(c, 'empty pockets. Click the room; take what it offers.', 130, 692, 15, DIM);
  }
  s.inventory.forEach((id, i) => {
    const x = 140 + i * 196;
    const sel = s.selected === id;
    c.fillStyle = sel ? '#6d5426' : '#232a3c';
    rr(c, x, 674, 184, 36, 8); c.fill();
    c.strokeStyle = sel ? '#e8b34b' : '#39445c'; c.lineWidth = 2;
    rr(c, x, 674, 184, 36, 8); c.stroke();
    drawItemIcon(c, id, x + 24, 692);
    text(c, `${i + 1}  ${ITEMS[id].name}`, x + 48, 692, 15, sel ? '#ffe9b0' : INK, 'left', sel ? '700' : '400');
  });
  if (s.selected) text(c, 'now click where to use it', 1248, 692, 14, '#e8b34b', 'right');
}

export function drawItemIcon(c, id, x, y) {
  if (id === 'screwdriver') {
    c.save(); c.translate(x, y); c.rotate(-0.6);
    c.fillStyle = '#b33a3a'; rr(c, -14, -5, 16, 10, 4); c.fill();
    c.fillStyle = '#c9ced6'; c.fillRect(2, -2, 16, 4);
    c.restore();
  } else if (id === 'oil') {
    c.fillStyle = '#7a8b99';
    rr(c, x - 8, y - 6, 16, 18, 3); c.fill();
    c.beginPath(); c.moveTo(x + 8, y - 4); c.lineTo(x + 18, y - 14); c.lineTo(x + 20, y - 10); c.lineTo(x + 9, y + 2);
    c.closePath(); c.fill();
  } else {
    drawSymbol(c, 'key', x, y, 12, '#e8b34b');
  }
}

function drawMessage(c, s, now) {
  const age = now - s.messageAt;
  if (!s.message || age > 9000) return;
  c.font = '400 17px Georgia, serif';
  const w = Math.min(920, c.measureText(s.message).width + 44);
  c.fillStyle = 'rgba(12,15,24,0.88)';
  rr(c, (W - w) / 2, 616, w, 40, 10); c.fill();
  c.strokeStyle = 'rgba(200,161,90,0.6)'; c.lineWidth = 1.5;
  rr(c, (W - w) / 2, 616, w, 40, 10); c.stroke();
  text(c, s.message, W / 2, 637, 17, INK, 'center');
}

function drawHighlight(c, s) {
  const id = s.hoverId || (s.focusIndex >= 0 ? HOTSPOTS[s.focusIndex].id : null);
  if (!id || s.panel || s.escaped) return;
  const spot = HOTSPOTS.find((h) => h.id === id);
  if (!spot) return;
  c.strokeStyle = 'rgba(232,179,75,0.85)';
  c.lineWidth = 2;
  c.setLineDash([7, 6]);
  rr(c, spot.x, spot.y, spot.w, spot.h, 12); c.stroke();
  c.setLineDash([]);
  c.font = '700 14px Georgia, serif';
  const w = c.measureText(spot.label).width + 24;
  const lx = Math.min(Math.max(spot.x + spot.w / 2 - w / 2, 8), W - w - 8);
  const ly = Math.max(70, spot.y - 34);
  c.fillStyle = 'rgba(12,15,24,0.92)';
  rr(c, lx, ly, w, 26, 7); c.fill();
  text(c, spot.label, lx + w / 2, ly + 14, 14, '#ffe9b0', 'center', '700');
}

export function drawScene(c, s, now) {
  drawRoomShell(c, now);
  drawWindow(c, now);
  drawCabinet(c, s);
  drawClockAndCalendar(c);
  drawPainting(c);
  drawDesk(c, s, now);
  drawVent(c, s);
  drawDoor(c, s, now);
  // plant in the corner
  c.fillStyle = '#6d3b47';
  c.beginPath();
  c.moveTo(150, 560); c.lineTo(196, 560); c.lineTo(188, 606); c.lineTo(158, 606);
  c.closePath(); c.fill();
  c.strokeStyle = '#3f6b4a'; c.lineWidth = 5; c.lineCap = 'round';
  for (const [dx, dy] of [[-26, -52], [-8, -70], [12, -64], [28, -44], [0, -84]]) {
    c.beginPath();
    c.moveTo(173, 562);
    c.quadraticCurveTo(173 + dx * 0.4, 562 + dy * 0.6, 173 + dx, 562 + dy);
    c.stroke();
  }
  drawHighlight(c, s);
  drawTopBar(c, s, now);
  drawMessage(c, s, now);
  drawInventory(c, s);
}
