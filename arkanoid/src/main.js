const canvas = document.getElementById('gameCanvas');
const game = new Game(canvas);

loadSpritesheet(() => {});
game.start();
