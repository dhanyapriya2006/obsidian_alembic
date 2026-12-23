# OBSIDIAN ALEMBIC

A dark-fantasy 2D HTML5 Canvas arcade puzzle-platformer set in a volcanic glass quarry.

- **Play online (GitHub Pages):** `https://dhanyapriya2006.github.io/obsidian_alembic/`
- **Repository:** `https://github.com/dhanyapriya2006/obsidian_alembic.git`
- **Author:** `dhanyapriya2006` (`dhanyasaravanan28@gmail.com`)

## Features

- **Volcanic Glass Quarry Aesthetic:** Faceted dark obsidian platforms, glowing bubbling lava pools, drifting cyan/purple/orange vapor plumes, floating embers, animated polarity blocks, and ornate brass-and-glass alchemy flasks.
- **Polarity Bridge Mechanics:**
  - Click spawners to conjure positive `(+)` and negative `(−)` rune blocks.
  - Drag blocks into glowing bridge sockets.
  - **Opposite polarities (`+` ═ `−`) connect** into stable crystalline bridges you can walk across.
  - **Same polarities (`+` ⚡ `+` / `−` ⚡ `−`) repel** with lightning sparks and eject the block.
- **Thermal Alembic Management:** Flask temperature rises continuously (faster in Level 2). Click the alembic (or press `E`) to vent steam and cool it, or collect hovering Cryo coolant crystals. If temperature hits **120°C**, the flask overheats and you lose!
- **Two Fully Playable Levels:**
  - **Level 1 — Beginner:** Single-lane obsidian quarry with guided world-space instructions, starter blocks, slow pyro hazard, and 1 Cyan vapor target.
  - **Level 2 — Advanced:** Split-lane volcanic quarry with 2 simultaneous elixir targets (Purple & Orange), shattering glass platforms, moving pyro orbs, cryo stations, and faster overheating.
- **Zero External Dependencies:** Pure HTML5, CSS3, Vanilla JavaScript, Canvas 2D, and procedural Web Audio API sound effects. Ready for GitHub Pages with no build step.
- **Responsive Desktop & Mobile:** 16:9 adaptive stage with touch controls on coarse-pointer / narrow screens.

## Controls

| Action | Input |
| :--- | :--- |
| Move Left / Right | `A` / `D` or `←` / `→` (touch arrows on mobile) |
| Jump | `Space` / `W` / `↑` (coyote time & jump buffering) |
| Spawn & Drag Blocks | Left-click spawners and polarity blocks |
| Vent Alembic Heat | Left-click the Alembic or press `E` |
| Restart Level | `R` |
| Pause / Resume | `ESC` |

## 20-Phase Build Architecture

| Phase | Milestone |
| :---: | :--- |
| 01 | Repository initialization, `.gitignore`, `.nojekyll`, README scaffold |
| 02 | Responsive HTML5 Canvas shell, HUD, controls bar, and all 5 game-state overlays |
| 03 | Dark fantasy obsidian CSS theme, heat meter, animations, and responsive mobile UI |
| 04 | Core physics, polarity, thermal, and color palette configuration (`js/config.js`) |
| 05 | Math, AABB/circle collision, rounding, and time/heat helpers (`js/utils.js`) |
| 06 | Procedural Web Audio API synthesizer & full arcade SFX (`js/audio.js`) |
| 07 | Unified keyboard, mouse pointer drag, and touch input (`js/input.js`) |
| 08 | Particle engine, bursts, steam vents, glass shards, and popups (`js/particles.js`) |
| 09 | Layered volcanic quarry parallax background & vapor plumes (`js/background.js`) |
| 10 | Obsidian & shattering/reforming glass platforms (`js/entities/platform.js`) |
| 11 | Animated lava pools, moving pyro orbs, and cryo coolant nodes (`js/entities/hazard.js`) |
| 12 | Polarity blocks, recessed sockets, and block spawners (`js/entities/block.js`) |
| 13 | Opposite-polarity bridge formation & same-polarity repulsion (`js/entities/bridge.js`) |
| 14 | Magical vapor flasks & interactive condensing alembic machine (`js/entities/alembic.js`) |
| 15 | Alchemist player physics, coyote time, jump buffer, & animation (`js/entities/player.js`) |
| 16 | Level 1 — Beginner single-lane quarry with tutorials (`js/levels/level1.js`) |
| 17 | Level 2 — Advanced split-lane quarry with shattering glass (`js/levels/level2.js`) |
| 18 | Layered Canvas 2D renderer, snap lines, HUD & overlay controller (`js/renderer.js`, `js/ui.js`) |
| 19 | Main game loop, drag-drop bridge engine, hazards, & state machine (`js/game.js`) |
| 20 | Polish, diegetic vent cooldown ring, best-time persistence, verification & push |

## Running Locally

Open `index.html` directly in any modern browser — no server or bundler required.
