/* ============================================================================
   OBSIDIAN ALEMBIC — Player Alchemist Physics, Collisions & Animation
   ============================================================================ */

window.OA = window.OA || {};

OA.Player = class Player {
  constructor(spawnX, spawnY) {
    this.w = OA.CONFIG.PLAYER_W;
    this.h = OA.CONFIG.PLAYER_H;
    this.spawnX = spawnX;
    this.spawnY = spawnY;
    this.reset(spawnX, spawnY);
  }

  reset(x = this.spawnX, y = this.spawnY) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.grounded = false;
    this.wasGrounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.invulnTimer = 0;
    this.carryingVapor = null; // null | "cyan" | "purple" | "orange"
    this.runCycle = 0;
  }

  getCenter() {
    return { x: this.x + this.w * 0.5, y: this.y + this.h * 0.5 };
  }

  getHitbox() {
    return { x: this.x, y: this.y, w: this.w, h: this.h };
  }

  update(dt, input, solids, glassPlatforms) {
    const cfg = OA.CONFIG;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    // Horizontal input with snappy ground/air acceleration
    const axis = input.getMoveAxis();
    if (axis !== 0) {
      this.facing = axis;
      const accel = this.grounded ? cfg.GROUND_ACCEL : cfg.AIR_ACCEL;
      this.vx += axis * accel * dt;
      this.vx = OA.Utils.clamp(this.vx, -cfg.MOVE_SPEED, cfg.MOVE_SPEED);
    } else {
      const friction = this.grounded ? cfg.GROUND_FRICTION : cfg.AIR_FRICTION;
      if (Math.abs(this.vx) <= friction * dt) this.vx = 0;
      else this.vx -= Math.sign(this.vx) * friction * dt;
    }

    // Coyote time & jump buffering for crisp platforming feel
    if (this.grounded) this.coyoteTimer = cfg.COYOTE_TIME;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (input.consumeJump()) this.jumpBufferTimer = cfg.JUMP_BUFFER;
    else this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = cfg.JUMP_VELOCITY;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      OA.Audio.playJump();
      OA.Particles.jumpDust(this.x + this.w * 0.5, this.y + this.h);
    }

    // Variable jump height when player releases space early
    if (!input.isJumpHeld() && this.vy < -220) {
      this.vy += cfg.GRAVITY * 1.15 * dt;
    }

    // Apply gravity
    this.vy = Math.min(this.vy + cfg.GRAVITY * dt, cfg.MAX_FALL_SPEED);

    // Horizontal movement & solid collision
    this.x += this.vx * dt;
    this.x = OA.Utils.clamp(this.x, 8, cfg.WIDTH - this.w - 8);
    for (const s of solids) {
      if (s.oneWay) continue;
      if (OA.Utils.aabbOverlap(this, s)) {
        if (this.vx > 0) this.x = s.x - this.w;
        else if (this.vx < 0) this.x = s.x + s.w;
        this.vx = 0;
      }
    }

    // Vertical movement & landing collision
    this.wasGrounded = this.grounded;
    this.grounded = false;
    const prevBottom = this.y + this.h;
    this.y += this.vy * dt;

    for (const s of solids) {
      if (!OA.Utils.aabbOverlap(this, s)) continue;

      if (s.oneWay) {
        if (this.vy >= 0 && prevBottom <= s.y + 10) {
          this.y = s.y - this.h;
          this.vy = 0;
          this.grounded = true;
        }
        continue;
      }

      if (this.vy >= 0 && prevBottom <= s.y + 18) {
        this.y = s.y - this.h;
        if (!this.wasGrounded && this.vy > 180) {
          OA.Audio.playLand();
          OA.Particles.jumpDust(this.x + this.w * 0.5, this.y + this.h);
        }
        this.vy = 0;
        this.grounded = true;

        // Trigger shattering glass platforms when stood on
        if (s.platformRef && s.platformRef.type === "glass") {
          s.platformRef.triggerCrack();
        }
      } else if (this.vy < 0 && this.y >= s.y + s.h - 18) {
        this.y = s.y + s.h;
        this.vy = 0;
      }
    }

    // Check top boundary
    if (this.y < 60) {
      this.y = 60;
      if (this.vy < 0) this.vy = 0;
    }

    // Animate running cape/legs
    if (this.grounded && Math.abs(this.vx) > 20) {
      this.runCycle += dt * (Math.abs(this.vx) / 26);
    } else if (this.grounded) {
      this.runCycle = 0;
    }

    // Trailing vapor sparks when carrying a flask fraction
    if (this.carryingVapor && Math.random() < dt * 10) {
      const col = OA.VaporColors[this.carryingVapor].main;
      OA.Particles.spawn({
        x: this.x + this.w * 0.5 - this.facing * 10,
        y: this.y + 16,
        vx: OA.Utils.rand(-15, 15),
        vy: OA.Utils.rand(-40, -10),
        size: OA.Utils.rand(2.5, 4.5),
        endSize: 0.4,
        color: col,
        life: 0.45,
        glow: true
      });
    }
  }

  draw(ctx, time) {
    if (this.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
      ctx.save();
      ctx.globalAlpha = 0.4;
      this._drawBody(ctx, time);
      ctx.restore();
      return;
    }
    this._drawBody(ctx, time);
  }

  _drawBody(ctx, time) {
    const cx = this.x + this.w * 0.5;
    const by = this.y + this.h;
    const f = this.facing;
    const step = this.grounded ? Math.sin(this.runCycle) * 5 : 4;

    ctx.save();
    ctx.translate(cx, by);

    // Subtle ground contact shadow
    if (this.grounded) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Flowing alchemist scarf / cape
    ctx.fillStyle = "#5f2c9e";
    ctx.beginPath();
    ctx.moveTo(-f * 4, -30);
    ctx.quadraticCurveTo(
      -f * (16 + Math.sin(time * 8) * 3),
      -20,
      -f * (18 + Math.abs(this.vx) * 0.03),
      -8
    );
    ctx.lineTo(-f * 4, -12);
    ctx.closePath();
    ctx.fill();

    // Boots / animated legs
    ctx.strokeStyle = "#1b1429";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(-4 - step, -2);
    ctx.moveTo(4, -14);
    ctx.lineTo(4 + step, -2);
    ctx.stroke();

    // Coat / torso
    const coat = ctx.createLinearGradient(0, -34, 0, -10);
    coat.addColorStop(0, "#3a2564");
    coat.addColorStop(1, "#1e1435");
    ctx.fillStyle = coat;
    OA.Utils.roundRectPath(ctx, -10, -32, 20, 22, 6);
    ctx.fill();
    ctx.strokeStyle = "#b88cff";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Brass belt buckle
    ctx.fillStyle = "#f2be6b";
    ctx.fillRect(-10, -18, 20, 3);

    // Head & glowing alchemy goggles
    ctx.fillStyle = "#f0dfd2";
    ctx.beginPath();
    ctx.arc(0, -38, 9, 0, Math.PI * 2);
    ctx.fill();

    // Dark hood
    ctx.fillStyle = "#2b1c4c";
    ctx.beginPath();
    ctx.arc(-f * 1, -40, 10, Math.PI * 0.85, Math.PI * 2.15);
    ctx.fill();

    // Glowing cyan alchemist goggles visor
    ctx.fillStyle = "#48ecff";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#36e8ff";
    OA.Utils.roundRectPath(ctx, f > 0 ? 0 : -8, -42, 8, 5, 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Floating carried vapor vial above shoulder
    if (this.carryingVapor) {
      const col = OA.VaporColors[this.carryingVapor].main;
      const vx = f * 14;
      const vy = -36 + Math.sin(time * 6) * 2.5;
      ctx.fillStyle = col;
      ctx.shadowBlur = 14;
      ctx.shadowColor = col;
      ctx.beginPath();
      ctx.arc(vx, vy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    ctx.restore();
  }
};
