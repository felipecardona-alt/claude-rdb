'use strict';

const TRANSFORMATION_DURATION = 0.9;        // s
const TRANSFORMATION_BUBBLE_RADIUS = 30;    // px
const TRANSFORMATION_GROW_END = 0.25;       // fracción de la animación en que la burbuja termina de crecer
const TRANSFORMATION_POP_START = 0.85;      // fracción en que la burbuja empieza a estallar
const TRANSFORMATION_SWAP_POINT = 0.5;      // fracción en que la nave cambia de forma, oculta por la burbuja
const TRANSFORMATION_WOBBLE_AMPLITUDE = 0.06;
const TRANSFORMATION_WOBBLE_SPEED = 40;
const TRANSFORMATION_POP_GROWTH = 0.4;
const TRANSFORMATION_ORBIT_DOT_COUNT = 6;
const TRANSFORMATION_ORBIT_TURNS = 2;
const TRANSFORMATION_GLOW_BLUR = 22;
const TRANSFORMATION_COLOR = '150, 210, 255';

// Burbuja de energía que envuelve la nave mientras cambia de forma (entrada y salida de Berserk).
// Se dibuja centrada en el origen del contexto (la nave).
class TransformationBubble {
  constructor(toBerserk) {
    this.toBerserk = toBerserk;
    this.elapsedTime = 0;
    this.dead = false;
  }

  get progress() { return Math.min(this.elapsedTime / TRANSFORMATION_DURATION, 1); }

  // Intensidad del resplandor de la nave: máxima justo cuando cambia de forma
  get glow() { return Math.sin(this.progress * Math.PI); }

  // true si en este instante debe verse el casco Berserk
  showsBerserkHull() {
    return this.progress < TRANSFORMATION_SWAP_POINT ? !this.toBerserk : this.toBerserk;
  }

  update(deltaTime) {
    this.elapsedTime += deltaTime;
    if (this.elapsedTime >= TRANSFORMATION_DURATION) this.dead = true;
  }

  // Devuelve [radio, opacidad] según la fase: crece, vibra y estalla
  shape() {
    const progress = this.progress;
    if (progress < TRANSFORMATION_GROW_END) {
      const growth = progress / TRANSFORMATION_GROW_END;
      return [TRANSFORMATION_BUBBLE_RADIUS * (1 - (1 - growth) * (1 - growth)), 1];
    }
    if (progress < TRANSFORMATION_POP_START) {
      const wobble = 1 + TRANSFORMATION_WOBBLE_AMPLITUDE * Math.sin(progress * TRANSFORMATION_WOBBLE_SPEED);
      return [TRANSFORMATION_BUBBLE_RADIUS * wobble, 1];
    }
    const pop = (progress - TRANSFORMATION_POP_START) / (1 - TRANSFORMATION_POP_START);
    return [TRANSFORMATION_BUBBLE_RADIUS * (1 + TRANSFORMATION_POP_GROWTH * pop), 1 - pop];
  }

  draw() {
    const [radius, opacity] = this.shape();
    context.save();
    context.globalAlpha = opacity;

    const gradient = context.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius);
    gradient.addColorStop(0, `rgba(${TRANSFORMATION_COLOR}, 0.04)`);
    gradient.addColorStop(1, `rgba(${TRANSFORMATION_COLOR}, 0.35)`);
    context.fillStyle = gradient;
    context.strokeStyle = `rgba(${TRANSFORMATION_COLOR}, 0.9)`;
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.fill();
    context.stroke();

    // Reflejo de la burbuja
    context.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    context.beginPath();
    context.arc(0, 0, radius * 0.78, Math.PI * 1.1, Math.PI * 1.4);
    context.stroke();

    // Chispas de energía girando alrededor de la nave
    context.fillStyle = '#fff';
    for (let index = 0; index < TRANSFORMATION_ORBIT_DOT_COUNT; index++) {
      const angle = this.progress * Math.PI * 2 * TRANSFORMATION_ORBIT_TURNS
        + (index / TRANSFORMATION_ORBIT_DOT_COUNT) * Math.PI * 2;
      context.beginPath();
      context.arc(Math.cos(angle) * radius * 0.7, Math.sin(angle) * radius * 0.7, 1.5, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();
  }
}
