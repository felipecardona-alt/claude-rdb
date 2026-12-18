const LEVEL_COLUMNS = 12;
const LEVEL_MARGIN_LEFT = 32;
const LEVEL_TOP_OFFSET = 60;
const NORMAL_BRICK_HITS = 1;

const RESISTANT_BRICK = { color: 'gray', hitsRemaining: 2, points: 60 };

const ROW_COLOR_CYCLE = [
  { color: 'red', points: 50 },
  { color: 'yellow', points: 40 },
  { color: 'green', points: 30 },
  { color: 'cyan', points: 20 },
  { color: 'magenta', points: 10 },
];

class LevelBuilder {
  static build(levelNumber) {
    const definition = LEVEL_DEFINITIONS[levelNumber - 1];
    const bricks = [];
    definition.shape.forEach((shapeRow, row) => {
      LevelBuilder.validateRow(shapeRow, levelNumber, row);
      for (let column = 0; column < LEVEL_COLUMNS; column += 1) {
        if (shapeRow[column] === LEVEL_SHAPE_BRICK) {
          bricks.push(LevelBuilder.createBrick(row, column));
        }
      }
    });
    LevelBuilder.applyResistantBricks(bricks, definition.resistantRatio);
    return bricks;
  }

  static applyResistantBricks(bricks, resistantRatio) {
    const resistantCount = Math.round(bricks.length * resistantRatio);
    LevelBuilder.pickRandomBricks(bricks, resistantCount).forEach((brick) => {
      brick.color = RESISTANT_BRICK.color;
      brick.hitsRemaining = RESISTANT_BRICK.hitsRemaining;
      brick.points = RESISTANT_BRICK.points;
    });
  }

  static pickRandomBricks(bricks, count) {
    const shuffled = [...bricks];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled.slice(0, count);
  }

  static validateRow(shapeRow, levelNumber, row) {
    if (shapeRow.length !== LEVEL_COLUMNS) {
      throw new Error(
        `Nivel ${levelNumber}, fila ${row}: tiene ${shapeRow.length} columnas y se esperaban ${LEVEL_COLUMNS}.`,
      );
    }
  }

  static createBrick(row, column) {
    const rowStyle = ROW_COLOR_CYCLE[row % ROW_COLOR_CYCLE.length];
    return new Brick({
      column,
      row,
      color: rowStyle.color,
      hitsRemaining: NORMAL_BRICK_HITS,
      points: rowStyle.points,
      x: LEVEL_MARGIN_LEFT + column * BRICK_WIDTH,
      y: LEVEL_TOP_OFFSET + row * BRICK_HEIGHT,
    });
  }
}
