const CONTROL_MODES = {
  MOUSE: 'mouse',
  KEYBOARD: 'keyboard',
};

const LEFT_KEY_CODES = ['ArrowLeft', 'KeyA'];
const RIGHT_KEY_CODES = ['ArrowRight', 'KeyD'];
const LAUNCH_KEY_CODE = 'Space';
const PAUSE_KEYS = ['KeyP', 'Escape'];
const LEFT_MOUSE_BUTTON = 0;

class InputController {
  constructor(canvas) {
    this.canvas = canvas;
    this.controlMode = CONTROL_MODES.MOUSE;
    this.mouseX = canvas.width / 2;
    this.pressedKeyCodes = new Set();
    this.launchRequested = false;
    this.pauseRequested = false;
    this.bindEvents();
  }

  bindEvents() {
    window.addEventListener('mousemove', (event) => this.handleMouseMove(event));
    this.canvas.addEventListener('mousedown', (event) => this.handleMouseDown(event));
    window.addEventListener('keydown', (event) => this.handleKeyDown(event));
    window.addEventListener('keyup', (event) => this.handleKeyUp(event));
  }

  handleMouseMove(event) {
    this.mouseX = this.toLogicalX(event.clientX);
    this.controlMode = CONTROL_MODES.MOUSE;
  }

  handleMouseDown(event) {
    if (event.button === LEFT_MOUSE_BUTTON) {
      this.launchRequested = true;
    }
  }

  handleKeyDown(event) {
    if (this.isHandledKey(event.code)) {
      event.preventDefault();
    }
    if (event.code === LAUNCH_KEY_CODE && !event.repeat) {
      this.launchRequested = true;
    }
    if (PAUSE_KEYS.includes(event.code) && !event.repeat) {
      this.pauseRequested = true;
    }
    if (this.isDirectionKey(event.code)) {
      this.pressedKeyCodes.add(event.code);
      this.controlMode = CONTROL_MODES.KEYBOARD;
    }
  }

  handleKeyUp(event) {
    this.pressedKeyCodes.delete(event.code);
  }

  toLogicalX(clientX) {
    const bounds = this.canvas.getBoundingClientRect();
    return (clientX - bounds.left) * (this.canvas.width / bounds.width);
  }

  isDirectionKey(code) {
    return LEFT_KEY_CODES.includes(code) || RIGHT_KEY_CODES.includes(code);
  }

  isHandledKey(code) {
    return this.isDirectionKey(code) || code === LAUNCH_KEY_CODE;
  }

  isAnyKeyPressed(keyCodes) {
    return keyCodes.some((code) => this.pressedKeyCodes.has(code));
  }

  getHorizontalDirection() {
    const leftPressed = this.isAnyKeyPressed(LEFT_KEY_CODES);
    const rightPressed = this.isAnyKeyPressed(RIGHT_KEY_CODES);
    return Number(rightPressed) - Number(leftPressed);
  }

  consumeLaunchRequest() {
    const wasRequested = this.launchRequested;
    this.launchRequested = false;
    return wasRequested;
  }

  consumePauseRequest() {
    const wasRequested = this.pauseRequested;
    this.pauseRequested = false;
    return wasRequested;
  }
}
