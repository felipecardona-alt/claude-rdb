const BOUNCE_SOUND_PATH = 'assets/sounds/ball-bounce.mp3';
const BREAK_SOUND_PATH = 'assets/sounds/break-sound.mp3';

class SoundPlayer {
  constructor() {
    this.bounceSound = new Audio(BOUNCE_SOUND_PATH);
    this.breakSound = new Audio(BREAK_SOUND_PATH);
  }

  playBounce() {
    this.play(this.bounceSound);
  }

  playBreak() {
    this.play(this.breakSound);
  }

  play(sound) {
    try {
      const playback = sound.cloneNode(true).play();
      if (playback !== undefined) {
        playback.catch(() => {});
      }
    } catch (error) {
      // El audio es opcional: si el navegador lo bloquea, el juego sigue.
    }
  }
}
