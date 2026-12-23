/* ============================================================================
   OBSIDIAN ALEMBIC — Main Game Engine, Physics Loop & State Machine
   ============================================================================ */

window.OA = window.OA || {};

OA.Game = {
  canvas: null,
  ctx: null,
  state: OA.CONFIG.STATES.MENU,
  time: 0,
  lastFrameTime: 0,
  rafId: null,

  // Progression & Stats
  levelIndex: 0,
  levelDef: null,
  lives: OA.CONFIG.MAX_LIVES,
  heat: OA.CONFIG.HEAT_START,
  peakHeat: OA.CONFIG.HEAT_START,
  ventCooldown: 0,
  heatWarnCooldown: 0,
  levelTime: 0,
  totalRunTime: 0,
  bridgesBuilt: 0,
  totalBridgesBuilt: 0,
  nextBlockUid: 1,
  bestTimes: {},

  // Screen shake
  shakeTimer: 0,
  shakePower: 0,

  // Entities
  player: null,
  alembic: null,
  platforms: [],
  lavaPools: [],
  hazards: [],
  cryoNodes: [],
  spawners: [],
  blocks: [],
  sockets: [],
  bridges: [],
  vapors: [],
  draggedBlock: null,

  init() {
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    OA.Background.init();
    OA.Input.init(this.canvas);
    OA.UI.init(this);
    this._loadBestTimes();

    // Wire Input Callbacks
    OA.Input.callbacks.onPauseToggle = () => {
      if (this.state === OA.CONFIG.STATES.PLAYING || this.state === OA.CONFIG.STATES.PAUSED) {
        this.togglePause();
      }
    };
    OA.Input.callbacks.onRestart = () => {
      if (
        this.state === OA.CONFIG.STATES.PLAYING ||
        this.state === OA.CONFIG.STATES.PAUSED ||
        this.state === OA.CONFIG.STATES.GAME_OVER
      ) {
        this.restartLevel();
      }
    };
    OA.Input.callbacks.onVentPress = () => {
      if (this.state === OA.CONFIG.STATES.PLAYING) {
        this.ventAlembic();
      }
    };
    OA.Input.callbacks.onPointerDown = (x, y) => this.handlePointerDown(x, y);
    OA.Input.callbacks.onPointerMove = (x, y) => this.handlePointerMove(x, y);
    OA.Input.callbacks.onPointerUp = (x, y) => this.handlePointerUp(x, y);

    // Load Level 1 behind Main Menu as live animated backdrop
    this.loadLevel(0, false);
    this.setState(OA.CONFIG.STATES.MENU);

    this.lastFrameTime = performance.now();
    this.loop(this.lastFrameTime);
  },

  setState(newState) {
    this.state = newState;
    OA.UI.setState(newState);
  },

  showMenu() {
    this.draggedBlock = null;
    this.loadLevel(0, false);
    this.setState(OA.CONFIG.STATES.MENU);
  },

  startNewGame(levelIdx = 0) {
    this.totalRunTime = 0;
    this.totalBridgesBuilt = 0;
    this.lives = OA.CONFIG.MAX_LIVES;
    this.loadLevel(levelIdx, true);
    this.setState(OA.CONFIG.STATES.PLAYING);
  },

  restartLevel() {
    this.lives = OA.CONFIG.MAX_LIVES;
    this.loadLevel(this.levelIndex, true);
    this.setState(OA.CONFIG.STATES.PLAYING);
  },

  nextLevel() {
    if (this.levelIndex + 1 < OA.Levels.length) {
      this.loadLevel(this.levelIndex + 1, true);
      this.setState(OA.CONFIG.STATES.PLAYING);
    } else {
      this.setState(OA.CONFIG.STATES.VICTORY);
    }
  },

  togglePause() {
    if (this.state === OA.CONFIG.STATES.PLAYING) {
      this.draggedBlock = null;
      this.setState(OA.CONFIG.STATES.PAUSED);
    } else if (this.state === OA.CONFIG.STATES.PAUSED) {
      this.setState(OA.CONFIG.STATES.PLAYING);
    }
  },

  loadLevel(index, clearFX = true) {
    this.levelIndex = index;
    const def = OA.Levels[index];
    this.levelDef = def;

    this.heat = OA.CONFIG.HEAT_START;
    this.peakHeat = OA.CONFIG.HEAT_START;
    this.ventCooldown = 0;
    this.heatWarnCooldown = 0;
    this.levelTime = 0;
    this.bridgesBuilt = 0;
    this.draggedBlock = null;
    this.nextBlockUid = 1;

    if (clearFX) OA.Particles.clear();

    this.platforms = def.platforms.map((p) => new OA.Platform(p));
    this.lavaPools = def.lavaPools.map((l) => new OA.LavaPool(l));
    this.hazards = def.hazards.map((h) => new OA.HazardOrb(h));
    this.cryoNodes = def.cryoNodes.map((c) => new OA.CryoNode(c));
    this.spawners = def.spawners.map((s) => new OA.BlockSpawner(s));
    this.sockets = def.sockets.map((s) => new OA.PolaritySocket(s));
    this.bridges = def.bridges.map((b) => new OA.Bridge(b));
    this.vapors = def.vapors.map((v) => new OA.VaporTarget(v));

    this.blocks = (def.starterBlocks || []).map(
      (b) => new OA.PolarityBlock(`blk_${this.nextBlockUid++}`, b.x, b.y, b.polarity)
    );

    this.alembic = new OA.Alembic(def.alembic);
    this.alembic.targetCount = this.vapors.length;
    this.player = new OA.Player(def.spawn.x, def.spawn.y);

    this.recomputeAllBridges(false);
    OA.UI.updateHUD(this);
  },

  // ---------------- Pointer Interaction (Blocks, Spawners, Alembic) ----------------
  handlePointerDown(x, y) {
    if (this.state !== OA.CONFIG.STATES.PLAYING) return;

    // 1. Grab existing polarity block (top-most first)
    for (let i = this.blocks.length - 1; i >= 0; i--) {
      const b = this.blocks[i];
      if (b.containsPoint(x, y)) {
        this._detachBlockFromSocket(b);
        b.dragging = true;
        b.vx = 0;
        b.vy = 0;
        b.dragOffsetX = x - b.x;
        b.dragOffsetY = y - b.y;
        this.draggedBlock = b;
        // Move to end for top render order
        this.blocks.splice(i, 1);
        this.blocks.push(b);
        OA.Audio.playPickBlock();
        OA.Input.setCursor("grabbing");
        this.recomputeAllBridges(true);
        return;
      }
    }

    // 2. Click a (+) or (−) Spawner to conjure & immediately drag a new block
    for (const sp of this.spawners) {
      if (sp.containsPoint(x, y)) {
        this._spawnBlockFrom(sp, x, y);
        return;
      }
    }

    // 3. Click the Alembic machine to vent steam & cool the flask
    if (this.alembic && this.alembic.containsPoint(x, y)) {
      this.ventAlembic();
    }
  },

  handlePointerMove(x, y) {
    if (this.state !== OA.CONFIG.STATES.PLAYING) {
      OA.Input.setCursor("default");
      return;
    }

    if (this.draggedBlock) {
      const b = this.draggedBlock;
      b.x = OA.Utils.clamp(x - b.dragOffsetX, 16, OA.CONFIG.WIDTH - b.size - 16);
      b.y = OA.Utils.clamp(y - b.dragOffsetY, 70, OA.CONFIG.HEIGHT - b.size - 52);
      OA.Input.setCursor("grabbing");
      return;
    }

    let hovering = false;
    for (const b of this.blocks) {
      b.hovered = b.containsPoint(x, y);
      if (b.hovered) hovering = true;
    }
    for (const sp of this.spawners) {
      sp.hovered = sp.containsPoint(x, y);
      if (sp.hovered) hovering = true;
    }
    if (this.alembic) {
      this.alembic.hovered = this.alembic.containsPoint(x, y);
      if (this.alembic.hovered) hovering = true;
    }
    OA.Input.setCursor(hovering ? "pointer" : "default");
  },

  handlePointerUp(x, y) {
    if (!this.draggedBlock) return;
    const b = this.draggedBlock;
    b.dragging = false;
    this.draggedBlock = null;
    OA.Input.setCursor("default");

    // Attempt to snap into the nearest unoccupied polarity socket
    const bc = b.getCenter();
    let bestSocket = null;
    let bestDist = OA.CONFIG.SOCKET_SNAP_RADIUS;
    for (const sock of this.sockets) {
      if (sock.blockId) continue;
      const sc = sock.getCenter();
      const d = OA.Utils.dist(bc.x, bc.y, sc.x, sc.y);
      if (d < bestDist) {
        bestDist = d;
        bestSocket = sock;
      }
    }

    if (bestSocket) {
      b.x = bestSocket.x;
      b.y = bestSocket.y;
      b.socketId = bestSocket.id;
      bestSocket.blockId = b.id;
      OA.Particles.burst(
        bestSocket.x + bestSocket.size * 0.5,
        bestSocket.y + bestSocket.size * 0.5,
        b.polarity === "+" ? "#ffb24a" : "#48dcff",
        10,
        110,
        "diamond"
      );
    }

    OA.Audio.playDropBlock();
    this.recomputeAllBridges(true);
  },

  _spawnBlockFrom(spawner, x, y) {
    // Cap free unsocketed blocks of the same polarity to keep quarry tidy
    const freeSame = this.blocks.filter((b) => !b.socketId && b.polarity === spawner.polarity);
    if (freeSame.length >= OA.CONFIG.MAX_FREE_BLOCKS_PER_POL) {
      const oldest = freeSame[0];
      this.blocks = this.blocks.filter((b) => b !== oldest);
    }

    const size = OA.CONFIG.BLOCK_SIZE;
    const newBlock = new OA.PolarityBlock(
      `blk_${this.nextBlockUid++}`,
      x - size * 0.5,
      y - size * 0.5,
      spawner.polarity
    );
    newBlock.dragging = true;
    newBlock.dragOffsetX = size * 0.5;
    newBlock.dragOffsetY = size * 0.5;
    this.blocks.push(newBlock);
    this.draggedBlock = newBlock;

    OA.Audio.playSpawnBlock(spawner.polarity);
    OA.Particles.burst(
      spawner.x + spawner.w * 0.5,
      spawner.y + spawner.h * 0.5,
      spawner.polarity === "+" ? "#ffb24a" : "#48dcff",
      12,
      130,
      "diamond"
    );
    OA.Input.setCursor("grabbing");
  },

  _detachBlockFromSocket(block) {
    if (!block.socketId) return;
    const sock = this.sockets.find((s) => s.id === block.socketId);
    if (sock && sock.blockId === block.id) sock.blockId = null;
    block.socketId = null;
  },

  recomputeAllBridges(withEffects = true) {
    for (const br of this.bridges) {
      const result = br.recompute(this.sockets, this.blocks);

      if (result.status === "newly_connected" && withEffects) {
        this.bridgesBuilt += 1;
        this.totalBridgesBuilt += 1;
        OA.Audio.playBridgeConnect();
        OA.Particles.polaritySparks(result.midX, result.midY, "#48dcff", "#ffb24a", 24);
        OA.Particles.popup(result.midX, result.midY - 24, "BRIDGE LOCKED!", "#5cffd6", 1.25);
      } else if (result.status === "repel" && withEffects) {
        // Eject the most recently placed block away with sparks!
        const { blockA, blockB, socketA, socketB, midX, midY } = result;
        OA.Audio.playPolarityRepel();
        this.triggerShake(7, 0.28);
        OA.Particles.polaritySparks(midX, midY, "#ff3b56", "#ff9e58", 22);
        OA.Particles.popup(midX, midY - 26, "SAME POLARITY REPELS!", "#ff6b7c", 1.35);

        blockA.repelFlash = 0.65;
        blockB.repelFlash = 0.65;

        // Detach right-side block cleanly so player sees why they must swap polarity
        const ejectLeft = blockA.x >= blockB.x;
        const ejected = ejectLeft ? blockA : blockB;
        const sock = ejectLeft ? socketA : socketB;
        sock.blockId = null;
        ejected.socketId = null;
        ejected.vx = ejectLeft ? 160 : -160;
        ejected.vy = -210;
      }
    }
  },

  ventAlembic() {
    if (this.ventCooldown > 0) {
      OA.Particles.popup(this.alembic.x, this.alembic.y - 118, "RECHARGING...", "#b9a6e8", 0.7);
      return;
    }
    this.ventCooldown = OA.CONFIG.HEAT_VENT_COOLDOWN;
    this.heat = Math.max(OA.CONFIG.HEAT_MIN, this.heat - OA.CONFIG.HEAT_VENT_COOL);
    this.alembic.triggerVentEffect();
    OA.Audio.playVentSteam();
    OA.Particles.popup(
      this.alembic.x,
      this.alembic.y - 122,
      `VENTED −${OA.CONFIG.HEAT_VENT_COOL}°C`,
      "#6ff3ff",
      1.0
    );
  },

  triggerShake(power = 8, duration = 0.3) {
    this.shakePower = power;
    this.shakeTimer = duration;
  },

  damagePlayer(reason = "LAVA") {
    if (this.player.invulnTimer > 0 || this.state !== OA.CONFIG.STATES.PLAYING) return;
    this.lives -= 1;
    OA.Audio.playHurt();
    this.triggerShake(12, 0.35);

    const pc = this.player.getCenter();
    if (reason === "LAVA") {
      OA.Particles.lavaSplash(pc.x, this.player.y + this.player.h, 22);
    } else {
      OA.Particles.burst(pc.x, pc.y, "#ff5c6c", 20, 210, "diamond");
    }

    if (this.lives <= 0) {
      this.lives = 0;
      OA.Audio.playGameOver();
      OA.UI.populateGameOver(this, reason);
      this.setState(OA.CONFIG.STATES.GAME_OVER);
      return;
    }

    // If player died while carrying a vapor flask, return it gently to its shrine
    if (this.player.carryingVapor) {
      const target = this.vapors.find((v) => v.flavor === this.player.carryingVapor && !v.delivered);
      if (target) target.collected = false;
      this.player.carryingVapor = null;
    }

    // Safe respawn back at start pedestal with brief invulnerability
    this.player.reset(this.levelDef.spawn.x, this.levelDef.spawn.y);
    this.player.invulnTimer = OA.CONFIG.INVULN_TIME;
    OA.Particles.popup(this.player.x + 14, this.player.y - 14, "RESPAWNED", "#ffaa77", 0.9);
  },

  // ---------------- Main Update Loop ----------------
  update(dt) {
    this.time += dt;
    OA.Background.update(dt);
    OA.Particles.update(dt);

    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

    // Animate ambient entities on Menu preview
    if (this.state === OA.CONFIG.STATES.MENU) {
      for (const l of this.lavaPools) l.update(dt);
      for (const h of this.hazards) h.update(dt);
      for (const v of this.vapors) v.update(dt);
      if (this.alembic) this.alembic.update(dt, 24);
      return;
    }

    if (this.state !== OA.CONFIG.STATES.PLAYING) return;

    this.levelTime += dt;
    if (this.ventCooldown > 0) this.ventCooldown = Math.max(0, this.ventCooldown - dt);
    if (this.heatWarnCooldown > 0) this.heatWarnCooldown = Math.max(0, this.heatWarnCooldown - dt);

    // Rise flask temperature steadily (faster in Level 2!)
    this.heat = OA.Utils.clamp(this.heat + this.levelDef.heatRate * dt, 0, OA.CONFIG.HEAT_MAX);
    if (this.heat > this.peakHeat) this.peakHeat = this.heat;

    if (this.heat >= OA.CONFIG.HEAT_CRITICAL && this.heatWarnCooldown <= 0) {
      OA.Audio.playHeatWarning();
      this.heatWarnCooldown = 1.1;
    }

    // Overheat check → Game Over!
    if (this.heat >= OA.CONFIG.HEAT_MAX) {
      this.triggerShake(16, 0.45);
      OA.Particles.burst(this.alembic.x, this.alembic.y - 46, "#ff4252", 34, 280, "diamond");
      OA.Audio.playGameOver();
      OA.UI.populateGameOver(this, "OVERHEAT");
      this.setState(OA.CONFIG.STATES.GAME_OVER);
      return;
    }

    // Update entities
    for (const p of this.platforms) p.update(dt);
    for (const l of this.lavaPools) l.update(dt);
    for (const h of this.hazards) h.update(dt);
    for (const c of this.cryoNodes) c.update(dt);
    for (const sp of this.spawners) sp.update(dt);
    for (const b of this.blocks) b.update(dt);
    for (const br of this.bridges) br.update(dt);
    // 9. Alembic Machine
    for (const v of this.vapors) v.update(dt);
    this.alembic.ventCooldownRatio = OA.Utils.clamp(
      this.ventCooldown / OA.CONFIG.HEAT_VENT_COOLDOWN,
      0,
      1
    );
    this.alembic.update(dt, this.heat);

    // Build combined solid collider list (obsidian + unbroken glass + active bridges)
    const solids = [];
    for (const p of this.platforms) {
      if (p.isSolid()) {
        solids.push({ x: p.x, y: p.y, w: p.w, h: p.h, oneWay: p.oneWay, platformRef: p });
      }
    }
    for (const br of this.bridges) {
      if (br.active) {
        solids.push({ x: br.bounds.x, y: br.bounds.y, w: br.bounds.w, h: br.bounds.h, oneWay: false });
      }
    }

    // Update Player physics
    this.player.update(dt, OA.Input, solids, this.platforms);
    const pBox = this.player.getHitbox();
    const pc = this.player.getCenter();

    // Check Fall / Lava Pool Collision
    if (this.player.y > OA.CONFIG.HEIGHT + 40) {
      this.damagePlayer("LAVA");
    } else {
      for (const lava of this.lavaPools) {
        if (OA.Utils.aabbOverlap(pBox, lava.getHitbox())) {
          this.damagePlayer("LAVA");
          break;
        }
      }
    }

    // Check Moving Pyro Orb Hazards
    for (const orb of this.hazards) {
      if (OA.Utils.aabbOverlap(pBox, orb.getHitbox())) {
        this.damagePlayer("HAZARD");
        break;
      }
    }

    // Check Cryo Coolant Pickup
    for (const cryo of this.cryoNodes) {
      if (cryo.available && OA.Utils.pointInCircle(pc.x, pc.y, cryo.x, cryo.y, 28)) {
        if (cryo.collect()) {
          this.heat = Math.max(0, this.heat - OA.CONFIG.HEAT_CRYO_COOL);
          OA.Audio.playCryoCollect();
          OA.Particles.burst(cryo.x, cryo.y, "#68f3ff", 16, 150, "diamond");
          OA.Particles.popup(cryo.x, cryo.y - 20, `COOLANT −${OA.CONFIG.HEAT_CRYO_COOL}°C`, "#7ff5ff", 1.0);
        }
      }
    }

    // Check Vapor Target Collection
    if (!this.player.carryingVapor) {
      for (const v of this.vapors) {
        if (!v.collected && OA.Utils.aabbOverlap(pBox, v.getHitbox())) {
          v.collected = true;
          this.player.carryingVapor = v.flavor;
          OA.Audio.playVaporCollect();
          const col = OA.VaporColors[v.flavor].main;
          OA.Particles.burst(v.x, v.y, col, 22, 190, "diamond");
          OA.Particles.popup(v.x, v.y - 34, `${v.label.toUpperCase()} COLLECTED!`, col, 1.3);
          break;
        }
      }
    }

    // Check Alembic Delivery / Condensation
    if (this.player.carryingVapor && OA.Utils.aabbOverlap(pBox, this.alembic.getBounds())) {
      const flavor = this.player.carryingVapor;
      const target = this.vapors.find((v) => v.flavor === flavor && !v.delivered);
      if (target) {
        target.delivered = true;
        this.player.carryingVapor = null;
        this.heat = Math.max(0, this.heat - OA.CONFIG.HEAT_CONDENSE_COOL);
        this.alembic.triggerCondenseEffect(flavor);
        OA.Audio.playCondenseElixir();
        OA.Particles.popup(
          this.alembic.x,
          this.alembic.y - 128,
          `PURE ${OA.VaporColors[flavor].label.toUpperCase()} ELIXIR!`,
          OA.VaporColors[flavor].main,
          1.5
        );

        // Check if ALL targets for this level are condensed!
        if (this.vapors.every((v) => v.delivered)) {
          this._recordBestTime(this.levelIndex, this.levelTime);
          this.totalRunTime += this.levelTime;
          if (this.levelIndex + 1 < OA.Levels.length) {
            OA.Audio.playLevelComplete();
            OA.UI.populateLevelComplete(this);
            this.setState(OA.CONFIG.STATES.LEVEL_COMPLETE);
          } else {
            OA.Audio.playVictory();
            OA.UI.populateVictory(this);
            this.setState(OA.CONFIG.STATES.VICTORY);
          }
        }
      }
    }

    OA.UI.updateHUD(this);
  },

  _loadBestTimes() {
    try {
      const raw = localStorage.getItem("obsidian_alembic_best_times");
      if (raw) this.bestTimes = JSON.parse(raw) || {};
    } catch (_) {
      this.bestTimes = {};
    }
  },

  _recordBestTime(levelIdx, seconds) {
    const key = `lvl_${levelIdx}`;
    const prev = this.bestTimes[key];
    if (prev === undefined || seconds < prev) {
      this.bestTimes[key] = seconds;
      try {
        localStorage.setItem("obsidian_alembic_best_times", JSON.stringify(this.bestTimes));
      } catch (_) {}
      return true;
    }
    return false;
  },

  loop(now) {
    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(Math.max(rawDt, 0), OA.CONFIG.MAX_DT);

    this.update(dt);
    OA.Renderer.render(this.ctx, this, this.time);
    OA.Input.endFrame();

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }
};

window.addEventListener("DOMContentLoaded", () => {
  OA.Game.init();
});
