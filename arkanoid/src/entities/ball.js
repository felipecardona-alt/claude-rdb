const BALL_SIZE = 16;
const BALL_RADIUS = 8;
const MAX_PADDLE_BOUNCE_ANGLE_DEGREES = 60;
const MAX_LAUNCH_ANGLE_DEGREES = 20;
const DEGREES_TO_RADIANS = Math.PI / 180;

class Ball {
  constructor() {
    this.radius = BALL_RADIUS;
    this.x = 0;
    this.y = 0;
    this.velocityX = 0;
    this.velocityY = 0;
    this.speed = 0;
  }

  attachToPaddle(paddle) {
    this.x = paddle.x + paddle.width / 2;
    this.y = paddle.y - this.radius;
    this.velocityX = 0;
    this.velocityY = 0;
  }

  launch(speed) {
    this.speed = speed;
    const launchAngle = (Math.random() * 2 - 1) * MAX_LAUNCH_ANGLE_DEGREES * DEGREES_TO_RADIANS;
    this.setDirectionFromAngle(launchAngle);
  }

  setDirectionFromAngle(angleFromVertical) {
    this.velocityX = this.speed * Math.sin(angleFromVertical);
    this.velocityY = -this.speed * Math.cos(angleFromVertical);
  }

  update(deltaTime) {
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;
  }

  bounceOffWalls(canvasWidth) {
    if (this.x - this.radius < 0) {
      this.x = this.radius;
      this.velocityX = Math.abs(this.velocityX);
      return true;
    }
    if (this.x + this.radius > canvasWidth) {
      this.x = canvasWidth - this.radius;
      this.velocityX = -Math.abs(this.velocityX);
      return true;
    }
    if (this.y - this.radius < 0) {
      this.y = this.radius;
      this.velocityY = Math.abs(this.velocityY);
      return true;
    }
    return false;
  }

  bounceOffPaddle(paddle) {
    const isFalling = this.velocityY > 0;
    if (!isFalling || !CollisionDetector.circleIntersectsRectangle(this, paddle)) {
      return false;
    }
    const paddleCenterX = paddle.x + paddle.width / 2;
    const impactOffset = (this.x - paddleCenterX) / (paddle.width / 2);
    const clampedOffset = Math.max(-1, Math.min(1, impactOffset));
    this.setDirectionFromAngle(clampedOffset * MAX_PADDLE_BOUNCE_ANGLE_DEGREES * DEGREES_TO_RADIANS);
    this.y = paddle.y - this.radius;
    return true;
  }

  bounceOffBrick(brick) {
    const { overlapX, overlapY } = CollisionDetector.getOverlap(this, brick);
    if (overlapX < overlapY) {
      this.bounceHorizontallyOff(brick);
    } else {
      this.bounceVerticallyOff(brick);
    }
  }

  bounceHorizontallyOff(brick) {
    if (this.x < brick.x + brick.width / 2) {
      this.x = brick.x - this.radius;
      this.velocityX = -Math.abs(this.velocityX);
    } else {
      this.x = brick.x + brick.width + this.radius;
      this.velocityX = Math.abs(this.velocityX);
    }
  }

  bounceVerticallyOff(brick) {
    if (this.y < brick.y + brick.height / 2) {
      this.y = brick.y - this.radius;
      this.velocityY = -Math.abs(this.velocityY);
    } else {
      this.y = brick.y + brick.height + this.radius;
      this.velocityY = Math.abs(this.velocityY);
    }
  }

  hasFallenBelow(canvasHeight) {
    return this.y - this.radius > canvasHeight;
  }

  draw(context) {
    drawSprite(context, 'ball', this.x - this.radius, this.y - this.radius, BALL_SIZE, BALL_SIZE);
  }
}
