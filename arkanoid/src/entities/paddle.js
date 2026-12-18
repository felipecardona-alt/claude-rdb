const PADDLE_WIDTH = 96;
const PADDLE_HEIGHT = 14;
const PADDLE_SPEED = 480;
const PADDLE_BOTTOM_MARGIN = 26;

class Paddle {
  constructor(canvasWidth, canvasHeight) {
    this.canvasWidth = canvasWidth;
    this.width = PADDLE_WIDTH;
    this.height = PADDLE_HEIGHT;
    this.x = (canvasWidth - this.width) / 2;
    this.y = canvasHeight - PADDLE_BOTTOM_MARGIN - this.height;
  }

  update(deltaTime, inputController) {
    if (inputController.controlMode === CONTROL_MODES.MOUSE) {
      this.x = inputController.mouseX - this.width / 2;
    } else {
      this.x += inputController.getHorizontalDirection() * PADDLE_SPEED * deltaTime;
    }
    this.keepInsideCanvas();
  }

  keepInsideCanvas() {
    this.x = Math.max(0, Math.min(this.x, this.canvasWidth - this.width));
  }

  draw(context) {
    drawSprite(context, 'paddle', this.x, this.y, this.width, this.height);
  }
}
