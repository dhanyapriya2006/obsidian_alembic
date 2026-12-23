/* ============================================================================
   OBSIDIAN ALEMBIC — Obsidian & Shattering Glass Platforms
   ============================================================================ */

window.OA = window.OA || {};

OA.Platform = class Platform {
  constructor(def) {
    this.id = def.id || "";
    this.x = def.x;
    this.y = def.y;
    this.w = def.w;
    this.h = def.h || 28;
    this.type = def.type || "obsidian"; // "obsidian" | "glass"
    this.oneWay = !!def.oneWay;

    // Glass shatter mechanics
    this.state = "solid"; // "solid" | "cracking" | "broken"
    this.crackDuration = def.crackDuration || 1.15;
    this.crackTimer = 0;
    this.respawnTime = def.respawnTime || OA.CONFIG.GLASS_RESPAWN_TIME;
    this.respawnTimer = 0;
    this.shakeOffset = 0;

    // Pre-generate deterministic crystal bevel facets
    this.facets = [];
    const count = Math.max(2, Math.floor(this.w / 62));
    for (let i = 0; i < count; i++) {
      this.facets.push({
        fx: (i / count) * this.w + 8,
        fw: Math.max(18, this.w / count - 12),
        tilt: (i % 2 === 0 ? 1 : -1) * 7
      });
    }
  }

  isSolid() {
    return this.state !== "broken";
  }

  triggerCrack() {
    if (this.type !== "glass" || this.state !== "solid") return;
    this.state = "cracking";
    this.crackTimer = this.crackDuration;
    OA.Audio.playGlassCrack();
  }

  update(dt) {
    if (this.type !== "glass") return;

    if (this.state === "cracking") {
      this.crackTimer -= dt;
      const intensity = 1 - OA.Utils.clamp(this.crackTimer / this.crackDuration, 0, 1);
      this.shakeOffset = (Math.random() - 0.5) * (3 + intensity * 5);

      if (this.crackTimer <= 0) {
        this.state = "broken";
        this.respawnTimer = this.respawnTime;
        this.shakeOffset = 0;
        OA.Audio.playGlassShatter();
        OA.Particles.glassShatter(this.x, this.y, this.w);
      }
    } else if (this.state === "broken") {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.state = "solid";
        this.crackTimer = 0;
        OA.Particles.burst(this.x + this.w * 0.5, this.y + this.h * 0.5, "#80e8ff", 10, 95, "diamond");
      }
    }
  }

  draw(ctx, time) {
    if (this.type === "glass") {
      this._drawGlass(ctx, time);
    } else {
      this._drawObsidian(ctx, time);
    }
  }

  _drawObsidian(ctx, time) {
    const { x, y, w, h } = this;

    // Drop shadow underneath platform
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
    OA.Utils.roundRectPath(ctx, x + 2, y + 6, w, h, 6);
    ctx.fill();

    // Main obsidian body
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
    bodyGrad.addColorStop(0, "#2f2454");
    bodyGrad.addColorStop(0.28, "#19132c");
    bodyGrad.addColorStop(1, "#0b0816");
    ctx.fillStyle = bodyGrad;
    OA.Utils.roundRectPath(ctx, x, y, w, h, 5);
    ctx.fill();

    // Angular volcanic glass facets
    ctx.fillStyle = "rgba(180, 146, 255, 0.08)";
    for (const f of this.facets) {
      ctx.beginPath();
      ctx.moveTo(x + f.fx, y + 4);
      ctx.lineTo(x + f.fx + f.fw, y + 4);
      ctx.lineTo(x + f.fx + f.fw - f.tilt, y + h - 3);
      ctx.lineTo(x + f.fx + f.tilt, y + h - 3);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp glossy top ledge highlight
    const rimGrad = ctx.createLinearGradient(x, y, x + w, y);
    rimGrad.addColorStop(0, "rgba(145, 114, 224, 0.45)");
    rimGrad.addColorStop(0.5, "rgba(210, 184, 255, 0.85)");
    rimGrad.addColorStop(1, "rgba(145, 114, 224, 0.45)");
    ctx.fillStyle = rimGrad;
    OA.Utils.roundRectPath(ctx, x + 2, y, w - 4, 4, 2);
    ctx.fill();

    // Subtle molten underside reflection
    const underAlpha = 0.25 + 0.1 * Math.sin(time * 2 + x * 0.02);
    ctx.strokeStyle = `rgba(255, 108, 38, ${underAlpha})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h - 1);
    ctx.lineTo(x + w - 8, y + h - 1);
    ctx.stroke();

    // Outer crystalline border
    ctx.strokeStyle = "rgba(128, 96, 200, 0.52)";
    ctx.lineWidth = 1.25;
    OA.Utils.roundRectPath(ctx, x, y, w, h, 5);
    ctx.stroke();
    ctx.restore();
  }

  _drawGlass(ctx, time) {
    const x = this.x + this.shakeOffset;
    const { y, w, h } = this;

    ctx.save();
    if (this.state === "broken") {
      // Faint ghost outline showing where glass will reform
      const reformT = 1 - OA.Utils.clamp(this.respawnTimer / this.respawnTime, 0, 1);
      ctx.strokeStyle = `rgba(120, 232, 255, ${0.18 + reformT * 0.3})`;
      ctx.setLineDash([7, 6]);
      ctx.lineWidth = 1.5;
      OA.Utils.roundRectPath(ctx, x, y, w, h, 5);
      ctx.stroke();
      ctx.setLineDash([]);

      // Tiny progress fill along top edge
      ctx.fillStyle = "rgba(92, 230, 255, 0.45)";
      ctx.fillRect(x + 4, y + h * 0.5 - 1.5, (w - 8) * reformT, 3);
      ctx.restore();
      return;
    }

    const cracking = this.state === "cracking";
    const pulse = 0.5 + 0.5 * Math.sin(time * (cracking ? 18 : 3.2));

    const grad = ctx.createLinearGradient(x, y, x, y + h);
    if (cracking) {
      grad.addColorStop(0, "rgba(255, 224, 180, 0.52)");
      grad.addColorStop(1, "rgba(255, 112, 92, 0.32)");
    } else {
      grad.addColorStop(0, "rgba(138, 240, 255, 0.42)");
      grad.addColorStop(1, "rgba(42, 132, 198, 0.25)");
    }
    ctx.fillStyle = grad;
    ctx.shadowBlur = cracking ? 14 : 8;
    ctx.shadowColor = cracking ? "#ff925e" : "#44dfff";
    OA.Utils.roundRectPath(ctx, x, y, w, h, 5);
    ctx.fill();

    // Diagonal glass sheen streaks
    ctx.shadowBlur = 0;
    ctx.strokeStyle = cracking ? "rgba(255, 240, 220, 0.85)" : "rgba(220, 250, 255, 0.48)";
    ctx.lineWidth = 1.4;
    for (let sx = 14; sx < w - 10; sx += 26) {
      ctx.beginPath();
      ctx.moveTo(x + sx, y + 3);
      ctx.lineTo(x + sx - 8, y + h - 3);
      ctx.stroke();
    }

    // Fracture cracks appear during cracking state
    if (cracking) {
      ctx.strokeStyle = "#fff8ee";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.22, y);
      ctx.lineTo(x + w * 0.28, y + h * 0.52);
      ctx.lineTo(x + w * 0.18, y + h);
      ctx.moveTo(x + w * 0.55, y);
      ctx.lineTo(x + w * 0.48, y + h * 0.6);
      ctx.lineTo(x + w * 0.62, y + h);
      ctx.moveTo(x + w * 0.78, y + 2);
      ctx.lineTo(x + w * 0.74, y + h - 2);
      ctx.stroke();
    }

    ctx.strokeStyle = cracking
      ? `rgba(255, 192, 145, ${0.7 + pulse * 0.3})`
      : `rgba(140, 242, 255, ${0.65 + pulse * 0.25})`;
    ctx.lineWidth = 1.6;
    OA.Utils.roundRectPath(ctx, x, y, w, h, 5);
    ctx.stroke();
    ctx.restore();
  }
};
