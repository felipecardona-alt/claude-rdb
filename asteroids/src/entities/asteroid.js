'use strict';

const ASTEROID_RADII = [0, 16, 30, 50];   // por tamaño 1, 2, 3
const ASTEROID_SPEEDS = [0, 85, 55, 32];   // velocidad base por tamaño
const ASTEROID_POINTS = [0, 100, 50, 20];  // puntos por tamaño

const LARGE_ASTEROID_SIZE = 3;
const FIXED_SHAPE_PROBABILITY = 0.3;

// Forma fija de asteroide grande (coordenadas normalizadas al radio), trazada de la imagen de referencia
const LARGE_ASTEROID_SHAPE = [
  [-0.11, -0.99], [0.44, -0.82], [0.33, -0.22], [0.89, -0.06], [0.73, 0.56],
  [0.24, 0.54], [0.01, 0.93], [-0.68, 0.60], [-1.0, 0.02], [-0.85, -0.59],
];

class Asteroid {
  constructor(x, y, size = LARGE_ASTEROID_SIZE) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.radius = ASTEROID_RADII[size];
    this.dead = false;

    const direction = randomBetween(0, Math.PI * 2);
    const speed = ASTEROID_SPEEDS[size] + randomBetween(-15, 15);
    this.velocityX = Math.cos(direction) * speed;
    this.velocityY = Math.sin(direction) * speed;
    this.rotationSpeed = randomBetween(-1.2, 1.2);
    this.rotation = randomBetween(0, Math.PI * 2);

    this.vertices = this.createVertices();
  }

  createVertices() {
    const usesFixedShape = this.size === LARGE_ASTEROID_SIZE && Math.random() < FIXED_SHAPE_PROBABILITY;
    return usesFixedShape ? this.createFixedShapeVertices() : this.createRandomShapeVertices();
  }

  // Variante grande con forma fija (muesca en el lado superior derecho)
  createFixedShapeVertices() {
    return LARGE_ASTEROID_SHAPE.map(([normalizedX, normalizedY]) => [
      normalizedX * this.radius,
      normalizedY * this.radius,
    ]);
  }

  // Polígono irregular
  createRandomShapeVertices() {
    const vertexCount = randomIntBetween(8, 13);
    const vertices = [];
    for (let index = 0; index < vertexCount; index++) {
      const vertexAngle = (index / vertexCount) * Math.PI * 2;
      const vertexRadius = this.radius * randomBetween(0.6, 1.0);
      vertices.push([Math.cos(vertexAngle) * vertexRadius, Math.sin(vertexAngle) * vertexRadius]);
    }
    return vertices;
  }

  update(deltaTime) {
    this.x = wrapAround(this.x + this.velocityX * deltaTime, CANVAS_WIDTH);
    this.y = wrapAround(this.y + this.velocityY * deltaTime, CANVAS_HEIGHT);
    this.rotation += this.rotationSpeed * deltaTime;
  }

  split() {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw() {
    context.save();
    context.translate(this.x, this.y);
    context.rotate(this.rotation);
    context.strokeStyle = '#fff';
    context.lineWidth   = 1.5;
    context.lineJoin    = 'round';
    context.beginPath();
    context.moveTo(this.vertices[0][0], this.vertices[0][1]);
    for (let index = 1; index < this.vertices.length; index++)
      context.lineTo(this.vertices[index][0], this.vertices[index][1]);
    context.closePath();
    context.stroke();
    context.restore();
  }
}
