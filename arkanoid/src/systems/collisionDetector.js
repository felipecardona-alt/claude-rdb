class CollisionDetector {
  static circleIntersectsRectangle(circle, rectangle) {
    const nearestX = Math.max(rectangle.x, Math.min(circle.x, rectangle.x + rectangle.width));
    const nearestY = Math.max(rectangle.y, Math.min(circle.y, rectangle.y + rectangle.height));
    const distanceX = circle.x - nearestX;
    const distanceY = circle.y - nearestY;
    return distanceX * distanceX + distanceY * distanceY <= circle.radius * circle.radius;
  }

  static getOverlap(circle, rectangle) {
    const overlapX = Math.min(circle.x + circle.radius, rectangle.x + rectangle.width)
      - Math.max(circle.x - circle.radius, rectangle.x);
    const overlapY = Math.min(circle.y + circle.radius, rectangle.y + rectangle.height)
      - Math.max(circle.y - circle.radius, rectangle.y);
    return { overlapX, overlapY };
  }

  static findDeepestCollision(circle, rectangles) {
    let deepestRectangle = null;
    let deepestArea = 0;
    rectangles.forEach((rectangle) => {
      if (!CollisionDetector.circleIntersectsRectangle(circle, rectangle)) {
        return;
      }
      const { overlapX, overlapY } = CollisionDetector.getOverlap(circle, rectangle);
      const area = overlapX * overlapY;
      if (deepestRectangle === null || area > deepestArea) {
        deepestRectangle = rectangle;
        deepestArea = area;
      }
    });
    return deepestRectangle;
  }
}
