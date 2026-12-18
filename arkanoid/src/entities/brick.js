const BRICK_WIDTH = 48;
const BRICK_HEIGHT = 24;

class Brick {
  constructor({ column, row, color, hitsRemaining, points, x, y }) {
    this.column = column;
    this.row = row;
    this.color = color;
    this.hitsRemaining = hitsRemaining;
    this.points = points;
    this.x = x;
    this.y = y;
    this.width = BRICK_WIDTH;
    this.height = BRICK_HEIGHT;
    this.isAlive = true;
  }

  hit() {
    this.hitsRemaining -= 1;
    if (this.hitsRemaining <= 0) {
      this.isAlive = false;
    }
    return !this.isAlive;
  }

  draw(context) {
    if (!this.isAlive) {
      return;
    }
    drawSprite(context, `block_${this.color}`, this.x, this.y, this.width, this.height);
  }
}
