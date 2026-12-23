/* ============================================================================
   OBSIDIAN ALEMBIC — Unified Input System (Keyboard, Mouse & Touch)
   ============================================================================ */

window.OA = window.OA || {};

OA.Input = {
  keys: new Set(),
  justPressed: new Set(),
  canvas: null,

  pointer: {
    x: 640,
    y: 360,
    down: false,
    justDown: false,
    justUp: false,
    inside: false
  },

  touch: {
    left: false,
    right: false,
    jumpQueued: false,
    ventQueued: false
  },

  callbacks: {
    onPauseToggle: null,
    onRestart: null,
    onPointerDown: null,
    onPointerMove: null,
    onPointerUp: null,
    onVentPress: null
  },

  init(canvas) {
    this.canvas = canvas;
    this._bindKeyboard();
    this._bindPointer();
    this._bindTouchButtons();
  },

  screenToCanvas(clientX, clientY) {
    if (!this.canvas) return { x: 0, y: 0 };
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = OA.CONFIG.WIDTH / rect.width;
    const scaleY = OA.CONFIG.HEIGHT / rect.height;
    return {
      x: OA.Utils.clamp((clientX - rect.left) * scaleX, 0, OA.CONFIG.WIDTH),
      y: OA.Utils.clamp((clientY - rect.top) * scaleY, 0, OA.CONFIG.HEIGHT)
    };
  },

  _bindKeyboard() {
    window.addEventListener("keydown", (e) => {
      OA.Audio.unlock();
      const code = e.code;

      if (
        code === "Space" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        e.preventDefault();
      }

      if (!this.keys.has(code)) {
        this.justPressed.add(code);

        if (code === "Escape" && this.callbacks.onPauseToggle) {
          this.callbacks.onPauseToggle();
        } else if (code === "KeyR" && this.callbacks.onRestart) {
          this.callbacks.onRestart();
        } else if (code === "KeyE" && this.callbacks.onVentPress) {
          this.callbacks.onVentPress();
        }
      }

      this.keys.add(code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.touch.left = false;
      this.touch.right = false;
      this.pointer.down = false;
    });
  },

  _bindPointer() {
    const c = this.canvas;
    if (!c) return;

    c.addEventListener("pointerdown", (e) => {
      OA.Audio.unlock();
      const pos = this.screenToCanvas(e.clientX, e.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.down = true;
      this.pointer.justDown = true;
      this.pointer.inside = true;
      if (c.setPointerCapture) {
        try { c.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (this.callbacks.onPointerDown) {
        this.callbacks.onPointerDown(pos.x, pos.y);
      }
    });

    c.addEventListener("pointermove", (e) => {
      const pos = this.screenToCanvas(e.clientX, e.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.inside = true;
      if (this.callbacks.onPointerMove) {
        this.callbacks.onPointerMove(pos.x, pos.y);
      }
    });

    const handleUp = (e) => {
      const pos = this.screenToCanvas(e.clientX, e.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.down = false;
      this.pointer.justUp = true;
      if (this.callbacks.onPointerUp) {
        this.callbacks.onPointerUp(pos.x, pos.y);
      }
    };

    c.addEventListener("pointerup", handleUp);
    c.addEventListener("pointercancel", handleUp);
    c.addEventListener("pointerleave", () => {
      this.pointer.inside = false;
    });
  },

  _bindTouchButtons() {
    const bindHold = (id, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      const down = (e) => {
        e.preventDefault();
        OA.Audio.unlock();
        this.touch[prop] = true;
        el.classList.add("pressed");
      };
      const up = (e) => {
        e.preventDefault();
        this.touch[prop] = false;
        el.classList.remove("pressed");
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("pointerleave", up);
    };

    bindHold("touchLeft", "left");
    bindHold("touchRight", "right");

    const jumpBtn = document.getElementById("touchJump");
    if (jumpBtn) {
      jumpBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        OA.Audio.unlock();
        this.touch.jumpQueued = true;
        jumpBtn.classList.add("pressed");
      });
      const releaseJump = () => jumpBtn.classList.remove("pressed");
      jumpBtn.addEventListener("pointerup", releaseJump);
      jumpBtn.addEventListener("pointercancel", releaseJump);
    }

    const ventBtn = document.getElementById("touchVent");
    if (ventBtn) {
      ventBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        OA.Audio.unlock();
        if (this.callbacks.onVentPress) this.callbacks.onVentPress();
        ventBtn.classList.add("pressed");
      });
      const releaseVent = () => ventBtn.classList.remove("pressed");
      ventBtn.addEventListener("pointerup", releaseVent);
      ventBtn.addEventListener("pointercancel", releaseVent);
    }
  },

  getMoveAxis() {
    const left = this.keys.has("ArrowLeft") || this.keys.has("KeyA") || this.touch.left;
    const right = this.keys.has("ArrowRight") || this.keys.has("KeyD") || this.touch.right;
    return (right ? 1 : 0) - (left ? 1 : 0);
  },

  consumeJump() {
    const kbJump =
      this.justPressed.has("Space") ||
      this.justPressed.has("ArrowUp") ||
      this.justPressed.has("KeyW");
    const tcJump = this.touch.jumpQueued;
    this.touch.jumpQueued = false;
    return kbJump || tcJump;
  },

  isJumpHeld() {
    return this.keys.has("Space") || this.keys.has("ArrowUp") || this.keys.has("KeyW");
  },

  setCursor(cursorStyle) {
    if (this.canvas) {
      this.canvas.style.cursor = cursorStyle;
    }
  },

  endFrame() {
    this.justPressed.clear();
    this.pointer.justDown = false;
    this.pointer.justUp = false;
  }
};
