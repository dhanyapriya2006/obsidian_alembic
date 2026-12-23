/* ============================================================================
   OBSIDIAN ALEMBIC — Global Configuration & Palette Constants
   ============================================================================ */

window.OA = window.OA || {};

OA.CONFIG = {
  WIDTH: 1280,
  HEIGHT: 720,
  MAX_DT: 0.05,

  // Player Physics (tuned for crisp arcade platforming)
  PLAYER_W: 28,
  PLAYER_H: 46,
  GRAVITY: 1450,
  MAX_FALL_SPEED: 760,
  MOVE_SPEED: 265,
  GROUND_ACCEL: 2200,
  AIR_ACCEL: 1500,
  GROUND_FRICTION: 1950,
  AIR_FRICTION: 420,
  JUMP_VELOCITY: -565,
  COYOTE_TIME: 0.11,
  JUMP_BUFFER: 0.12,
  INVULN_TIME: 1.5,
  MAX_LIVES: 3,

  // Polarity Blocks & Bridges
  BLOCK_SIZE: 42,
  SOCKET_SNAP_RADIUS: 78,
  BRIDGE_MAX_GAP: 295,
  BRIDGE_THICKNESS: 18,
  MAX_FREE_BLOCKS_PER_POL: 4,

  // Flask Temperature (0..100 mapped cleanly to 20°C..120°C display)
  HEAT_MIN: 0,
  HEAT_MAX: 100,
  HEAT_START: 18,
  HEAT_WARN: 55,
  HEAT_HOT: 74,
  HEAT_CRITICAL: 84,
  HEAT_VENT_COOL: 28,
  HEAT_VENT_COOLDOWN: 0.9,
  HEAT_CONDENSE_COOL: 22,
  HEAT_CRYO_COOL: 24,
  CRYO_RESPAWN_TIME: 9.0,

  // Shattering Glass Timing
  GLASS_RESPAWN_TIME: 4.5,

  // Game States
  STATES: {
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
    VICTORY: "VICTORY"
  },

  // Dark Fantasy Volcanic Quarry Palette
  COLORS: {
    obsidianDark: "#0c0a16",
    obsidianMid: "#18142b",
    obsidianLit: "#2d244d",
    obsidianEdge: "#6e55a8",
    obsidianHighlight: "#b49aff",

    glassBase: "rgba(95, 210, 255, 0.24)",
    glassEdge: "#80e8ff",
    glassCrack: "#e8fbff",

    lavaCore: "#fff09c",
    lavaBright: "#ff9b2e",
    lavaMid: "#ff471a",
    lavaDeep: "#9a1610",

    posMain: "#ffb24a",
    posGlow: "#ff7e29",
    posDark: "#5e2b0d",

    negMain: "#48dcff",
    negGlow: "#1ca8e8",
    negDark: "#0b3d59",

    bridgeA: "#48dcff",
    bridgeB: "#b86eff",
    bridgeC: "#ffba58",

    vaporCyan: "#36e8ff",
    vaporPurple: "#b76cff",
    vaporOrange: "#ff8c3a",

    brassLight: "#f5c77e",
    brassMid: "#c98b3e",
    brassDark: "#6a4218"
  }
};
