# SPEC 03 — Ladrillazo: pausa

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-18
> **Objective:** Permitir pausar y reanudar la partida de Ladrillazo con las teclas P o Esc, y pausarla sola cuando la pestaña pierde el foco.

---

## Por qué existe esta spec

La SPEC 01 dejó "menú de pausa y opciones" fuera de alcance. Esta spec cubre solo la pausa. No depende de la SPEC 02: pausa el estado en curso sea cual sea, y puede implementarse antes o después de ella.

---

## Alcance

**Incluye:**

- Nuevo estado `PAUSED` en `GAME_STATES`.
- Pausar y reanudar con `P` o `Esc`. Ambas teclas alternan.
- Solo se puede pausar desde `SERVING` y `PLAYING`. En cualquier otro estado, las teclas de pausa no hacen nada.
- Al reanudar, el juego vuelve exactamente al estado desde el que se pausó.
- Pantalla de pausa: escena congelada con una capa oscura y el texto "Pausa" más la ayuda "P o Esc para continuar".
- Auto-pausa cuando la pestaña o la ventana pierde el foco, si el estado es `SERVING` o `PLAYING`.
- Durante la pausa, nada se actualiza: bola, pala, explosiones y colisiones quedan congeladas.
- Solo las teclas de pausa reanudan. El clic y Espacio no reanudan.
- Actualizar `arkanoid/CLAUDE.md` y `arkanoid/README.md` (controles y estados).

**Fuera de alcance (para specs futuras):**

- Menú de pausa con botones u opciones (volumen, mute, reiniciar, salir).
- Cuenta regresiva al reanudar.
- Pausar el audio ya en reproducción. Los sonidos cortos terminan solos.
- Botón de pausa en pantalla y soporte táctil.
- Reanudar automáticamente al recuperar el foco.

---

## Modelo de datos

Convenciones de la SPEC 01. Las constantes viven en el archivo de la clase que configuran.

```js
// Nuevo estado en GAME_STATES (src/game.js)
PAUSED: 'paused',

// Campo nuevo en Game
this.stateBeforePause = null;   // 'serving' | 'playing' mientras state === 'paused'

// Constantes nuevas (src/systems/inputController.js)
const PAUSE_KEYS = ['KeyP', 'Escape'];

// Constantes nuevas (src/ui/screenRenderer.js)
const PAUSE_TITLE = 'Pausa';
const PAUSE_HINT = 'P o Esc para continuar';
const PAUSE_OVERLAY_COLOR = 'rgba(0, 0, 0, 0.6)';
```

`InputController` expone `consumePauseRequest()`, consume-una-vez, igual que `consumeLaunchRequest()`.

---

## Plan de implementación

Una clase por archivo, camelCase, sin abreviaturas. Cada paso deja el juego ejecutable.

```
arkanoid/src/
├── game.js                  (modificado: PAUSED, stateBeforePause, pause/resume)
├── systems/
│   └── inputController.js   (modificado: consumePauseRequest)
└── ui/
    └── screenRenderer.js    (modificado: pantalla de pausa)
```

1. **Input.** En `InputController`, detectar `KeyP` y `Escape` en `keydown` y exponer `consumePauseRequest()`. Ignorar `event.repeat` para que mantener la tecla no alterne. Prueba: loguear en consola al pulsar cada tecla, una vez por pulsación.
2. **Estado.** Añadir `PAUSED` y `stateBeforePause` a `Game`. Con la solicitud de pausa en `SERVING` o `PLAYING`, guardar el estado y pasar a `PAUSED`. En `PAUSED`, la misma solicitud restaura el estado guardado. En `PAUSED`, `update` no mueve pala, bola ni explosiones. Prueba: la bola se congela y continúa en el mismo punto.
3. **Entradas viejas.** Al entrar y al salir de `PAUSED`, descartar cualquier solicitud de lanzamiento pendiente con `consumeLaunchRequest()`. Prueba: pulsar Espacio o clic durante la pausa y reanudar no lanza la bola.
4. **Pantalla.** En `ScreenRenderer`, dibujar la capa oscura, "Pausa" y la ayuda sobre la escena congelada. `Game.render` sigue dibujando ladrillos, pala, bola y HUD debajo. Prueba: la escena se ve atenuada con el texto.
5. **Auto-pausa.** En `Game` (o en `main.js` solo para registrar el evento), escuchar `window` `blur` y `document` `visibilitychange` con `hidden`. Si el estado es `SERVING` o `PLAYING`, pausar. Prueba: cambiar de pestaña con la bola en juego y volver: sigue en pausa.
6. **Documentación.** En commits `docs` separados de los `feat`: añadir el estado y los controles a `arkanoid/CLAUDE.md` y `arkanoid/README.md`.

---

## Criterios de aceptación

- [X] `index.html` abre sin errores ni advertencias en la consola.
- [x] Pulsar `P` con la bola en juego muestra la pantalla de pausa.
- [x] Pulsar `Esc` con la bola en juego muestra la pantalla de pausa.
- [x] Pulsar `P` o `Esc` en pausa reanuda el juego.
- [x] Mantener pulsada la tecla de pausa no alterna entre pausa y juego.
- [x] Se puede pausar y reanudar en `SERVING` (bola sobre la pala) y vuelve a `SERVING`.
- [x] Se puede pausar y reanudar en `PLAYING` y vuelve a `PLAYING` con la bola en el mismo punto y la misma dirección.
- [x] Durante la pausa la bola, la pala y las explosiones no se mueven, y mover el mouse o pulsar flechas no mueve la pala.
- [x] Durante la pausa no se pierden vidas ni se suma puntaje.
- [x] En la pantalla de inicio, de fin de partida y de victoria, `P` y `Esc` no hacen nada.
- [x] Un clic o Espacio durante la pausa no reanudan ni lanzan la bola, ni al reanudar con la tecla.
- [x] Cambiar de pestaña o ventana durante `SERVING` o `PLAYING` deja el juego en `PAUSED`.
- [x] Al volver a la pestaña el juego sigue pausado hasta pulsar `P` o `Esc`.
- [x] Perder el foco en la pantalla de inicio, fin de partida o victoria no cambia el estado.
- [x] La pantalla de pausa muestra "Pausa" y "P o Esc para continuar".
- [X] Tras reanudar, la pala vuelve a seguir al último dispositivo usado sin saltos.
- [x] Cada clase sigue en su propio archivo en camelCase y no hay identificadores abreviados nuevos en `src/`.
- [x] El árbol y los controles de `arkanoid/CLAUDE.md` y `arkanoid/README.md` coinciden con el código.

---

## Decisiones

- **Sí:** spec aparte de la SPEC 02. La pausa es independiente de niveles y cada spec mantiene un solo objetivo.
- **Sí:** `P` o `Esc`, ambas alternan. Cubre el hábito de cada jugador. `Esc` puede salir de pantalla completa en el navegador, pero `P` queda como alternativa fiable.
- **No:** reanudar con clic. Un clic accidental no debe soltar la bola, y el clic ya significa "lanzar" en `SERVING`.
- **Sí:** auto-pausa al perder el foco. Evita perder una vida sin querer al cambiar de pestaña.
- **No:** reanudar solo al recuperar el foco. El jugador puede no estar listo.
- **Sí:** pausar solo en `SERVING` y `PLAYING`. En las demás pantallas no hay partida en curso.
- **Sí:** nuevo estado `PAUSED` con `stateBeforePause`, en lugar de un booleano. Mantiene una sola máquina de estados y las pantallas siguen decidiéndose por `state`.
- **Sí:** descartar solicitudes de lanzamiento pendientes al entrar y salir de pausa. Evita que un clic o Espacio durante la pausa lance la bola al reanudar.
- **No:** cuenta regresiva al reanudar. Añade temporizador y estado extra sin necesidad hoy.
- **No:** pausar el audio. Los sonidos son cortos y `SoundPlayer` no mantiene sonidos largos.

---

## Riesgos

| Riesgo                                                                                       | Mitigación                                                                                          |
| -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Tras una pausa larga, el primer `deltaTime` es enorme y la bola salta                        | `MAX_DELTA_TIME` ya limita cada cuadro. El bucle `requestAnimationFrame` sigue activo durante la pausa. |
| Con la pestaña oculta el navegador detiene `requestAnimationFrame`                           | La auto-pausa se dispara por el evento `visibilitychange`, no por el bucle.                         |
| `Esc` tiene efectos propios del navegador (salir de pantalla completa)                       | `P` funciona como alternativa. No se bloquea el comportamiento del navegador.                       |
| `blur` y `visibilitychange` se disparan a la vez y pausan dos veces                          | Pausar solo si el estado es `SERVING` o `PLAYING`; el segundo evento ya encuentra `PAUSED`.         |
| Una tecla de pausa mantenida alterna a alta frecuencia                                       | Ignorar `event.repeat` en `InputController`.                                                        |

---

## Lo que **no** está en esta spec

- Menú de pausa con opciones, volumen o mute.
- Cuenta regresiva al reanudar.
- Pausa del audio en reproducción.
- Botón de pausa en pantalla y soporte táctil.
- Reanudación automática al recuperar el foco.

Cada uno, si se aborda, va en su propia spec.
