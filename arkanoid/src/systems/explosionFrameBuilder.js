const EXPLOSION_TINTS = {
  gray: 'rgba(150, 150, 160, 0.8)',
};

class ExplosionFrameBuilder {
  static cachedFrames = {};

  static getFrames(color) {
    if (!ExplosionFrameBuilder.cachedFrames[color]) {
      ExplosionFrameBuilder.cachedFrames[color] = EXPLOSION_FRAMES[color].map(
        (frame) => ExplosionFrameBuilder.buildFrame(frame, EXPLOSION_TINTS[color]),
      );
    }
    return ExplosionFrameBuilder.cachedFrames[color];
  }

  static buildFrame(frame, tint) {
    const frameCanvas = document.createElement('canvas');
    frameCanvas.width = frame.sw;
    frameCanvas.height = frame.sh;
    const frameContext = frameCanvas.getContext('2d');
    drawFrame(frameContext, frame, 0, 0, frame.sw, frame.sh);
    if (tint) {
      ExplosionFrameBuilder.applyTint(frameContext, frameCanvas, tint);
    }
    return frameCanvas;
  }

  static applyTint(frameContext, frameCanvas, tint) {
    frameContext.globalCompositeOperation = 'source-atop';
    frameContext.fillStyle = tint;
    frameContext.fillRect(0, 0, frameCanvas.width, frameCanvas.height);
    frameContext.globalCompositeOperation = 'source-over';
  }
}
