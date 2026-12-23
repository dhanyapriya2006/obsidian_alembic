/* ============================================================================
   OBSIDIAN ALEMBIC — Layered Canvas 2D Renderer
   ============================================================================ */

window.OA = window.OA || {};

OA.Renderer = {
  render(ctx, game, time) {
    const W = OA.CONFIG.WIDTH;
    const H = OA.CONFIG.HEIGHT;

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // Optional screen shake offset for impacts & overheating
    if (game.shakeTimer > 0) {
      const mag = game.shakePower * (game.shakeTimer / 0.35);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. Background cavern, obsidian spires, vapor plumes & embers
    OA.Background.draw(ctx, time, game.heat);

    // If on Main Menu, render a live animated preview of Level 1 behind overlay
    if (!game.levelDef) {
      ctx.restore();
      return;
    }

    // 2. Subtle world-space tutorial signage (Level 1 & Level 2 callouts)
    if (game.state === OA.CONFIG.STATES.PLAYING && game.levelDef.tutorials) {
      this._drawTutorials(ctx, game.levelDef.tutorials, time);
    }

    // 3. Lava pools (behind platform lips for clean seam blending)
    for (const lava of game.lavaPools) {
      lava.draw(ctx, time);
    }

    // Subtle rising volcanic glow band along the bottom chasm edge
    const mist = ctx.createLinearGradient(0, H - 108, 0, H);
    mist.addColorStop(0, "rgba(255, 92, 28, 0)");
    mist.addColorStop(1, "rgba(255, 72, 24, 0.14)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, H - 108, W, 108);

    // 4. Platforms (Obsidian & Shattering Glass)
    for (const p of game.platforms) {
      p.draw(ctx, time);
    }

    // 5. Bridges connecting opposite polarity sockets
    for (const br of game.bridges) {
      br.draw(ctx, time, game.sockets);
    }

    // 6. Polarity Sockets
    const dragged = game.draggedBlock;
    for (const sock of game.sockets) {
      sock.draw(ctx, time, !!dragged, dragged ? dragged.polarity : null);
    }

    // 7. Block Spawners
    for (const sp of game.spawners) {
      sp.draw(ctx, time);
    }

    // 8. Cryo Coolant Crystals
    for (const cryo of game.cryoNodes) {
      cryo.draw(ctx, time);
    }

    // 9. Alembic Machine
    if (game.alembic) {
      game.alembic.draw(
        ctx,
        time,
        game.heat,
        game.player ? game.player.carryingVapor : null,
        game.ventCooldown <= 0
      );
    }

    // 10. Vapor Target Flasks
    for (const v of game.vapors) {
      v.draw(ctx, time);
    }

    // 11. Polarity Blocks (non-dragged first, dragged on top)
    for (const b of game.blocks) {
      if (!b.dragging) b.draw(ctx, time);
    }
    if (dragged) {
      this._drawDragSnapLine(ctx, dragged, game.sockets);
      dragged.draw(ctx, time);
    }

    // 12. Moving Pyro Hazard Orbs
    for (const orb of game.hazards) {
      orb.draw(ctx, time);
    }

    // 13. Player Alchemist
    if (game.player) {
      game.player.draw(ctx, time);
    }

    // 14. Particles & Floating Diegetic Popups
    OA.Particles.draw(ctx);

    // 15. Overheat Screen Vignette Pulse
    if (game.heat >= OA.CONFIG.HEAT_HOT && game.state === OA.CONFIG.STATES.PLAYING) {
      const intensity = OA.Utils.clamp(
        (game.heat - OA.CONFIG.HEAT_HOT) / (100 - OA.CONFIG.HEAT_HOT),
        0,
        1
      );
      const pulse = 0.65 + 0.35 * Math.sin(time * (6 + intensity * 10));
      const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, 250, W * 0.5, H * 0.5, 760);
      vig.addColorStop(0, "rgba(255, 42, 60, 0)");
      vig.addColorStop(1, `rgba(255, 36, 56, ${intensity * 0.48 * pulse})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  },

  _drawTutorials(ctx, tutorials, time) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const pulse = 0.78 + 0.22 * Math.sin(time * 2.5);

    for (const t of tutorials) {
      ctx.font = "800 11px system-ui, sans-serif";
      const metrics = ctx.measureText(t.text);
      const padX = 10;
      const w = metrics.width + padX * 2;
      const h = 21;

      ctx.globalAlpha = 0.72 * pulse;
      ctx.fillStyle = "rgba(10, 8, 22, 0.72)";
      OA.Utils.roundRectPath(ctx, t.x - w * 0.5, t.y - h * 0.5, w, h, 999);
      ctx.fill();

      ctx.strokeStyle = "rgba(195, 160, 255, 0.26)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.globalAlpha = 0.96;
      ctx.fillStyle = t.color || "#e8dcff";
      ctx.fillText(t.text, t.x, t.y + 0.5);
    }
    ctx.restore();
  },

  _drawDragSnapLine(ctx, block, sockets) {
    const bc = block.getCenter();
    let nearest = null;
    let bestD = OA.CONFIG.SOCKET_SNAP_RADIUS * 1.45;
    for (const s of sockets) {
      if (s.blockId) continue;
      const sc = s.getCenter();
      const d = OA.Utils.dist(bc.x, bc.y, sc.x, sc.y);
      if (d < bestD) {
        bestD = d;
        nearest = s;
      }
    }
    if (!nearest) return;
    const sc = nearest.getCenter();
    ctx.save();
    ctx.strokeStyle = block.polarity === "+" ? "rgba(255, 178, 74, 0.75)" : "rgba(72, 220, 255, 0.75)";
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(bc.x, bc.y);
    ctx.lineTo(sc.x, sc.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
};
