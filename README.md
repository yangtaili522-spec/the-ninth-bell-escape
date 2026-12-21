# The Ninth Bell

A one-room escape game in a single frame. Three locks, every clue in plain sight:

1. **Cabinet keypad** — the clock stopped at a moment somebody circled on the calendar.
2. **Padlock** — its brass key glints behind a screwed-shut vent; the cabinet holds the screwdriver.
3. **Symbol dial lock** — rusted stiff (a desk drawer holds oil), then Moon wakes, Star watches, Key leaves, as the painting says.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```
node serve.ts   # http://localhost:8080
```

Static files only, no build step, no network requests. All art is canvas shapes and all sound is synthesized with WebAudio.

- **Mouse:** click objects to examine and take; select an inventory item, then click where to use it.
- **Keyboard:** Tab / arrows cycle hotspots, Enter interacts, 1–3 select items, digits work the keypad, arrows turn the dials, H asks for a hint once you are stuck, Esc steps back, R restarts after escaping.

## Layout

- `game/src/state.js` — state, items, locks, hint chain
- `game/src/render.js` — the room, inventory, hotspots
- `game/src/panels.js` — keypad, clock, painting, dial and ending close-ups
- `game/src/audio.js` — synthesized clicks, clunks and the bell
- `game/src/main.js` — input and puzzle logic
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — real renders of the game, cover first
