// Keyboard and mouse for the garden: number keys pick a seed or a tool,
// N ends the day, R refills the can at the well, P pauses, M mutes, Space
// waters the bed under the cursor. Clicks land on beds, the seed shelf, the
// well and the buttons; the game reads them as actions, not as raw events.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_NEXT_DAY = 8;
export const ACTION_REFILL = 16;
export const ACTION_RESTART = 32;

const KEY_ACTIONS = {
  Space: ACTION_CONFIRM,
  Enter: ACTION_CONFIRM,
  KeyP: ACTION_PAUSE,
  Escape: ACTION_PAUSE,
  KeyM: ACTION_MUTE,
  KeyN: ACTION_NEXT_DAY,
  KeyR: ACTION_REFILL,
};

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let mouse = { x: -100, y: -100, down: false, clicked: false, clickX: 0, clickY: 0 };
  let toolKey = null;
  let seedKey = null;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const action = KEY_ACTIONS[event.code];
    if (action !== undefined) {
      actions |= action;
      event.preventDefault();
    }
    if (event.code === 'Digit1' || event.code === 'Digit2' || event.code === 'Digit3' || event.code === 'Digit4') {
      seedKey = Number(event.code.slice(-1)) - 1;
    }
    if (event.code === 'Digit5') toolKey = 'can';
    if (event.code === 'Digit6') toolKey = 'trowel';
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    mouse = { ...mouse, x: point.x, y: point.y };
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPoint(event);
    mouse = { ...mouse, x: point.x, y: point.y, down: true };
  });
  window.addEventListener('mouseup', () => {
    mouse = { ...mouse, down: false };
  });
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(event);
    mouse = { ...mouse, x: point.x, y: point.y, clicked: true, clickX: point.x, clickY: point.y };
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    direction() {
      // Arrow keys nudge the hovered bed's selection; the garden is mostly
      // a mouse game, so this only moves the keyboard cursor one bed.
      let dx = 0;
      let dy = 0;
      if (keys.has('ArrowLeft')) dx -= 1;
      if (keys.has('ArrowRight')) dx += 1;
      if (keys.has('ArrowUp')) dy -= 1;
      if (keys.has('ArrowDown')) dy += 1;
      return { dx, dy };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeSeedKey() {
      const taken = seedKey;
      seedKey = null;
      return taken;
    },
    takeToolKey() {
      const taken = toolKey;
      toolKey = null;
      return taken;
    },
    takeClick() {
      if (!mouse.clicked) return null;
      mouse = { ...mouse, clicked: false };
      return { x: mouse.clickX, y: mouse.clickY };
    },
    mouse() {
      return mouse;
    },
  };
}
