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
  }
};
