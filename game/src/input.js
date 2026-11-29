// Duel Arena — keyboard input for two players on one keyboard.
//
// Tracks which keys are held and which were just pressed this frame, so a
// tap of punch or fireball fires once instead of repeating while held.
export class Keyboard {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.onKeyDown = (event) => {
      if (event.repeat) return;
      this.held.add(event.code);
      this.pressed.add(event.code);
      // Keep the page from scrolling on arrows and space while fighting.
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
    };
    this.onKeyUp = (event) => {
      this.held.delete(event.code);
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', () => {
      this.held.clear();
      this.pressed.clear();
    });
  }

  isDown(code) {
    return this.held.has(code);
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  // Call once at the end of each frame so taps do not leak into the next.
  endFrame() {
    this.pressed.clear();
  }
}

// Reads one fighter's mapped keys out of a Keyboard.
export function readFighterInput(keyboard, mapping) {
  return {
    left: keyboard.isDown(mapping.left),
    right: keyboard.isDown(mapping.right),
    block: keyboard.isDown(mapping.block),
    jumpPressed: keyboard.wasPressed(mapping.jump),
    punchPressed: keyboard.wasPressed(mapping.punch),
    fireballPressed: keyboard.wasPressed(mapping.fireball),
  };
}
