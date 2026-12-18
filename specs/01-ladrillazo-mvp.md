# SPEC 01 — Ladrillazo: MVP jugable

> **Status:** Implementado
> **Depends on:** Ninguna
> **Date:** 2026-12-18
> **Objective:** Construir en `arkanoid/` un juego original de ladrillos llamado Ladrillazo, con un nivel, 3 vidas, puntaje y récord en `localStorage`, jugable de inicio a fin en el navegador.

---

## Por qué existe esta spec

La carpeta `arkanoid/` solo tiene el README inicial y los assets (`assets/spritesheet-breakout.png`, `assets/spritesheet.js`, `assets/sounds/`). Esta spec define el primer juego completo y funcional. El juego es una creación original (nombre, nivel y reglas propios) que usa los assets entregados. El spritesheet es de Petraheim y pide crédito, que irá en el README.

---

## Alcance

**Incluye:**

- Un único nivel con un muro de ladrillos definido a mano.
- Ladrillos de 1 golpe (colores) y ladrillos resistentes de 2 golpes (sprite `gray`).
- Pala controlada con mouse y con teclado (flechas o A/D).
- Bola que se lanza con Espacio o clic, rebota en paredes, pala y ladrillos, y cambia de ángulo según el punto de impacto en la pala.
- 3 vidas. Se pierde una vida cuando la bola cae. Con la tercera, fin de partida.
- Puntaje por ladrillo destruido, mostrado en un HUD con puntaje, récord y vidas.
- Pantallas de inicio, fin de partida y victoria, con reinicio por Espacio o clic.
- Récord (mejor puntaje) guardado en `localStorage`.
- Sonidos `ball-bounce.mp3` y `break-sound.mp3`, y animación de explosión al destruir un ladrillo.
- Canvas con resolución lógica fija escalado por CSS manteniendo proporción.
- Documentación: `arkanoid/CLAUDE.md`, `arkanoid/README.md` y fila en el `README.md` raíz.

**Fuera de alcance (para specs futuras):**

- Más de un nivel, progresión de dificultad o generación infinita.
- Power-ups, bolas múltiples, láser o cambios de tamaño de la pala.
- Menú de pausa y opciones (volumen, mute).
- Ranking con varias entradas o iniciales.
- Ranking compartido entre jugadores o dispositivos (requeriría backend).
- Soporte táctil y diseño móvil.
- `IndexedDB`, versionado del almacenamiento y migraciones.
- Música de fondo.
- Pruebas automatizadas y build.

---

## Modelo de datos

Coordenadas con origen arriba a la izquierda. Tamaños en píxeles lógicos. Velocidades en píxeles por segundo. `deltaTime` en segundos.

```js
// Estados de la partida (Game)
const GAME_STATES = {
  START: 'start',       // pantalla de inicio
  SERVING: 'serving',   // bola pegada a la pala, esperando lanzamiento
  PLAYING: 'playing',
  GAME_OVER: 'gameOver',
  VICTORY: 'victory',
};

// Estado de la partida
const session = {
  state: 'start',
  score: 0,
  lives: 3,
  highScore: 0,       // leído de localStorage al arrancar
};

// Ladrillo (Brick)
const brick = {
  column: 0,
  row: 0,
  color: 'red',       // clave de SPRITES.blocks: red | yellow | green | cyan | magenta | gray
  hitsRemaining: 1,   // 2 para 'gray'
  points: 50,
  isAlive: true,
};

// Récord persistido
// localStorage key: 'ladrillazo:highScore'  → string con un entero
```

Configuración del nivel (`src/systems/levelLayout.js`): matriz de filas, cada una con el color de la fila. Cada fila ocupa las 12 columnas.

| Fila | Color     | Golpes | Puntos |
| ---- | --------- | ------ | ------ |
| 0    | `gray`    | 2      | 60     |
| 1    | `red`     | 1      | 50     |
| 2    | `yellow`  | 1      | 40     |
| 3    | `green`   | 1      | 30     |
| 4    | `cyan`    | 1      | 20     |
| 5    | `magenta` | 1      | 10     |

Convenciones:

- Resolución lógica del canvas: 640 × 480.
- Ladrillo dibujado a 48 × 24 (el sprite mide 32 × 16, escala 1.5). 12 columnas = 576 px, con margen lateral de 32 px.
- Bola dibujada a 16 × 16 (radio de colisión 8). Pala dibujada a 96 × 14 (el sprite mide 162 × 14).
- Velocidad de la bola constante: 320 px/s. Ángulo máximo de salida desde la pala: 60° respecto a la vertical.
- Lanzamiento de la bola desde `SERVING`: ángulo aleatorio entre -20° y 20° respecto a la vertical, hacia arriba.
- Velocidad de la pala con teclado: 480 px/s.
- Fuente de control de la pala: gana el último dispositivo usado. Un movimiento del mouse activa el modo mouse. Pulsar una tecla de dirección activa el modo teclado.
- Todos los números anteriores viven como constantes con nombre en el archivo de la clase que configuran.

---

## Plan de implementación

Archivos nuevos dentro de `arkanoid/`. Una clase por archivo, nombre en camelCase, sin abreviaturas.

```
arkanoid/
├── index.html
├── style.css
├── CLAUDE.md
├── README.md
├── assets/                    (existente, sin modificar)
└── src/
    ├── main.js                (solo arranque)
    ├── game.js                (Game: estados y bucle)
    ├── entities/
    │   ├── paddle.js          (Paddle)
    │   ├── ball.js            (Ball)
    │   ├── brick.js           (Brick)
    │   └── explosion.js       (Explosion)
    ├── systems/
    │   ├── inputController.js (InputController)
    │   ├── collisionDetector.js (CollisionDetector)
    │   ├── levelLayout.js     (LEVEL_ROWS + LevelBuilder)
    │   ├── soundPlayer.js     (SoundPlayer)
    │   └── highScoreStorage.js (HighScoreStorage)
    └── ui/
        ├── hud.js             (Hud)
        └── screenRenderer.js  (ScreenRenderer)
```

Pasos. Cada uno deja el juego ejecutable.

1. **Esqueleto.** Crear `index.html`, `style.css` y `src/main.js`. `index.html` carga `assets/spritesheet.js` antes que `src/`. Canvas 640 × 480 escalado por CSS con `aspect-ratio`. `main.js` llama `loadSpritesheet` y arranca un bucle `requestAnimationFrame` con `deltaTime`. Crear `src/game.js` con el estado `START` y el fondo. Prueba: abrir `index.html`, ver el canvas sin errores en consola.
2. **Pala e input.** Crear `InputController` (posición del mouse convertida a coordenadas lógicas, teclas izquierda/derecha, lanzamiento) y `Paddle`. La pala sigue al mouse o a las teclas y no sale del canvas. Prueba: mover la pala con ambos métodos.
3. **Bola y rebotes.** Crear `Ball` y `CollisionDetector` (círculo contra rectángulo). Estado `SERVING` con la bola sobre la pala. Espacio o clic lanza. Rebote en paredes y techo. Rebote en la pala con ángulo según el punto de impacto. Prueba: lanzar y ver los rebotes.
4. **Ladrillos.** Crear `Brick` y `levelLayout.js` con `LevelBuilder`. Dibujar el muro. Colisión bola-ladrillo con rebote en el eje correcto, descuento de golpes y destrucción. Prueba: destruir ladrillos, el gris pide 2 golpes.
5. **Vidas, puntaje y estados.** Crear `Hud` y `ScreenRenderer`. Puntaje por ladrillo. La bola que cae resta una vida y vuelve a `SERVING`. Con 0 vidas, `GAME_OVER`. Sin ladrillos vivos, `VICTORY`. Espacio o clic reinicia. Prueba: perder las 3 vidas y limpiar el muro.
6. **Sonido y explosión.** Crear `SoundPlayer` (rebote en paredes, pala y golpes que no destruyen; `break-sound` al destruir) y `Explosion` con `EXPLOSION_FRAMES` y `EXPLOSION_DURATION`. Prueba: oír ambos sonidos y ver la animación.
7. **Récord.** Crear `HighScoreStorage` con la clave `ladrillazo:highScore`. Al terminar la partida se guarda si el puntaje supera el récord. Si `localStorage` falla, usa una variable en memoria. El HUD y las pantallas muestran el récord. Prueba: recargar la página y ver el récord conservado.
8. **Documentación.** En commits `docs` separados de los `feat`: crear `arkanoid/CLAUDE.md` con el árbol de arquitectura, reescribir `arkanoid/README.md` (descripción en español, controles, cómo ejecutar, crédito a Petraheim por el spritesheet) y añadir la fila de Ladrillazo a la tabla del `README.md` raíz.

---

## Criterios de aceptación

- [x] `index.html` abre sin errores ni advertencias en la consola del navegador.
- [x] El título de la pestaña y el texto de la pantalla de inicio dicen "Ladrillazo".
- [x] El mouse mueve la pala y esta no sale de los bordes del canvas.
- [x] Las flechas izquierda/derecha y A/D mueven la pala.
- [x] Con la bola sobre la pala, Espacio o clic izquierdo la lanzan hacia arriba, con un ángulo entre -20° y 20° respecto a la vertical.
- [x] Si se mueve el mouse tras usar el teclado, la pala sigue al mouse, y si se pulsa una flecha o A/D tras usar el mouse, la pala sigue al teclado.
- [x] Con teclado, la pala se mueve a 480 px/s.
- [x] La bola rebota en las paredes laterales y en el techo.
- [x] Un impacto en el borde izquierdo de la pala desvía la bola a la izquierda y uno en el borde derecho a la derecha.
- [x] La velocidad de la bola se mantiene en 320 px/s en todos los rebotes.
- [x] Un ladrillo de color desaparece al primer golpe y suma sus puntos exactos (50, 40, 30, 20 o 10 según la fila).
- [x] Un ladrillo `gray` sobrevive al primer golpe, desaparece al segundo y suma 60.
- [x] Destruir un ladrillo reproduce `break-sound.mp3` y una animación de explosión del color del ladrillo.
- [x] Rebotar en pared, pala o ladrillo resistente reproduce `ball-bounce.mp3`.
- [x] Si la bola cae por abajo, las vidas bajan en 1 y la bola vuelve sobre la pala.
- [x] Al perder la tercera vida aparece la pantalla de fin de partida con el puntaje final.
- [x] Al destruir todos los ladrillos aparece la pantalla de victoria.
- [x] Desde fin de partida o victoria, Espacio o clic inician una partida nueva con 3 vidas, puntaje 0 y el muro completo.
- [x] El HUD muestra puntaje, récord y vidas, y se actualiza en cada cambio.
- [x] Si el puntaje final supera el récord, `localStorage['ladrillazo:highScore']` guarda el nuevo valor.
- [x] Al recargar la página, el récord anterior se muestra en el HUD.
- [x] Con `localStorage` bloqueado, el juego sigue funcionando sin errores y el récord vive solo durante la sesión.
- [x] Al redimensionar la ventana, el canvas conserva su proporción 4:3 y el mouse sigue alineado con la pala.
- [x] Cada clase está en su propio archivo en camelCase y todos los scripts están registrados en `index.html` antes de `src/main.js`.
- [x] No hay identificadores abreviados (`ctx`, `dt`, `vx`) en `src/`.
- [x] El árbol de `arkanoid/CLAUDE.md` y `arkanoid/README.md` coincide con los archivos reales.
- [x] El `README.md` raíz lista Ladrillazo en su tabla.

---

## Decisiones

- **Sí:** juego original llamado Ladrillazo con nivel, puntajes y reglas propios. Evita copiar un juego existente y deja libertad de diseño.
- **Sí:** usar los assets de `arkanoid/assets/` tal como están. Son los entregados para el proyecto. `assets/spritesheet.js` no se modifica, aunque use nombres abreviados (`ctx`, `cb`).
- **Sí:** `localStorage` con una sola clave `ladrillazo:highScore`. Es un sitio estático, un entero cabe de sobra y no hay consultas.
- **No:** `IndexedDB`. Complejidad asíncrona sin beneficio para un solo número.
- **No:** récord compartido entre jugadores. Pedía backend. "DB local" se interpretó como persistencia por navegador.
- **No:** clave versionada (`:v1`). El dato es un entero, y si cambia el formato se descarta y se reconstruye.
- **Sí:** 1 nivel. Es el mínimo jugable y mantiene el MVP pequeño.
- **Sí:** ladrillos resistentes de 2 golpes. Se eligió explícitamente. Aprovecha el sprite `gray` y añade el estado `hitsRemaining`.
- **No:** power-ups. Merecen su propia spec con sus sprites y reglas.
- **Sí:** mouse más teclado. El mouse es lo natural en escritorio y el teclado da una alternativa.
- **Sí:** gana el último dispositivo de entrada usado (mouse o teclado). Evita que uno bloquee al otro y no requiere configuración.
- **Sí:** lanzamiento con ángulo aleatorio de ±20°. Evita partidas idénticas sin comprometer el control del jugador.
- **Sí:** pala a 480 px/s con teclado. Es más ágil que la bola (320 px/s) y cruza el canvas en poco más de 1 s.
- **Sí:** velocidad de bola constante. Simplifica el MVP. La aceleración queda para niveles futuros.
- **Sí:** resolución lógica fija con escalado CSS. Evita lógica de layout y deja la física independiente del tamaño de la ventana.
- **Sí:** `deltaTime` en segundos para el movimiento. La velocidad no depende de la tasa de refresco.

---

## Riesgos

| Riesgo                                                                  | Mitigación                                                                                      |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| La bola atraviesa ladrillos o pala a velocidad alta (efecto túnel)      | A 320 px/s y 60 fps avanza ~5 px por cuadro. Limitar `deltaTime` a un máximo con constante.     |
| La bola queda atrapada en una esquina entre dos ladrillos               | Resolver una sola colisión de ladrillo por cuadro, la de mayor penetración.                     |
| El navegador bloquea audio hasta que hay un gesto del usuario           | El primer sonido ocurre tras Espacio o clic de inicio. `SoundPlayer` ignora errores de `play()`.|
| `localStorage` desactivado o lleno                                      | `HighScoreStorage` captura la excepción y cae a una variable en memoria.                        |
| El spritesheet no carga (abierto con `file://` o ruta errónea)          | Mostrar "Cargando…" hasta que `ssLoaded` sea verdadero. Error visible en consola.               |
| Rebote vertical y horizontal ambiguos al golpear la esquina de un ladrillo | Elegir el eje con menor penetración y probar manualmente en el paso 4.                       |

---

## Lo que **no** está en esta spec

- Niveles adicionales, progresión de dificultad o modo infinito.
- Power-ups y bolas múltiples.
- Pausa, opciones, volumen y mute.
- Ranking con varias entradas, iniciales o puntajes en línea.
- Soporte táctil o móvil.
- Música de fondo.
- Pruebas automatizadas, bundler o dependencias.

Cada uno, si se aborda, va en su propia spec.
