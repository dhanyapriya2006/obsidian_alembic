/* ============================================================================
   OBSIDIAN ALEMBIC — Particle Engine & Floating Diegetic Popups
   ============================================================================ */

window.OA = window.OA || {};

OA.Particles = {
  items: [],
  popups: [],

  clear() {
    this.items = [];
    this.popups = [];
  },

  spawn(opts) {
    this.items.push({
      x: opts.x,
      y: opts.y,
      vx: opts.vx || 0,
      vy: opts.vy || 0,
      size: opts.size || 4,
      endSize: opts.endSize !== undefined ? opts.endSize : 0.5,
      color: opts.color || "#ffffff",
      alpha: opts.alpha !== undefined ? opts.alpha : 1,
      life: opts.life || 0.6,
      maxLife: opts.life || 0.6,
      gravity: opts.gravity || 0,
      shape: opts.shape || "circle",
      rotation: opts.rotation || 0,
      vRot: opts.vRot || 0,
      glow: !!opts.glow
    });
  },

  popup(x, y, text, color = "#ffd166", duration = 1.15) {
    this.popups.push({
      x,
      y,
      text,
      color,
      life: duration,
      maxLife: duration,
      vy: -42
    });
  },

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rotation += p.vRot * dt;
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
        continue;
      }
      pop.y += pop.vy * dt;
      pop.vy *= 0.96;
    }
  },

  draw(ctx) {
    for (const p of this.items) {
      const t = 1 - p.life / p.maxLife;
      const r = OA.Utils.lerp(p.size, p.endSize, t);
      const a = p.alpha * (1 - t);
      if (a <= 0.01 || r <= 0.1) continue;

      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.glow) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;
      }

      if (p.shape === "diamond") {
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.72, 0);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === "shard") {
        ctx.beginPath();
        ctx.moveTo(-r, -r * 0.5);
        ctx.lineTo(r * 0.9, -r * 0.2);
        ctx.lineTo(r * 0.2, r);
        ctx.lineTo(-r * 0.7, r * 0.6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const pop of this.popups) {
      const t = 1 - pop.life / pop.maxLife;
      const a = t < 0.7 ? 1 : (1 - t) / 0.3;
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = "800 15px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(8, 5, 16, 0.9)";
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.shadowBlur = 10;
      ctx.shadowColor = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  },

  burst(x, y, color, count = 16, speed = 180, shape = "diamond") {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + OA.Utils.rand(-0.25, 0.25);
      const spd = OA.Utils.rand(speed * 0.4, speed);
      this.spawn({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: OA.Utils.rand(3, 6.5),
        endSize: 0.4,
        color,
        life: OA.Utils.rand(0.32, 0.65),
        shape,
        glow: true,
        gravity: shape === "shard" ? 420 : 40
      });
    }
  },

  steamVent(x, y, count = 26) {
    for (let i = 0; i < count; i++) {
      this.spawn({
        x: x + OA.Utils.rand(-18, 18),
        y: y + OA.Utils.rand(-8, 4),
        vx: OA.Utils.rand(-65, 65),
        vy: OA.Utils.rand(-210, -85),
        size: OA.Utils.rand(6, 13),
        endSize: OA.Utils.rand(20, 30),
        color: i % 3 === 0 ? "#8cf6ff" : "#d8f4ff",
        alpha: 0.55,
        life: OA.Utils.rand(0.55, 1.05),
        shape: "circle",
        glow: true
      });
    }
  },

  glassShatter(x, y, w) {
    for (let i = 0; i < 22; i++) {
      this.spawn({
        x: x + OA.Utils.rand(4, w - 4),
        y: y + OA.Utils.rand(0, 14),
        vx: OA.Utils.rand(-110, 110),
        vy: OA.Utils.rand(-120, 40),
        size: OA.Utils.rand(5, 10),
        endSize: 1,
        color: i % 2 === 0 ? "#8eefff" : "#d9f9ff",
        alpha: 0.85,
        life: OA.Utils.rand(0.55, 0.95),
        gravity: 640,
        shape: "shard",
        rotation: OA.Utils.rand(0, Math.PI * 2),
        vRot: OA.Utils.rand(-10, 10),
        glow: true
      });
    }
  },

  polaritySparks(x, y, colorA, colorB, count = 18) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = OA.Utils.rand(90, 260);
      this.spawn({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: OA.Utils.rand(3, 5.5),
        endSize: 0.5,
        color: i % 2 === 0 ? colorA : colorB,
        life: OA.Utils.rand(0.24, 0.48),
        shape: "diamond",
        glow: true
      });
    }
  },

  lavaSplash(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      this.spawn({
        x: x + OA.Utils.rand(-12, 12),
        y,
        vx: OA.Utils.rand(-140, 140),
        vy: OA.Utils.rand(-340, -120),
        size: OA.Utils.rand(3.5, 7),
        endSize: 1,
        color: i % 3 === 0 ? "#fff09c" : i % 2 === 0 ? "#ff922e" : "#ff421c",
        life: OA.Utils.rand(0.45, 0.8),
        gravity: 780,
        shape: "circle",
        glow: true
      });
    }
  },

  jumpDust(x, y) {
    for (let i = 0; i < 8; i++) {
      this.spawn({
        x: x + OA.Utils.rand(-10, 10),
        y,
        vx: OA.Utils.rand(-60, 60),
        vy: OA.Utils.rand(-35, -5),
        size: OA.Utils.rand(3, 5.5),
        endSize: 9,
        color: "#8e73bf",
        alpha: 0.45,
        life: OA.Utils.rand(0.22, 0.38),
        shape: "circle"
      });
    }
  }
};
