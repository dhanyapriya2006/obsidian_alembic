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
  }
};
