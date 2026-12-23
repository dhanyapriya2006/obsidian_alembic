/* ============================================================================
   OBSIDIAN ALEMBIC — Polarity Bridge Connections (+ / - Stable, Same Repels)
   ============================================================================ */

window.OA = window.OA || {};

OA.Bridge = class Bridge {
  constructor(def) {
    this.id = def.id;
    this.socketAId = def.socketAId;
    this.socketBId = def.socketBId;
    this.active = false;
    this.repelState = false;
    this.repelTimer = 0;
    this.bounds = { x: 0, y: 0, w: 0, h: OA.CONFIG.BRIDGE_THICKNESS };
    this.arcPhase = Math.random() * Math.PI * 2;
  }

  recompute(sockets, blocks) {
    const sa = sockets.find((s) => s.id === this.socketAId);
    const sb = sockets.find((s) => s.id === this.socketBId);
    if (!sa || !sb) return { status: "missing" };

    const left = sa.x <= sb.x ? sa : sb;
    const right = sa.x <= sb.x ? sb : sa;
    this.bounds = {
      x: left.x + left.size - 2,
      y: Math.min(left.y, right.y) + 12,
      w: Math.max(12, right.x - (left.x + left.size) + 4),
      h: OA.CONFIG.BRIDGE_THICKNESS
    };

    const ba = blocks.find((b) => b.id === sa.blockId);
    const bb = blocks.find((b) => b.id === sb.blockId);

    if (!ba || !bb) {
      this.active = false;
      this.repelState = false;
      return { status: "incomplete" };
    }

    if (ba.polarity !== bb.polarity) {
      const wasActive = this.active;
      this.active = true;
      this.repelState = false;
      return {
        status: wasActive ? "connected" : "newly_connected",
        midX: this.bounds.x + this.bounds.w * 0.5,
        midY: this.bounds.y + this.bounds.h * 0.5
      };
    }

    // Same polarity MUST NOT connect — trigger repulsion event!
    this.active = false;
    this.repelState = true;
    this.repelTimer = 0.7;
    return {
      status: "repel",
      blockA: ba,
      blockB: bb,
      socketA: sa,
      socketB: sb,
      midX: this.bounds.x + this.bounds.w * 0.5,
      midY: this.bounds.y + this.bounds.h * 0.5
    };
  }

  update(dt) {
    this.arcPhase += dt * 7;
    if (this.repelTimer > 0) {
      this.repelTimer = Math.max(0, this.repelTimer - dt);
      if (this.repelTimer <= 0) this.repelState = false;
    }
  }

  draw(ctx, time, sockets) {
    const sa = sockets.find((s) => s.id === this.socketAId);
    const sb = sockets.find((s) => s.id === this.socketBId);
    if (!sa || !sb) return;

    const { x, y, w, h } = this.bounds;
    ctx.save();

    if (this.active) {
      // Stable luminous polarity bridge!
      const glow = ctx.createLinearGradient(x, y - 10, x, y + h + 14);
      glow.addColorStop(0, "rgba(72, 220, 255, 0)");
      glow.addColorStop(0.5, "rgba(184, 110, 255, 0.35)");
      glow.addColorStop(1, "rgba(255, 178, 74, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 6, y - 12, w + 12, h + 24);

      const deck = ctx.createLinearGradient(x, y, x + w, y);
      deck.addColorStop(0, "#38d9ff");
      deck.addColorStop(0.5, "#b973ff");
      deck.addColorStop(1, "#ffae48");
      ctx.fillStyle = deck;
      ctx.shadowBlur = 16;
      ctx.shadowColor = "#9d68ff";
      OA.Utils.roundRectPath(ctx, x, y, w, h, 5);
      ctx.fill();

      // Solid crystalline top rail
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
      ctx.fillRect(x + 4, y + 2, w - 8, 3);

      // Animated harmonic rune chevrons flowing across bridge
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 1.6;
      const spacing = 22;
      const shift = (time * 32) % spacing;
      for (let cx = x + shift; cx < x + w - 4; cx += spacing) {
        ctx.beginPath();
        ctx.moveTo(cx, y + h - 4);
        ctx.lineTo(cx + 6, y + h * 0.52);
        ctx.lineTo(cx + 12, y + h - 4);
        ctx.stroke();
      }

      ctx.strokeStyle = "#f2e7ff";
      ctx.lineWidth = 1.25;
      OA.Utils.roundRectPath(ctx, x, y, w, h, 5);
      ctx.stroke();
    } else if (this.repelState) {
      // Jagged red repulsion lightning arc
      ctx.strokeStyle = "#ff4d63";
      ctx.lineWidth = 3;
      ctx.shadowBlur = 14;
      ctx.shadowColor = "#ff2945";
      ctx.beginPath();
      const segs = 9;
      for (let i = 0; i <= segs; i++) {
        const px = x + (w * i) / segs;
        const py = y + h * 0.5 + (i === 0 || i === segs ? 0 : Math.sin(this.arcPhase + i * 2.1) * 12);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.font = "800 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ff8596";
      ctx.fillText("SAME POLARITY REPELS!", x + w * 0.5, y - 10);
    } else {
      // Faint dotted energy conduit showing where bridge will form
      ctx.strokeStyle = `rgba(182, 138, 255, ${0.24 + 0.12 * Math.sin(time * 2.6)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.5);
      ctx.lineTo(x + w, y + h * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "700 10px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(216, 198, 255, 0.58)";
      ctx.fillText("+ ═ − BRIDGE", x + w * 0.5, y - 4);
    }

    ctx.restore();
  }
};
