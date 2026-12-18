class Explosion {
  constructor(brick) {
    this.x = brick.x;
    this.y = brick.y;
    this.width = brick.width;
    this.height = brick.height;
    this.frames = ExplosionFrameBuilder.getFrames(brick.color);
    this.elapsedMilliseconds = 0;
  }

  get isFinished() {
    return this.getFrameIndex() >= this.frames.length;
  }

  update(deltaTime) {
    this.elapsedMilliseconds += deltaTime * MILLISECONDS_PER_SECOND;
  }

  getFrameIndex() {
    return Math.floor(this.elapsedMilliseconds / EXPLOSION_DURATION);
  }

  draw(context) {
    if (this.isFinished) {
      return;
    }
    context.drawImage(this.frames[this.getFrameIndex()], this.x, this.y, this.width, this.height);
  }
}
