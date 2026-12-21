// The Ninth Bell: game state, items, locks and the clue chain.
// Chain: stopped clock (4:17) -> cabinet keypad -> screwdriver -> vent -> brass key
//        desk drawer -> oil can -> rusted dial lock (Moon, Star, Key from the painting)
//        brass key -> padlock. Both door locks open -> escape.

export const CABINET_CODE = '0417';
export const DIAL_SYMBOLS = ['moon', 'star', 'key', 'bell', 'eye'];
export const DIAL_TARGET = [0, 1, 2]; // Moon wakes, Star watches, Key leaves.

export const ITEMS = {
  screwdriver: { name: 'Screwdriver', blurb: 'Flat head, worn grip. Fits the vent screws.' },
  oil: { name: 'Oil can', blurb: 'A few drops left. Enough for one rusted mechanism.' },
  brassKey: { name: 'Brass key', blurb: 'Heavy, warm from the vent. It matches the padlock.' },
};

export function createState(now) {
  return {
    startedAt: now,
    finishedAt: 0,
    inventory: [],
    selected: null,
    panel: null, // 'keypad' | 'clock' | 'painting' | 'dial' | 'help'
    codeEntry: '',
    codeShake: 0,
    cabinetOpen: false,
    drawerOpen: false,
    ventOpen: false,
    padlockOpen: false,
    dialOiled: false,
    dialOpen: false,
    dials: [3, 4, 3],
    escaped: false,
    message: 'The door has two locks. The room has kept its secrets in plain sight.',
    messageAt: now,
    lastProgressAt: now,
    hintsUsed: 0,
    clicks: 0,
    focusIndex: -1,
    hoverId: null,
    toast: null,
  };
}

export function progressStage(s) {
  if (s.escaped) return 7;
  if (s.padlockOpen && s.dialOpen) return 6;
  if (s.inventory.includes('brassKey') || s.padlockOpen) return 5;
  if (s.ventOpen) return 4;
  if (s.inventory.includes('screwdriver')) return 3;
  if (s.cabinetOpen) return 2;
  return 1;
}

export const HINTS = [
  'The clock stopped at a moment somebody circled on the calendar. Four digits.',
  'Take what the cabinet kept. Flat heads open flat screws.',
  'Something glints behind the vent grille. Select the screwdriver, then click the vent.',
  'The dial lock is rusted stiff. A desk drawer might hold oil.',
  'Oil the dials, then read the painting: Moon wakes, Star watches, Key leaves.',
  'Both locks are open. The handle is waiting.',
  'You are out. Press R to play again.',
];

export function hintReadyAt(s) {
  return s.lastProgressAt + 40000; // a hint only once the room has stalled
}
