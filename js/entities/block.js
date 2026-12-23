/* ============================================================================
   OBSIDIAN ALEMBIC — Polarity Blocks (+ / -), Spawners & Bridge Sockets
   ============================================================================ */

window.OA = window.OA || {};

OA.PolarityBlock = class PolarityBlock {
  constructor(id, x, y, polarity) {
    this.id = id;
    this.size = OA.CONFIG.BLOCK_SIZE;
    this.x = x;
    this.y = y;
    this.polarity = polarity; // "+" | "-"
    this.socketId = null;
    this.dragging = false;
    this.hovered = false;
    this.repelFlash = 0;
    this.pulseOffset = Math.random() * Math.PI * 2;
    this.vx = 0;
    this.vy = 0;
    this.dragOffsetX = 0;
    this.dragOffsetY = 0;
  }

  getCenter() {
    return { x: this.x + this.size * 0.5, y: this.y + this.size * 0.5 };
  }

  containsPoint(px, py) {
    const pad = 6;
    return (
      px >= this.x - pad &&
      px <= this.x + this.size + pad &&
      py >= this.y - pad &&
      py <= this.y + this.size + pad
    );
  }

  update(dt) {
    if (this.repelFlash > 0) this.repelFlash = Math.max(0, this.repelFlash - dt);

    if (!this.dragging && (Math.abs(this.vx) > 2 || Math.abs(this.vy) > 2)) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.84;
      this.vy *= 0.84;
      this.x = OA.Utils.clamp(this.x, 24, OA.CONFIG.WIDTH - this.size - 24);
      this.y = OA.Utils.clamp(this.y, 72, OA.CONFIG.HEIGHT - this.size - 56);
    }
  }

  draw(ctx, time) {
    const { x, y, size, polarity } = this;
    const isPos = polarity === "+";
    const pulse = 0.5 + 0.5 * Math.sin(time * 4 + this.pulseOffset);

    const mainCol = isPos ? "#ffb24a" : "#48dcff";
    const glowCol = isPos ? "#ff7724" : "#1ea4eb";
    const darkCol = isPos ? "#4a220a" : "#0b2e47";

    ctx.save();
    if (this.dragging) {
      ctx.translate(x + size * 0.5, y + size * 0.5);
      ctx.scale(1.12, 1.12);
      ctx.translate(-(x + size * 0.5), -(y + size * 0.5));
    }

    // Outer rune aura
    ctx.shadowBlur = this.repelFlash > 0 ? 28 : this.hovered || this.dragging ? 24 : 12 + pulse * 6;
    ctx.shadowColor = this.repelFlash > 0 ? "#ff3b56" : glowCol;

    // Beveled obsidian-metal cube body
    const bg = ctx.createLinearGradient(x, y, x + size, y + size);
    bg.addColorStop(0, this.repelFlash > 0 ? "#6e1928" : isPos ? "#663414" : "#134769");
    bg.addColorStop(0.55, darkCol);
    bg.addColorStop(1, "#0b0916");
    ctx.fillStyle = bg;
    OA.Utils.roundRectPath(ctx, x, y, size, size, 9);
    ctx.fill();

    // Inner bevel frame
    ctx.shadowBlur = 0;
    ctx.strokeStyle = this.repelFlash > 0 ? "#ff526b" : this.hovered || this.dragging ? "#ffffff" : mainCol;
    ctx.lineWidth = this.socketId ? 2.6 : 2;
    OA.Utils.roundRectPath(ctx, x + 1, y + 1, size - 2, size - 2, 8);
    ctx.stroke();

    // Corner rivets
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    const rOff = 7;
    for (const [rx, ry] of [
      [x + rOff, y + rOff],
      [x + size - rOff, y + rOff],
      [x + rOff, y + size - rOff],
      [x + size - rOff, y + size - rOff]
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp polarity glyph (+ or −)
    ctx.strokeStyle = this.repelFlash > 0 ? "#ff889a" : mainCol;
    ctx.lineWidth = 4.6;
    ctx.lineCap = "round";
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.repelFlash > 0 ? "#ff2c48" : glowCol;
    const cx = x + size * 0.5;
    const cy = y + size * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx + 10, cy);
    if (isPos) {
      ctx.moveTo(cx, cy - 10);
      ctx.lineTo(cx, cy + 10);
    }
    ctx.stroke();

    // Tiny lock indicator dot when snapped into a socket
    if (this.socketId) {
      ctx.shadowBlur = 6;
      ctx.fillStyle = "#5cffd6";
      ctx.beginPath();
      ctx.arc(cx, y - 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
};

OA.PolaritySocket = class PolaritySocket {
  constructor(def) {
    this.id = def.id;
    this.pairId = def.pairId;
    this.x = def.x;
    this.y = def.y;
    this.size = OA.CONFIG.BLOCK_SIZE;
    this.hintPolarity = def.hintPolarity || null; // optional visual guide
    this.blockId = null;
  }

  getCenter() {
    return { x: this.x + this.size * 0.5, y: this.y + this.size * 0.5 };
  }

  draw(ctx, time, isDragActive, draggedPolarity) {
    const { x, y, size } = this;
    const cx = x + size * 0.5;
    const cy = y + size * 0.5;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.6 + x * 0.02);

    ctx.save();
    const empty = !this.blockId;
    const highlight = empty && isDragActive;

    const ringCol =
      this.hintPolarity === "+"
        ? "rgba(255, 178, 74,"
        : this.hintPolarity === "-"
        ? "rgba(72, 220, 255,"
        : "rgba(195, 152, 255,";

    if (highlight) {
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.95);
      g.addColorStop(0, draggedPolarity === "+" ? "rgba(255, 178, 74, 0.25)" : "rgba(72, 220, 255, 0.25)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.95, 0, Math.PI * 2);
      ctx.fill();
    }

    // Recessed socket frame
    ctx.fillStyle = "rgba(10, 7, 20, 0.72)";
    OA.Utils.roundRectPath(ctx, x - 3, y - 3, size + 6, size + 6, 10);
    ctx.fill();

    ctx.setLineDash(empty ? [6, 4] : []);
    ctx.strokeStyle = empty
      ? `${ringCol} ${0.42 + pulse * 0.35 + (highlight ? 0.2 : 0)})`
      : "rgba(92, 255, 214, 0.65)";
    ctx.lineWidth = highlight ? 2.4 : 1.8;
    OA.Utils.roundRectPath(ctx, x - 3, y - 3, size + 6, size + 6, 10);
    ctx.stroke();
    ctx.setLineDash([]);

    if (empty) {
      ctx.font = "700 18px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = `${ringCol} ${0.45 + pulse * 0.25})`;
      ctx.fillText(this.hintPolarity === "-" ? "−" : this.hintPolarity === "+" ? "+" : "◊", cx, cy + 1);
    }

    ctx.restore();
  }
};

OA.BlockSpawner = class BlockSpawner {
  constructor(def) {
    this.id = def.id;
    this.x = def.x;
    this.y = def.y;
    this.w = 48;
    this.h = 46;
    this.polarity = def.polarity; // "+" | "-"
    this.label = def.label || (def.polarity === "+" ? "+ BLOCK" : "− BLOCK");
    this.cooldown = 0;
    this.hovered = false;
  }

  containsPoint(px, py) {
    return px >= this.x - 4 && px <= this.x + this.w + 4 && py >= this.y - 4 && py <= this.y + this.h + 4;
  }

  update(dt) {
    if (this.cooldown > 0) this.cooldown = Math.max(0, this.cooldown - dt);
  }

  draw(ctx, time) {
    const { x, y, w, h, polarity } = this;
    const isPos = polarity === "+";
    const main = isPos ? "#ffb24a" : "#48dcff";
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.8);

    ctx.save();
    ctx.shadowBlur = this.hovered ? 22 : 10 + pulse * 4;
    ctx.shadowColor = isPos ? "#ff822e" : "#22b8ff";

    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, isPos ? "#542a12" : "#113a59");
    grad.addColorStop(1, "#120c20");
    ctx.fillStyle = grad;
    OA.Utils.roundRectPath(ctx, x, y, w, h, 10);
    ctx.fill();

    ctx.strokeStyle = this.hovered ? "#ffffff" : main;
    ctx.lineWidth = this.hovered ? 2.4 : 1.8;
    OA.Utils.roundRectPath(ctx, x, y, w, h, 10);
    ctx.stroke();

    // Symbol
    ctx.shadowBlur = 8;
    ctx.font = "800 22px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = main;
    ctx.fillText(isPos ? "+" : "−", x + w * 0.5, y + h * 0.44);

    ctx.shadowBlur = 0;
    ctx.font = "700 8.5px system-ui, sans-serif";
    ctx.fillStyle = "rgba(244, 238, 255, 0.8)";
    ctx.fillText("SPAWN", x + w * 0.5, y + h - 8);
    ctx.restore();
  }
};
