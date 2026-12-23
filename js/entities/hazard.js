/* ============================================================================
   OBSIDIAN ALEMBIC — Lava Pools, Pyro Orbs & Cryo Coolant Nodes
   ============================================================================ */

window.OA = window.OA || {};

OA.LavaPool = class LavaPool {
  constructor(def) {
    this.x = def.x;
    this.y = def.y;
    this.w = def.w;
    this.h = def.h || 62;
    this.bubbles = [];
    const count = Math.max(3, Math.floor(this.w / 95));
    for (let i = 0; i < count; i++) {
      this.bubbles.push({
        ox: OA.Utils.rand(18, this.w - 18),
        phase: Math.random() * Math.PI * 2,
        speed: OA.Utils.rand(1.2, 2.4),
        maxR: OA.Utils.rand(5, 10)
      });
    }
  }

  getHitbox() {
    return { x: this.x + 6, y: this.y + 8, w: this.w - 12, h: this.h - 8 };
  }

  update(dt) {
    if (Math.random() < dt * (this.w / 240)) {
      OA.Particles.spawn({
        x: this.x + OA.Utils.rand(10, this.w - 10),
        y: this.y + 4,
        vx: OA.Utils.rand(-18, 18),
        vy: OA.Utils.rand(-65, -24),
        size: OA.Utils.rand(2, 4),
        endSize: 0.4,
        color: Math.random() < 0.35 ? "#fff09c" : "#ff6b26",
        life: OA.Utils.rand(0.45, 0.9),
        glow: true
      });
    }
  }

  draw(ctx, time) {
    const { x, y, w, h } = this;
    ctx.save();

    // Upward molten glow haze
    const glow = ctx.createLinearGradient(0, y - 48, 0, y + 18);
    glow.addColorStop(0, "rgba(255, 78, 24, 0)");
    glow.addColorStop(1, "rgba(255, 84, 24, 0.36)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 10, y - 48, w + 20, 66);

    // Wavy lava surface path
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 6);
    const step = 22;
    for (let sx = 0; sx <= w; sx += step) {
      const wave = Math.sin(time * 3.1 + (x + sx) * 0.045) * 4.2 + Math.cos(time * 1.9 + sx * 0.08) * 1.8;
      ctx.lineTo(x + sx, y + 6 + wave);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, "#fff09c");
    grad.addColorStop(0.16, "#ff922e");
    grad.addColorStop(0.48, "#ff3c14");
    grad.addColorStop(1, "#7c110d");
    ctx.fillStyle = grad;
    ctx.fill();

    // Incandescent top crest
    ctx.strokeStyle = "#fff4bd";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let sx = 0; sx <= w; sx += step) {
      const wave = Math.sin(time * 3.1 + (x + sx) * 0.045) * 4.2 + Math.cos(time * 1.9 + sx * 0.08) * 1.8;
      if (sx === 0) ctx.moveTo(x + sx, y + 6 + wave);
      else ctx.lineTo(x + sx, y + 6 + wave);
    }
    ctx.stroke();

    // Animated magma bubbles
    for (const b of this.bubbles) {
      const cycle = (Math.sin(time * b.speed + b.phase) + 1) * 0.5;
      const r = b.maxR * Math.sin(cycle * Math.PI);
      if (r < 1.2) continue;
      ctx.fillStyle = "#ffe98e";
      ctx.beginPath();
      ctx.arc(x + b.ox, y + 7 - r * 0.3, r, Math.PI, 0);
      ctx.fill();
    }

    ctx.restore();
  }
};

OA.HazardOrb = class HazardOrb {
  constructor(def) {
    this.ax = def.ax;
    this.ay = def.ay;
    this.bx = def.bx;
    this.by = def.by;
    this.x = def.ax;
    this.y = def.ay;
    this.r = def.r || 15;
    this.speed = def.speed || 0.7;
    this.phase = def.phase || 0;
  }

  update(dt) {
    this.phase += dt * this.speed;
    const t = (Math.sin(this.phase) + 1) * 0.5;
    this.x = OA.Utils.lerp(this.ax, this.bx, t);
    this.y = OA.Utils.lerp(this.ay, this.by, t);

    if (Math.random() < dt * 14) {
      OA.Particles.spawn({
        x: this.x + OA.Utils.rand(-6, 6),
        y: this.y + OA.Utils.rand(-6, 6),
        vx: OA.Utils.rand(-20, 20),
        vy: OA.Utils.rand(-25, 10),
        size: OA.Utils.rand(2, 4.5),
        endSize: 0.4,
        color: Math.random() < 0.4 ? "#ffe484" : "#ff4b2b",
        life: 0.35,
        glow: true
      });
    }
  }

  getHitbox() {
    const pad = 4;
    return {
      x: this.x - this.r + pad,
      y: this.y - this.r + pad,
      w: (this.r - pad) * 2,
      h: (this.r - pad) * 2
    };
  }

  draw(ctx, time) {
    ctx.save();
    // Faint patrol rail line
    ctx.strokeStyle = "rgba(255, 100, 50, 0.2)";
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.ax, this.ay);
    ctx.lineTo(this.bx, this.by);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer fiery halo
    const halo = ctx.createRadialGradient(this.x, this.y, 2, this.x, this.y, this.r * 2.1);
    halo.addColorStop(0, "rgba(255, 224, 120, 0.85)");
    halo.addColorStop(0.42, "rgba(255, 82, 24, 0.55)");
    halo.addColorStop(1, "rgba(255, 42, 18, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Rotating spiky obsidian-ember core
    ctx.translate(this.x, this.y);
    ctx.rotate(time * 2.8);
    ctx.fillStyle = "#ff4d24";
    ctx.strokeStyle = "#fff199";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const ang = (i / (spikes * 2)) * Math.PI * 2;
      const rad = i % 2 === 0 ? this.r + 3 : this.r * 0.62;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff8c4";
    ctx.beginPath();
    ctx.arc(0, 0, this.r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};

OA.CryoNode = class CryoNode {
  constructor(def) {
    this.x = def.x;
    this.y = def.y;
    this.r = 14;
    this.available = true;
    this.respawnTimer = 0;
  }

  update(dt) {
    if (!this.available) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.available = true;
        OA.Particles.burst(this.x, this.y, "#68f3ff", 10, 80, "diamond");
      }
    }
  }

  collect() {
    if (!this.available) return false;
    this.available = false;
    this.respawnTimer = OA.CONFIG.CRYO_RESPAWN_TIME;
    return true;
  }

  draw(ctx, time) {
    const bob = Math.sin(time * 3.2 + this.x * 0.05) * 4;
    const cy = this.y + bob;
    ctx.save();

    if (!this.available) {
      const prog = 1 - OA.Utils.clamp(this.respawnTimer / OA.CONFIG.CRYO_RESPAWN_TIME, 0, 1);
      ctx.strokeStyle = "rgba(104, 243, 255, 0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 12, -Math.PI * 0.5, -Math.PI * 0.5 + prog * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const halo = ctx.createRadialGradient(this.x, cy, 2, this.x, cy, 28);
    halo.addColorStop(0, "rgba(170, 252, 255, 0.85)");
    halo.addColorStop(0.45, "rgba(54, 224, 255, 0.35)");
    halo.addColorStop(1, "rgba(54, 224, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(this.x, cy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Diamond cryo crystal
    ctx.translate(this.x, cy);
    ctx.fillStyle = "#5eeeff";
    ctx.strokeStyle = "#e8fdff";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(10, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-10, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(4, -1);
    ctx.lineTo(0, 3);
    ctx.lineTo(-4, -1);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
};
