// The Ninth Bell: input, puzzle logic and the frame loop.
// Mouse: click objects, select an inventory item then click its target.
// Keyboard: Tab/arrows cycle hotspots, Enter interacts, 1-3 select items,
// digits work the keypad, arrows turn the dials, H hints, Esc steps back, R restarts.

import { CABINET_CODE, DIAL_TARGET, HINTS, ITEMS, createState, hintReadyAt, progressStage } from './state.js';
import { HOTSPOTS, W, H, drawScene } from './render.js';
import { drawPanel, keypadKeys, dialWheels } from './panels.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

let state = createState(performance.now());
let dialFocus = 0;

function say(message, progress = false) {
  state.message = message;
  state.messageAt = performance.now();
  if (progress) state.lastProgressAt = performance.now();
  status.textContent = message;
}

function take(item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  state.selected = item;
  sfx.pickup();
  say(`Taken: ${ITEMS[item].name}. ${ITEMS[item].blurb}`, true);
}

function maybeEscape() {
  if (state.padlockOpen && state.dialOpen && !state.escaped) {
    say('Both door locks are open. Click the door handle.', true);
  }
}

function interact(id) {
  const s = state;
  if (s.escaped) return;
  s.clicks++;
  switch (id) {
    case 'hint': {
      const now = performance.now();
      if (now < hintReadyAt(s)) {
        say('Give the room a little longer. A hint wakes once you are truly stuck.');
        sfx.click();
      } else {
        s.hintsUsed++;
        s.lastProgressAt = now;
        say(`Hint: ${HINTS[progressStage(s) - 1]}`);
        sfx.bell();
      }
      return;
    }
    case 'window':
      say('Barred, and three floors up. The moon is not an exit.');
      sfx.click();
      return;
    case 'clock':
      s.panel = 'clock';
      sfx.click();
      return;
    case 'painting':
      s.panel = 'painting';
      sfx.click();
      return;
    case 'cabinet':
      if (!s.cabinetOpen) { s.panel = 'keypad'; s.codeEntry = ''; sfx.click(); }
      else if (!s.inventory.includes('screwdriver')) take('screwdriver');
      else { say('Jars, books, and the smell of camphor. Nothing else you need.'); sfx.click(); }
      return;
    case 'desk':
      if (!s.drawerOpen) {
        s.drawerOpen = true;
        sfx.drawer();
        say('The drawer sticks, then gives. Something metal rolls inside.', true);
      } else if (!s.inventory.includes('oil')) take('oil');
      else { say('Bills, string, a dead pen. The drawer has given its best.'); sfx.click(); }
      return;
    case 'vent':
      if (!s.ventOpen) {
        if (s.selected === 'screwdriver') {
          s.ventOpen = true;
          s.selected = null;
          sfx.unlock();
          say('Four screws, one held breath. Something brass glints inside.', true);
        } else if (s.inventory.includes('screwdriver')) {
          say('Flat-head screws. Select the screwdriver (key 1), then click the vent.');
          sfx.click();
        } else {
          say('A vent grille, screwed shut. You need a flat-head screwdriver.');
          sfx.click();
        }
      } else if (!s.inventory.includes('brassKey')) take('brassKey');
      else { say('Dust, and a spider who has seen things.'); sfx.click(); }
      return;
    case 'padlock':
      if (s.padlockOpen) { say('Lock 2 hangs open, defeated and shiny.'); sfx.click(); return; }
      if (s.selected === 'brassKey') {
        s.padlockOpen = true;
        s.selected = null;
        sfx.unlock();
        say('The brass key turns like it was cut yesterday. Lock 2 is open.', true);
        maybeEscape();
      } else if (s.inventory.includes('brassKey')) {
        say('Select the brass key in your inventory, then click the padlock.');
        sfx.click();
      } else {
        say('A brass padlock, Lock 2. Its key is somewhere in this room.');
        sfx.click();
      }
      return;
    case 'dial':
      if (s.dialOpen) { say('Lock 3 stands open: Moon, Star, Key.'); sfx.click(); return; }
      if (!s.dialOiled && s.selected === 'oil') {
        s.dialOiled = true;
        s.selected = null;
        sfx.unlock();
        say('Three drops of oil. The wheels sigh and turn freely now.', true);
        s.panel = 'dial';
        return;
      }
      if (!s.dialOiled && s.inventory.includes('oil')) {
        say('Rusted stiff. Select the oil can, then click the dial lock.');
        sfx.click();
        return;
      }
      s.panel = 'dial';
      sfx.click();
      return;
    case 'door':
      if (s.padlockOpen && s.dialOpen) {
        s.escaped = true;
        s.finishedAt = performance.now();
        s.panel = null;
        sfx.creak();
        setTimeout(() => sfx.bell(), 350);
        say('Morning. You escaped The Ninth Bell.', true);
      } else {
        const left = [!s.padlockOpen && 'the padlock', !s.dialOpen && 'the dial lock'].filter(Boolean).join(' and ');
        say(`Locked fast. Still holding: ${left}.`);
        sfx.denied();
      }
      return;
    default:
      sfx.click();
  }
}

function pressKeypad(label) {
  const s = state;
  if (label === 'C') { s.codeEntry = ''; sfx.keypad(); return; }
  if (label === '↵') { submitCode(); return; }
  if (s.codeEntry.length < 4) {
    s.codeEntry += label;
    sfx.keypad();
    if (s.codeEntry.length === 4) setTimeout(submitCode, 180);
  }
}

function submitCode() {
  const s = state;
  if (s.cabinetOpen || s.panel !== 'keypad') return;
  if (s.codeEntry === CABINET_CODE) {
    s.cabinetOpen = true;
    s.panel = null;
    s.codeEntry = '';
    sfx.unlock();
    say('4:17 on the 17th. The cabinet clicks open — Lock 1 defeated. Take the screwdriver.', true);
  } else if (s.codeEntry.length === 4) {
    s.codeShake = performance.now() + 450;
    s.codeEntry = '';
    sfx.denied();
    say('Wrong. The keypad blinks red. A date, kept in plain sight…');
  }
}

function turnDial(index) {
  const s = state;
  if (s.dialOpen) return;
  if (!s.dialOiled) {
    sfx.denied();
    say('The wheel will not budge. Rust. It needs oil first.');
    return;
  }
  s.dials[index] = (s.dials[index] + 1) % 5;
  sfx.dial();
  if (s.dials.every((v, i) => v === DIAL_TARGET[i])) {
    s.dialOpen = true;
    sfx.unlock();
    say('Moon wakes, Star watches, Key leaves. Lock 3 springs open.', true);
    setTimeout(() => { if (state.panel === 'dial') state.panel = null; maybeEscape(); }, 900);
  }
}

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return {
    x: (event.clientX - rect.left - ox) / scale,
    y: (event.clientY - rect.top - oy) / scale,
  };
}

function hit(list, p) {
  return list.find((h) => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  const spot = state.panel || state.escaped ? null : hit(HOTSPOTS, p);
  state.hoverId = spot ? spot.id : null;
  canvas.style.cursor = spot || state.panel ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  const s = state;
  if (s.escaped) {
    if (p.x >= 520 && p.x <= 760 && p.y >= 472 && p.y <= 524) restart();
    return;
  }
  if (s.panel) {
    if (p.x >= 848 && p.x <= 884 && p.y >= 124 && p.y <= 160) { s.panel = null; sfx.click(); return; }
    if (s.panel === 'keypad') {
      const key = hit(keypadKeys(), p);
      if (key) pressKeypad(key.label);
      return;
    }
    if (s.panel === 'dial') {
      const wheel = dialWheels().find((w) => Math.hypot(p.x - w.x, p.y - w.y) <= w.r + 8);
      if (wheel) { dialFocus = wheel.index; turnDial(wheel.index); }
      return;
    }
    return;
  }
  // inventory slots
  if (p.y >= 664) {
    s.inventory.forEach((id, i) => {
      const x = 140 + i * 196;
      if (p.x >= x && p.x <= x + 184 && p.y >= 674 && p.y <= 710) {
        s.selected = s.selected === id ? null : id;
        say(`${ITEMS[id].name}. ${ITEMS[id].blurb}`);
        sfx.click();
      }
    });
    return;
  }
  const spot = hit(HOTSPOTS, p);
  if (spot) interact(spot.id);
});

function restart() {
  state = createState(performance.now());
  dialFocus = 0;
  say('The door clicks shut behind you. Again — but smarter.');
  sfx.click();
}

window.addEventListener('keydown', (event) => {
  const s = state;
  const key = event.key;
  if (key === 'r' || key === 'R') { if (s.escaped) restart(); return; }
  if (key === 'Escape') { s.panel = null; return; }
  if (s.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypad(key);
    else if (key === 'Backspace') { s.codeEntry = s.codeEntry.slice(0, -1); sfx.keypad(); }
    else if (key === 'Enter') submitCode();
    event.preventDefault();
    return;
  }
  if (s.panel === 'dial') {
    if (key === 'ArrowLeft') dialFocus = (dialFocus + 2) % 3;
    else if (key === 'ArrowRight') dialFocus = (dialFocus + 1) % 3;
    else if (key === 'ArrowUp' || key === 'Enter' || key === ' ') turnDial(dialFocus);
    event.preventDefault();
    return;
  }
  if (s.panel) return;
  if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') {
    s.focusIndex = (s.focusIndex + 1) % HOTSPOTS.length;
    event.preventDefault();
  } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
    s.focusIndex = (s.focusIndex - 1 + HOTSPOTS.length) % HOTSPOTS.length;
    event.preventDefault();
  } else if (key === 'Enter' || key === ' ') {
    if (s.focusIndex >= 0) interact(HOTSPOTS[s.focusIndex].id);
    event.preventDefault();
  } else if (key >= '1' && key <= '3') {
    const id = s.inventory[Number(key) - 1];
    if (id) { s.selected = s.selected === id ? null : id; say(`${ITEMS[id].name} ${s.selected ? 'in hand' : 'put away'}.`); sfx.click(); }
  } else if (key === 'h' || key === 'H') {
    interact('hint');
  }
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function frame(now) {
  const scale = Math.min(canvas.width / W, canvas.height / H);
  const ox = (canvas.width - W * scale) / 2;
  const oy = (canvas.height - H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  drawScene(ctx, state, now);
  drawPanel(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
status.textContent = state.message;
