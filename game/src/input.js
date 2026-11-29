

import { INPUT_BUFFER_FRAMES } from './config.js';

export class InputBuffer {
  constructor() {
    this.held = new Set();
    this.ring = [];
    this.frame = 0;
  }

  press(action) {
    this.ring.push({ frame: this.frame, action });
    while (this.ring.length > 0 && this.frame - this.ring[0].frame >= INPUT_BUFFER_FRAMES) {
      this.ring.shift();
    }
  }

  tick() {
    this.frame++;
    while (this.ring.length > 0 && this.frame - this.ring[0].frame >= INPUT_BUFFER_FRAMES) {
      this.ring.shift();
    }
  }

  consume(actions) {
    for (let i = this.ring.length - 1; i >= 0; i--) {
      if (actions.includes(this.ring[i].action)) {
        const action = this.ring[i].action;
        this.ring.splice(0, i + 1);
        return action;
      }
    }
    return null;
  }

  peek() {
    return this.ring.length > 0 ? this.ring[this.ring.length - 1].action : null;
  }

  clear() {
    this.ring.length = 0;
  }
}

export function isBlockingDirection(held, facing) {
  const back = facing === 1 ? 'left' : 'right';
  if (!held.has(back)) return null;
  return held.has('down') ? 'low' : 'high';
}

export function isCrouching(held) {
  return held.has('down');
}

export function isJumping(held) {
  return held.has('up');
}

export function moveDirection(held) {
  if (held.has('left') && !held.has('right')) return -1;
  if (held.has('right') && !held.has('left')) return 1;
  return 0;
}

export const KEYMAPS = [
  {
    left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
    light: 'KeyF', heavy: 'KeyG', special: 'KeyH', throw: 'KeyR',
  },
  {
    left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
    light: 'KeyJ', heavy: 'KeyK', special: 'KeyL', throw: 'KeyU',
  },
];

export function bindKeyboardControls(buffers, onMenu) {
  const dirKeys = ['left', 'right', 'up', 'down'];
  const actKeys = ['light', 'heavy', 'special', 'throw'];
  function keyFor(code) {
    for (let p = 0; p < 2; p++) {
      for (const k of dirKeys) if (KEYMAPS[p][k] === code) return { player: p, kind: 'dir', key: k };
      for (const k of actKeys) if (KEYMAPS[p][k] === code) return { player: p, kind: 'act', key: k };
    }
    return null;
  }
  function down(e) {
    if (e.repeat) { e.preventDefault(); return; }
    const hit = keyFor(e.code);
    if (hit) {
      e.preventDefault();
      const buf = buffers[hit.player];
      if (hit.kind === 'dir') buf.held.add(hit.key);
      else {
        buf.press(hit.key);

        if (hit.key === 'light' || hit.key === 'heavy') {
          const other = hit.key === 'light' ? 'heavy' : 'light';
          const recent = buf.ring.some((r) => r.action === other && buf.frame - r.frame <= 3);
          if (recent) buf.press('throw');
        }
      }
      return;
    }
    if (e.code === 'Enter' || e.code === 'Escape' || /^Digit[123]$/.test(e.code)) {
      e.preventDefault();
      if (onMenu) onMenu(e.code);
    }
  }
  function up(e) {
    const hit = keyFor(e.code);
    if (hit && hit.kind === 'dir') buffers[hit.player].held.delete(hit.key);
  }
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

export function bindMenuClicks(onMenu) {
  function click(e) {
    const el = e.target.closest('[data-menu]');
    if (el) onMenu(el.dataset.menu);
  }
  document.addEventListener('click', click);
  return () => document.removeEventListener('click', click);
}
