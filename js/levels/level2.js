/* ============================================================================
   OBSIDIAN ALEMBIC — Level 2: Advanced Split-Lane Volcanic Quarry
   Two simultaneous elixir targets, shattering glass, faster heat & hazards.
   ============================================================================ */

window.OA = window.OA || {};
OA.Levels = OA.Levels || [];

OA.Levels[1] = {
  index: 1,
  id: 2,
  name: "LEVEL 2 · ADVANCED",
  subtitle: "Split-Lane Obsidian Quarry",
  heatRate: 4.1,
  spawn: { x: 545, y: 490 },
  alembic: { x: 640, y: 540 },

  platforms: [
    // Central alembic island
    { id: "p2_center", x: 495, y: 540, w: 290, h: 170, type: "obsidian" },
    // Lower-left obsidian branch
    { id: "p2_l_low", x: 32, y: 540, w: 243, h: 170, type: "obsidian" },
    // Lower-right obsidian branch (Orange Vapor sanctuary)
    { id: "p2_r_low", x: 1005, y: 540, w: 243, h: 170, type: "obsidian" },

    // Left split-lane shattering glass ascent
    { id: "p2_gl1", x: 332, y: 452, w: 126, h: 22, type: "glass", crackDuration: 1.05, respawnTime: 4.2, oneWay: true },
    { id: "p2_gl2", x: 186, y: 368, w: 124, h: 22, type: "glass", crackDuration: 1.05, respawnTime: 4.2, oneWay: true },
    // Upper-left obsidian perch (Purple Vapor sanctuary)
    { id: "p2_ul", x: 26, y: 292, w: 162, h: 28, type: "obsidian" },

    // Right split-lane shattering glass ascent
    { id: "p2_gr1", x: 822, y: 452, w: 126, h: 22, type: "glass", crackDuration: 1.05, respawnTime: 4.2, oneWay: true },
    { id: "p2_gr2", x: 970, y: 368, w: 124, h: 22, type: "glass", crackDuration: 1.05, respawnTime: 4.2, oneWay: true },
    // Upper-right obsidian perch (Cryo Coolant station)
    { id: "p2_ur", x: 1092, y: 292, w: 162, h: 28, type: "obsidian" },

    // Upper central bridge anchor platforms (optional high-lane shortcut)
    { id: "p2_top_c", x: 545, y: 292, w: 190, h: 26, type: "obsidian", oneWay: true }
  ],

  lavaPools: [
    { x: 273, y: 638, w: 224, h: 86 },
    { x: 783, y: 638, w: 224, h: 86 }
  ],

  hazards: [
    // Left chasm pyro orb
    { ax: 385, ay: 345, bx: 385, by: 515, r: 15, speed: 1.65, phase: 0 },
    // Right chasm pyro orb
    { ax: 895, ay: 335, bx: 895, by: 515, r: 15, speed: 1.85, phase: 1.9 },
    // Horizontal sweeper below upper-center deck
    { ax: 515, ay: 378, bx: 765, by: 378, r: 14, speed: 1.45, phase: 0.7 }
  ],

  cryoNodes: [
    { x: 112, y: 496 },
    { x: 1172, y: 248 },
    { x: 640, y: 248 }
  ],

  spawners: [
    { id: "sp2_pos", x: 576, y: 174, polarity: "+" },
    { id: "sp2_neg", x: 656, y: 174, polarity: "-" }
  ],

  starterBlocks: [
    { x: 356, y: 204, polarity: "+" },
    { x: 454, y: 204, polarity: "-" },
    { x: 786, y: 204, polarity: "+" },
    { x: 882, y: 204, polarity: "-" }
  ],

  sockets: [
    // Lower-left bridge sockets
    { id: "l2_sl_a", pairId: "l2_bl", x: 229, y: 528 },
    { id: "l2_sl_b", pairId: "l2_bl", x: 499, y: 528 },
    // Lower-right bridge sockets
    { id: "l2_sr_a", pairId: "l2_br", x: 739, y: 528 },
    { id: "l2_sr_b", pairId: "l2_br", x: 1009, y: 528 },
    // Upper-left fast-track bridge sockets (Purple perch -> top center)
    { id: "l2_st_a", pairId: "l2_bt", x: 142, y: 280 },
    { id: "l2_st_b", pairId: "l2_bt", x: 549, y: 280 }
  ],

  bridges: [
    { id: "l2_bl", socketAId: "l2_sl_a", socketBId: "l2_sl_b" },
    { id: "l2_br", socketAId: "l2_sr_a", socketBId: "l2_sr_b" },
    { id: "l2_bt", socketAId: "l2_st_a", socketBId: "l2_st_b" }
  ],

  vapors: [
    { id: "v_purple", x: 94, y: 244, flavor: "purple", label: "Purple Vapor" },
    { id: "v_orange", x: 1152, y: 492, flavor: "orange", label: "Orange Vapor" }
  ],

  tutorials: [
    {
      x: 640,
      y: 148,
      text: "SPLIT-LANE QUARRY · CONDENSE BOTH ELIXIRS",
      color: "#ffd166"
    },
    {
      x: 248,
      y: 344,
      text: "SHATTERING GLASS",
      color: "#80e8ff"
    }
  ]
};
