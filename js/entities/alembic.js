/* ============================================================================
   OBSIDIAN ALEMBIC — Vapor Fractions & Condensing Alembic Machine
   ============================================================================ */

window.OA = window.OA || {};

OA.VaporColors = {
  cyan: { main: "#36e8ff", glow: "#10b8e8", soft: "rgba(54, 232, 255, 0.35)", label: "Cyan" },
  purple: { main: "#b76cff", glow: "#8c37e8", soft: "rgba(183, 108, 255, 0.35)", label: "Purple" },
  orange: { main: "#ff8c3a", glow: "#ff5c1a", soft: "rgba(255, 140, 58, 0.35)", label: "Orange" }
};

OA.VaporTarget = class VaporTarget {
  constructor(def) {
    this.id = def.id;
    this.x = def.x;
    this.y = def.y;
    this.flavor = def.flavor || "cyan"; // "cyan" | "purple" | "orange"
    this.label = def.label || `${OA.VaporColors[this.flavor].label} Vapor`;
    this.collected = false;
    this.delivered = false;
    this.radius = 22;
    this.phase = Math.random() * Math.PI * 2;
  }

  getHitbox() {
    return { x: this.x - 22, y: this.y - 34, w: 44, h: 48 };
  }

  update(dt) {
    this.phase += dt * 2.6;
    if (!this.collected && Math.random() < dt * 9) {
      const col = OA.VaporColors[this.flavor].main;
      OA.Particles.spawn({
        x: this.x + OA.Utils.rand(-12, 12),
        y: this.y - 6,
        vx: OA.Utils.rand(-16, 16),
        vy: OA.Utils.rand(-52, -22),
        size: OA.Utils.rand(3.5, 7),
        endSize: 0.5,
        color: col,
        alpha: 0.72,
        life: OA.Utils.rand(0.55, 1.0),
        shape: "circle",
        glow: true
      });
    }
  }

  draw(ctx, time) {
    if (this.collected) return;
    const palette = OA.VaporColors[this.flavor];
    const bob = Math.sin(time * 3 + this.phase) * 4.5;
    const x = this.x;
    const y = this.y + bob;

    ctx.save();

    // Vertical beacon plume so target reads immediately across the quarry
    const plume = ctx.createLinearGradient(x, y - 92, x, y + 18);
    plume.addColorStop(0, "rgba(0,0,0,0)");
    plume.addColorStop(1, palette.soft);
    ctx.fillStyle = plume;
    ctx.fillRect(x - 16, y - 92, 32, 110);

    // Radiant halo around flask
    const halo = ctx.createRadialGradient(x, y, 4, x, y, 42);
    halo.addColorStop(0, palette.soft);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, 42, 0, Math.PI * 2);
    ctx.fill();

    // Magical alchemy flask body
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(18, 16, 36, 0.78)";
    ctx.strokeStyle = "#e8f6ff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(6, -18);
    ctx.lineTo(6, -8);
    ctx.quadraticCurveTo(18, 4, 15, 14);
    ctx.quadraticCurveTo(12, 20, 0, 20);
    ctx.quadraticCurveTo(-12, 20, -15, 14);
    ctx.quadraticCurveTo(-18, 4, -6, -8);
    ctx.closePath();
    ctx.fill();

    // Swirling luminous vapor liquid inside flask
    ctx.save();
    ctx.clip();
    ctx.fillStyle = palette.main;
    ctx.shadowBlur = 14;
    ctx.shadowColor = palette.glow;
    ctx.beginPath();
    ctx.moveTo(-20, 22);
    for (let sx = -20; sx <= 20; sx += 5) {
      ctx.lineTo(sx, 2 + Math.sin(time * 5 + sx * 0.22) * 3);
    }
    ctx.lineTo(20, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Re-stroke glass rim & cork lip
    ctx.strokeStyle = "#e6f4ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(6, -18);
    ctx.lineTo(6, -8);
    ctx.quadraticCurveTo(18, 4, 15, 14);
    ctx.quadraticCurveTo(12, 20, 0, 20);
    ctx.quadraticCurveTo(-12, 20, -15, 14);
    ctx.quadraticCurveTo(-18, 4, -6, -8);
    ctx.closePath();
    ctx.stroke();

    // Brass collar ring
    ctx.fillStyle = "#f2be6b";
    ctx.fillRect(-8, -21, 16, 4);

    // Highlight specular streak
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-3, 5, 8, Math.PI * 0.8, Math.PI * 1.32);
    ctx.stroke();

    // Label below flask
    ctx.font = "700 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = palette.main;
    ctx.fillText(this.label.toUpperCase(), 0, 34);

    ctx.restore();
  }
};

OA.Alembic = class Alembic {
  constructor(def) {
    this.x = def.x; // center X
    this.y = def.y; // base Y resting on platform
    this.w = 82;
    this.h = 104;
    this.hovered = false;
    this.ventFlash = 0;
    this.ventCooldownRatio = 0;
    this.condenseFlash = 0;
    this.condensedColors = [];
    this.targetCount = 1;
  }

  getBounds() {
    return {
      x: this.x - this.w * 0.5,
      y: this.y - this.h,
      w: this.w,
      h: this.h
    };
  }

  containsPoint(px, py) {
    return OA.Utils.pointInRect(px, py, {
      x: this.x - 48,
      y: this.y - this.h - 14,
      w: 96,
      h: this.h + 18
    });
  }

  triggerVentEffect() {
    this.ventFlash = 0.65;
    OA.Particles.steamVent(this.x, this.y - this.h + 8, 28);
  }

  triggerCondenseEffect(flavor) {
    this.condenseFlash = 1.0;
    this.condensedColors.push(flavor);
    const col = OA.VaporColors[flavor].main;
    OA.Particles.burst(this.x, this.y - 44, col, 28, 220, "diamond");
  }

  update(dt, heatPct) {
    if (this.ventFlash > 0) this.ventFlash = Math.max(0, this.ventFlash - dt);
    if (this.condenseFlash > 0) this.condenseFlash = Math.max(0, this.condenseFlash - dt);

    // Emit heat vapor proportional to temperature
    if (Math.random() < dt * (2 + heatPct * 0.14)) {
      const col = heatPct >= 78 ? "#ff4e52" : heatPct >= 52 ? "#ffaa44" : "#80e8ff";
      OA.Particles.spawn({
        x: this.x + OA.Utils.rand(-10, 10),
        y: this.y - this.h + 2,
        vx: OA.Utils.rand(-18, 18),
        vy: OA.Utils.rand(-70, -30),
        size: OA.Utils.rand(4, 8),
        endSize: 16,
        color: col,
        alpha: 0.42,
        life: OA.Utils.rand(0.5, 0.9),
        shape: "circle",
        glow: heatPct >= 74
      });
    }
  }

  draw(ctx, time, heatPct, playerCarrying, ventReady) {
    const { x, y } = this;
    const isHot = heatPct >= OA.CONFIG.HEAT_HOT;
    const isCrit = heatPct >= OA.CONFIG.HEAT_CRITICAL;
    const shakeX = isCrit ? (Math.random() - 0.5) * 4 : 0;

    ctx.save();
    ctx.translate(x + shakeX, y);

    // Clickable interactive glow when hovered or carrying vapor
    if (this.hovered || playerCarrying || isHot) {
      const glowCol = playerCarrying
        ? OA.VaporColors[playerCarrying].soft
        : isCrit
        ? "rgba(255, 58, 72, 0.42)"
        : "rgba(96, 232, 255, 0.28)";
      const halo = ctx.createRadialGradient(0, -48, 10, 0, -48, 68);
      halo.addColorStop(0, glowCol);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, -48, 68, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ornate obsidian-brass tripod pedestal
    ctx.fillStyle = "#2b1c12";
    ctx.strokeStyle = "#d99d4e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(-22, -20);
    ctx.lineTo(22, -20);
    ctx.lineTo(36, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small internal furnace flame under flask
    const flameH = 8 + (heatPct / 100) * 14 + Math.sin(time * 16) * 2.5;
    const flameGrad = ctx.createLinearGradient(0, -2, 0, -flameH - 2);
    flameGrad.addColorStop(0, "#ff471a");
    flameGrad.addColorStop(0.55, "#ffae36");
    flameGrad.addColorStop(1, "#fff5a8");
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(-14, -2);
    ctx.quadraticCurveTo(0, -flameH * 1.4, 14, -2);
    ctx.closePath();
    ctx.fill();

    // Coiled copper condenser tube curving out right
    ctx.strokeStyle = "#d89c4c";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(8, -82);
    ctx.bezierCurveTo(38, -94, 46, -54, 28, -36);
    ctx.stroke();

    // Main alembic glass bulb
    ctx.fillStyle = "rgba(18, 15, 34, 0.85)";
    ctx.beginPath();
    ctx.arc(0, -46, 30, 0, Math.PI * 2);
    ctx.fill();

    // Bubbling liquid color inside alembic (mixes condensed colors or reflects heat)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -46, 27, 0, Math.PI * 2);
    ctx.clip();

    let liqTop = "#3de0ff";
    let liqBot = "#7e3ff2";
    if (this.ventFlash > 0) {
      liqTop = "#b2fbff";
      liqBot = "#2ec4ff";
    } else if (isCrit) {
      liqTop = "#ffce66";
      liqBot = "#ff2e4c";
    } else if (this.condensedColors.length > 0) {
      const latest = this.condensedColors[this.condensedColors.length - 1];
      liqTop = OA.VaporColors[latest].main;
      liqBot = OA.VaporColors[latest].glow;
    }

    const levelY = -44 - Math.sin(time * 2.4) * 2 - (heatPct / 100) * 8;
    const lg = ctx.createLinearGradient(0, levelY, 0, -16);
    lg.addColorStop(0, liqTop);
    lg.addColorStop(1, liqBot);
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(-32, -12);
    for (let sx = -32; sx <= 32; sx += 8) {
      ctx.lineTo(sx, levelY + Math.sin(time * (4 + heatPct * 0.08) + sx * 0.16) * 3);
    }
    ctx.lineTo(32, -12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Glass dome neck & brass cap
    ctx.strokeStyle = this.hovered ? "#ffffff" : isCrit ? "#ff687c" : "#e5f6ff";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -46, 30, 0, Math.PI * 2);
    ctx.stroke();

    // Alembic neck
    ctx.fillStyle = "rgba(22, 18, 42, 0.85)";
    ctx.fillRect(-10, -90, 20, 18);
    ctx.strokeRect(-10, -90, 20, 18);

    // Brass valve cap (clickable to vent steam!)
    ctx.fillStyle = ventReady ? "#ffd166" : "#8c7050";
    OA.Utils.roundRectPath(ctx, -14, -98, 28, 10, 4);
    ctx.fill();
    ctx.strokeStyle = "#5c3b16";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Diegetic vent cooldown ring around bulb when recharging
    if (!ventReady && this.ventCooldownRatio > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(110, 240, 255, 0.85)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      const endAng = -Math.PI * 0.5 + (1 - this.ventCooldownRatio) * Math.PI * 2;
      ctx.arc(0, -46, 36, -Math.PI * 0.5, endAng);
      ctx.stroke();
      ctx.restore();
    }

    // Specular curved glass highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.62)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-3, -46, 21, Math.PI * 0.9, Math.PI * 1.38);
    ctx.stroke();

    // Diegetic action badge above alembic
    ctx.textAlign = "center";
    if (playerCarrying) {
      const col = OA.VaporColors[playerCarrying].main;
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.fillStyle = col;
      ctx.shadowBlur = 8;
      ctx.shadowColor = col;
      ctx.fillText("▼ CONDENSE ELIXIR ▼", 0, -110 + Math.sin(time * 6) * 3);
    } else if (isHot) {
      ctx.font = "800 11px system-ui, sans-serif";
      ctx.fillStyle = "#ff8596";
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#ff2e4c";
      ctx.fillText("CLICK / E TO VENT!", 0, -110 + Math.sin(time * 8) * 2.5);
    } else {
      ctx.font = "700 10px system-ui, sans-serif";
      ctx.fillStyle = "rgba(235, 224, 255, 0.78)";
      ctx.fillText("ALEMBIC · CLICK VENT", 0, -108);
    }

    ctx.restore();
  }
};
