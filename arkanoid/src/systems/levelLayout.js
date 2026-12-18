const LEVEL_COLUMNS = 12;
const LEVEL_MARGIN_LEFT = 32;
const LEVEL_TOP_OFFSET = 60;

const LEVEL_ROWS = [
  { color: 'gray', hitsRemaining: 2, points: 60 },
  { color: 'red', hitsRemaining: 1, points: 50 },
  { color: 'yellow', hitsRemaining: 1, points: 40 },
  { color: 'green', hitsRemaining: 1, points: 30 },
  { color: 'cyan', hitsRemaining: 1, points: 20 },
  { color: 'magenta', hitsRemaining: 1, points: 10 },
];

class LevelBuilder {
  static build() {
    const bricks = [];
    LEVEL_ROWS.forEach((rowDefinition, row) => {
      for (let column = 0; column < LEVEL_COLUMNS; column += 1) {
        bricks.push(LevelBuilder.createBrick(rowDefinition, row, column));
      }
    });
    return bricks;
  }

  static createBrick(rowDefinition, row, column) {
    return new Brick({
      column,
      row,
      color: rowDefinition.color,
      hitsRemaining: rowDefinition.hitsRemaining,
      points: rowDefinition.points,
      x: LEVEL_MARGIN_LEFT + column * BRICK_WIDTH,
      y: LEVEL_TOP_OFFSET + row * BRICK_HEIGHT,
    });
  }
}
