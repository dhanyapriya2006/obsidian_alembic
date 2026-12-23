/* ============================================================================
   OBSIDIAN ALEMBIC — Volcanic Glass Quarry Layered Background
   ============================================================================ */

window.OA = window.OA || {};

OA.Background = {
  embers: [],
  plumes: [],
  pillars: [],
  initialized: false,

  init() {
    this.embers = [];
    this.plumes = [];
    this.pillars = [];

    for (let i = 0; i < 42; i++) {
      this.embers.push({
        x: Math.random() * OA.CONFIG.WIDTH,
        y: Math.random() * OA.CONFIG.HEIGHT,
        r: OA.Utils.rand(1.2, 3.2),
        vy: OA.Utils.rand(-18, -56),
        vx: OA.Utils.rand(-10, 12),
        sway: Math.random() * Math.PI * 2,
        color: i % 5 === 0 ? "#b76cff" : i % 7 === 0 ? "#36e8ff" : i % 2 === 0 ? "#ff9b38" : "#ffe08a",
        alpha: OA.Utils.rand(0.28, 0.85)
      });
    }

    const plumeColors = [
      "rgba(148, 72, 255, 0.14)",
      "rgba(255, 118, 42, 0.12)",
      "rgba(42, 214, 255, 0.12)"
    ];
    for (let i = 0; i < 12; i++) {
      this.plumes.push({
        x: (i / 12) * OA.CONFIG.WIDTH + OA.Utils.rand(-40, 40),
        y: OA.Utils.rand(140, 620),
        r: OA.Utils.rand(85, 170),
        vy: OA.Utils.rand(-8, -22),
        vx: OA.Utils.rand(-8, 8),
        color: plumeColors[i % plumeColors.length],
        phase: Math.random() * Math.PI * 2
      });
    }

    // Background obsidian hexagonal quarry spires
    const spireSpecs = [
      { x: 40, w: 72, h: 320, depth: 0.3 },
      { x: 145, w: 58, h: 250, depth: 0.2 },
      { x: 260, w: 94, h: 390, depth: 0.35 },
      { x: 410, w: 66, h: 290, depth: 0.22 },
      { x: 540, w: 110, h: 430, depth: 0.4 },
      { x: 700, w: 80, h: 310, depth: 0.26 },
      { x: 840, w: 102, h: 380, depth: 0.34 },
      { x: 990, w: 70, h: 280, depth: 0.24 },
      { x: 1110, w: 98, h: 360, depth: 0.32 },
      { x: 1225, w: 64, h: 265, depth: 0.2 }
    ];
    this.pillars = spireSpecs;
    this.initialized = true;
  },

  update(dt) {
    if (!this.initialized) this.init();
    const W = OA.CONFIG.WIDTH;
    const H = OA.CONFIG.HEIGHT;

    for (const e of this.embers) {
      e.sway += dt * 1.8;
      e.x += (e.vx + Math.sin(e.sway) * 14) * dt;
      e.y += e.vy * dt;
      if (e.y < -10) {
        e.y = H - 28;
        e.x = Math.random() * W;
      }
      if (e.x < -10) e.x = W + 10;
      if (e.x > W + 10) e.x = -10;
    }

    for (const p of this.plumes) {
      p.phase += dt * 0.65;
      p.x += (p.vx + Math.sin(p.phase) * 10) * dt;
      p.y += p.vy * dt;
      if (p.y < -p.r) {
        p.y = H + p.r * 0.3;
        p.x = Math.random() * W;
      }
    }
  },

  draw(ctx, time, heatPct = 20) {
    if (!this.initialized) this.init();
    const W = OA.CONFIG.WIDTH;
    const H = OA.CONFIG.HEIGHT;

    // 1. Deep cavern sky gradient (warms slightly as flask heats up)
    const heatT = OA.Utils.clamp((heatPct - 45) / 55, 0, 1);
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#080612");
    sky.addColorStop(0.38, heatT > 0.2 ? "#1e1028" : "#150e28");
    sky.addColorStop(0.74, heatT > 0.2 ? "#3a1622" : "#25142b");
    sky.addColorStop(1, heatT > 0.2 ? "#5e1c14" : "#3a1516");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 2. Ambient cavern glow behind magma rift
    const riftGlow = ctx.createRadialGradient(W * 0.5, H * 0.92, 40, W * 0.5, H * 0.85, 620);
    riftGlow.addColorStop(0, `rgba(255, 96, 28, ${0.26 + heatT * 0.16})`);
    riftGlow.addColorStop(0.45, "rgba(130, 44, 196, 0.14)");
    riftGlow.addColorStop(1, "rgba(8, 6, 18, 0)");
    ctx.fillStyle = riftGlow;
    ctx.fillRect(0, 0, W, H);

    // 3. Far volcanic ridge silhouette
    ctx.fillStyle = "#100c1e";
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 470);
    ctx.lineTo(140, 390);
    ctx.lineTo(290, 445);
    ctx.lineTo(445, 340);
    ctx.lineTo(615, 425);
    ctx.lineTo(790, 325);
    ctx.lineTo(960, 420);
    ctx.lineTo(1140, 355);
    ctx.lineTo(W, 430);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // 4. Faceted obsidian crystal quarry pillars
    for (const s of this.pillars) {
      const topY = H - s.h;
      const grad = ctx.createLinearGradient(s.x, topY, s.x + s.w, H);
      grad.addColorStop(0, `rgba(42, 30, 68, ${0.42 + s.depth * 0.45})`);
      grad.addColorStop(0.65, `rgba(18, 13, 32, ${0.58 + s.depth * 0.3})`);
      grad.addColorStop(1, "rgba(11, 8, 20, 0.9)");

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(s.x, H);
      ctx.lineTo(s.x + 8, topY + 26);
      ctx.lineTo(s.x + s.w * 0.5, topY);
      ctx.lineTo(s.x + s.w - 6, topY + 34);
      ctx.lineTo(s.x + s.w, H);
      ctx.closePath();
      ctx.fill();

      // Subtle glossy facet edge
      ctx.strokeStyle = "rgba(164, 128, 255, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(s.x + s.w * 0.5, topY);
      ctx.lineTo(s.x + s.w * 0.5 - 6, H);
      ctx.stroke();

      // Faint magma vein on pillar base
      ctx.strokeStyle = `rgba(255, 112, 42, ${0.08 + Math.sin(time * 1.4 + s.x) * 0.04})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(s.x + s.w * 0.32, H - 20);
      ctx.lineTo(s.x + s.w * 0.42, H - 90);
      ctx.lineTo(s.x + s.w * 0.36, H - 140);
      ctx.stroke();
    }

    // 5. Drifting purple / orange / cyan vapor plumes
    ctx.save();
    for (const p of this.plumes) {
      const g = ctx.createRadialGradient(p.x, p.y, 6, p.x, p.y, p.r);
      g.addColorStop(0, p.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Floating glowing volcanic embers & alchemy motes
    for (const e of this.embers) {
      ctx.save();
      ctx.globalAlpha = e.alpha * (0.65 + 0.35 * Math.sin(time * 3 + e.sway));
      ctx.fillStyle = e.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = e.color;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. Subtle cavern vignette framing
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, 280, W * 0.5, H * 0.5, 790);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(4,2,10,0.52)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }
};
