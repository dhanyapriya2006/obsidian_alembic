/* ============================================================================
   OBSIDIAN ALEMBIC — DOM HUD & Game State Overlay Controller
   ============================================================================ */

window.OA = window.OA || {};

OA.UI = {
  els: {},

  init(game) {
    const $ = (id) => document.getElementById(id);
    this.els = {
      hud: $("hud"),
      controlsBar: $("controlsBar"),
      touchControls: $("touchControls"),
      hudLevel: $("hudLevel"),
      hudElixirIcons: $("hudElixirIcons"),
      hudElixirText: $("hudElixirText"),
      hudCarryCard: $("hudCarryCard"),
      hudCarryText: $("hudCarryText"),
      hudHeatCard: $("hudHeatCard"),
      hudHeatText: $("hudHeatText"),
      hudHeatFill: $("hudHeatFill"),
      hudLives: $("hudLives"),
      hudTimer: $("hudTimer"),

      menuOverlay: $("menuOverlay"),
      pauseOverlay: $("pauseOverlay"),
      levelCompleteOverlay: $("levelCompleteOverlay"),
      gameOverOverlay: $("gameOverOverlay"),
      victoryOverlay: $("victoryOverlay"),

      btnMute: $("btnMute"),
      btnRestartHud: $("btnRestartHud"),
      btnPause: $("btnPause"),
      btnStartGame: $("btnStartGame"),
      btnSelectLvl1: $("btnSelectLvl1"),
      btnSelectLvl2: $("btnSelectLvl2"),
      btnResume: $("btnResume"),
      btnRestartPause: $("btnRestartPause"),
      btnMenuPause: $("btnMenuPause"),
      btnNextLevel: $("btnNextLevel"),
      btnRestartComplete: $("btnRestartComplete"),
      btnRestartGameOver: $("btnRestartGameOver"),
      btnMenuGameOver: $("btnMenuGameOver"),
      btnPlayAgain: $("btnPlayAgain"),
      btnMenuVictory: $("btnMenuVictory"),

      lvlCompleteSub: $("lvlCompleteSub"),
      statLvlTime: $("statLvlTime"),
      statLvlHeat: $("statLvlHeat"),
      statLvlBridges: $("statLvlBridges"),
      statLvlLives: $("statLvlLives"),

      gameOverEyebrow: $("gameOverEyebrow"),
      gameOverReason: $("gameOverReason"),
      statGoLevel: $("statGoLevel"),
      statGoElixirs: $("statGoElixirs"),
      statGoTime: $("statGoTime"),
      statGoHeat: $("statGoHeat"),

      statVicTime: $("statVicTime"),
      statVicElixirs: $("statVicElixirs"),
      statVicBridges: $("statVicBridges"),
      statVicLives: $("statVicLives")
    };

    const bind = (el, fn) => {
      if (el) el.addEventListener("click", () => {
        OA.Audio.unlock();
        fn();
      });
    };

    bind(this.els.btnStartGame, () => game.startNewGame(0));
    bind(this.els.btnSelectLvl1, () => game.startNewGame(0));
    bind(this.els.btnSelectLvl2, () => game.startNewGame(1));
    bind(this.els.btnPause, () => game.togglePause());
    bind(this.els.btnResume, () => game.togglePause());
    bind(this.els.btnRestartHud, () => game.restartLevel());
    bind(this.els.btnRestartPause, () => game.restartLevel());
    bind(this.els.btnRestartComplete, () => game.restartLevel());
    bind(this.els.btnRestartGameOver, () => game.restartLevel());
    bind(this.els.btnNextLevel, () => game.nextLevel());
    bind(this.els.btnPlayAgain, () => game.startNewGame(0));
    bind(this.els.btnMenuPause, () => game.showMenu());
    bind(this.els.btnMenuGameOver, () => game.showMenu());
    bind(this.els.btnMenuVictory, () => game.showMenu());

    bind(this.els.btnMute, () => {
      const muted = OA.Audio.toggleMute();
      this.els.btnMute.textContent = muted ? "🔇" : "🔊";
    });
  },

  setState(state) {
    const S = OA.CONFIG.STATES;
    const hide = (el) => el && el.classList.add("hidden");
    const show = (el) => el && el.classList.remove("hidden");

    [
      this.els.menuOverlay,
      this.els.pauseOverlay,
      this.els.levelCompleteOverlay,
      this.els.gameOverOverlay,
      this.els.victoryOverlay
    ].forEach(hide);

    if (state === S.MENU) {
      hide(this.els.hud);
      hide(this.els.controlsBar);
      hide(this.els.touchControls);
      show(this.els.menuOverlay);
    } else {
      show(this.els.hud);
      show(this.els.controlsBar);
      show(this.els.touchControls);
      if (state === S.PAUSED) show(this.els.pauseOverlay);
      if (state === S.LEVEL_COMPLETE) show(this.els.levelCompleteOverlay);
      if (state === S.GAME_OVER) show(this.els.gameOverOverlay);
      if (state === S.VICTORY) show(this.els.victoryOverlay);
    }
  },

  updateHUD(game) {
    if (!game.levelDef) return;
    this.els.hudLevel.textContent = game.levelDef.name;

    // Elixir progress icons & text
    const total = game.vapors.length;
    const delivered = game.vapors.filter((v) => v.delivered).length;
    this.els.hudElixirText.textContent = `${delivered} / ${total}`;

    let iconHtml = "";
    for (const v of game.vapors) {
      const cls = v.delivered ? `elixir-dot filled-${v.flavor}` : "elixir-dot";
      iconHtml += `<span class="${cls}" title="${v.label}"></span>`;
    }
    this.els.hudElixirIcons.innerHTML = iconHtml;

    // Currently carried vapor vial indicator
    const carrying = game.player ? game.player.carryingVapor : null;
    this.els.hudCarryCard.className = "hud-card carry-card";
    if (carrying) {
      const label = OA.VaporColors[carrying].label.toUpperCase();
      this.els.hudCarryText.textContent = label;
      this.els.hudCarryText.className = `hud-value carry-${carrying}`;
      this.els.hudCarryCard.classList.add("has-vapor", `has-${carrying}`);
    } else {
      this.els.hudCarryText.textContent = "EMPTY";
      this.els.hudCarryText.className = "hud-value carry-empty";
    }

    // Flask Temperature meter
    const heat = OA.Utils.clamp(game.heat, 0, 100);
    const celsius = OA.Utils.heatToCelsius(heat);
    this.els.hudHeatFill.style.width = `${heat.toFixed(1)}%`;
    this.els.hudHeatText.textContent = `${celsius}°C`;

    this.els.hudHeatCard.classList.remove("hot", "critical");
    if (heat >= OA.CONFIG.HEAT_CRITICAL) {
      this.els.hudHeatCard.classList.add("critical");
      this.els.hudHeatText.className = "hud-value heat-critical";
    } else if (heat >= OA.CONFIG.HEAT_HOT) {
      this.els.hudHeatCard.classList.add("hot");
      this.els.hudHeatText.className = "hud-value heat-hot";
    } else if (heat >= OA.CONFIG.HEAT_WARN) {
      this.els.hudHeatText.className = "hud-value heat-warm";
    } else {
      this.els.hudHeatText.className = "hud-value heat-safe";
    }

    // Lives gems
    let livesHtml = "";
    for (let i = 0; i < OA.CONFIG.MAX_LIVES; i++) {
      livesHtml += `<span class="life-gem${i >= game.lives ? " lost" : ""}"></span>`;
    }
    this.els.hudLives.innerHTML = livesHtml;

    // Timer
    this.els.hudTimer.textContent = OA.Utils.formatTime(game.levelTime);
  },

  populateLevelComplete(game) {
    const best = game.bestTimes[`lvl_${game.levelIndex}`];
    const bestSuffix = best !== undefined ? ` Best: ${OA.Utils.formatTime(best)}.` : "";
    this.els.lvlCompleteSub.textContent =
      game.levelIndex === 0
        ? `Cyan vapor condensed cleanly into a pure elixir!${bestSuffix} Ready for the split-lane quarry?`
        : `Both volatile vapor fractions stabilized!${bestSuffix}`;
    this.els.statLvlTime.textContent = OA.Utils.formatTime(game.levelTime);
    this.els.statLvlHeat.textContent = `${OA.Utils.heatToCelsius(game.peakHeat)}°C`;
    this.els.statLvlBridges.textContent = String(game.bridgesBuilt);
    this.els.statLvlLives.textContent = String(game.lives);
  },

  populateGameOver(game, reason) {
    const isHeat = reason === "OVERHEAT";
    this.els.gameOverEyebrow.textContent = isHeat ? "THERMAL MELTDOWN" : "CONTAINMENT BREACH";
    this.els.gameOverReason.textContent = isHeat
      ? "The alembic flask overheated past 120°C! Click the alembic (or press E) to vent steam."
      : "You ran out of alchemist lives in the volcanic quarry.";
    const delivered = game.vapors.filter((v) => v.delivered).length;
    this.els.statGoLevel.textContent = String(game.levelIndex + 1);
    this.els.statGoElixirs.textContent = `${delivered} / ${game.vapors.length}`;
    this.els.statGoTime.textContent = OA.Utils.formatTime(game.levelTime);
    this.els.statGoHeat.textContent = `${OA.Utils.heatToCelsius(game.heat)}°C`;
  },

  populateVictory(game) {
    this.els.statVicTime.textContent = OA.Utils.formatTime(game.totalRunTime);
    this.els.statVicElixirs.textContent = "3 / 3";
    this.els.statVicBridges.textContent = String(game.totalBridgesBuilt);
    this.els.statVicLives.textContent = String(game.lives);
  }
};
