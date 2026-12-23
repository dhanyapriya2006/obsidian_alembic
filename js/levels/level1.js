/* ============================================================================
   OBSIDIAN ALEMBIC — Level 1: Beginner Volcanic Quarry
   Single-lane layout introducing (+)/(−) polarity bridges & heat venting.
   ============================================================================ */

window.OA = window.OA || {};
OA.Levels = OA.Levels || [];

OA.Levels[0] = {
  index: 0,
  id: 1,
  name: "LEVEL 1 · BEGINNER",
  subtitle: "Single-Lane Obsidian Quarry",
  heatRate: 2.1,
  spawn: { x: 88, y: 490 },
  alembic: { x: 162, y: 540 },

  platforms: [
    // Left home deck (spawn + alembic)
    { id: "p_left", x: 18, y: 540, w: 304, h: 170, type: "obsidian" },
    // Middle obsidian island
    { id: "p_mid", x: 560, y: 540, w: 210, h: 170, type: "obsidian" },
    // Right vapor sanctuary
    { id: "p_right", x: 980, y: 540, w: 282, h: 170, type: "obsidian" },
    // Optional elevated cooling ledge above middle island
    { id: "p_shelf", x: 605, y: 448, w: 120, h: 20, type: "obsidian", oneWay: true }
  ],

  lavaPools: [
    { x: 320, y: 638, w: 242, h: 86 },
    { x: 768, y: 638, w: 214, h: 86 }
  ],

  hazards: [
    // Slow introductory pyro orb gliding gently across the second chasm
    { ax: 874, ay: 372, bx: 874, by: 486, r: 14, speed: 0.92, phase: 0 }
  ],

  cryoNodes: [
    { x: 665, y: 414 }
  ],

  spawners: [
    { id: "sp_pos", x: 108, y: 290, polarity: "+" },
    { id: "sp_neg", x: 174, y: 290, polarity: "-" }
  ],

  starterBlocks: [
    // Starter (+) and (−) blocks clearly visible right near the first gap
    { x: 240, y: 392, polarity: "+" },
    { x: 348, y: 392, polarity: "-" },
    { x: 696, y: 356, polarity: "+" },
    { x: 806, y: 356, polarity: "-" }
  ],

  sockets: [
    { id: "l1_s1a", pairId: "l1_b1", x: 274, y: 528, hintPolarity: "+" },
    { id: "l1_s1b", pairId: "l1_b1", x: 564, y: 528, hintPolarity: "-" },
    { id: "l1_s2a", pairId: "l1_b2", x: 724, y: 528, hintPolarity: "+" },
    { id: "l1_s2b", pairId: "l1_b2", x: 984, y: 528, hintPolarity: "-" }
  ],

  bridges: [
    { id: "l1_b1", socketAId: "l1_s1a", socketBId: "l1_s1b" },
    { id: "l1_b2", socketAId: "l1_s2a", socketBId: "l1_s2b" }
  ],

  vapors: [
    { id: "v_cyan", x: 1138, y: 492, flavor: "cyan", label: "Cyan Vapor" }
  ],

  tutorials: [
    {
      x: 165,
      y: 256,
      text: "CLICK SPAWNERS FOR (+) & (−) BLOCKS",
      color: "#d9c6ff"
    },
    {
      x: 440,
      y: 468,
      text: "DRAG (+) & (−) INTO SOCKETS",
      color: "#ffd166"
    },
    {
      x: 440,
      y: 486,
      text: "Opposite polarity connects · Same repels!",
      color: "#9deeff"
    },
    {
      x: 1138,
      y: 405,
      text: "GRAB VAPOR & RETURN TO ALEMBIC",
      color: "#36e8ff"
    },
    {
      x: 162,
      y: 408,
      text: "CLICK ALEMBIC (or E) TO COOL",
      color: "#8ef6ff"
    }
  ]
};
