# SPEC 02 — Ladrillazo: niveles y dificultad progresiva

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-18
> **Objective:** Añadir a Ladrillazo 5 niveles consecutivos donde la velocidad de la bola sube con el nivel y el muro adopta una forma distinta y más difícil en cada uno.

---

## Por qué existe esta spec

La SPEC 01 dejó fuera "más de un nivel, progresión de dificultad" y una "velocidad de bola constante" (ver sus Decisiones). Esta spec cierra ese hueco. La dificultad no es un ajuste aparte: es una función del número de nivel. No hay selector Fácil/Normal/Difícil.

---

## Alcance

**Incluye:**

- 5 niveles con forma fija cada uno: Muro, Pirámide, Diamante, Corazón y Anillos.
- Velocidad de la bola por nivel: `320 + 35 × (nivel − 1)` px/s, con tope `MAX_BALL_SPEED` = 460 px/s.
- Variación leve por partida: la posición de los ladrillos resistentes (`gray`, 2 golpes) se sortea al construir cada nivel. La cantidad es un porcentaje fijo que sube con el nivel.
- Nuevo estado `LEVEL_COMPLETE` con pantalla de transición. Avanza con Espacio o clic.
- Al limpiar un nivel (menos el último) se gana 1 vida, con tope de 4 vidas. Puntaje y vidas se conservan entre niveles.
- `VICTORY` solo al limpiar el nivel 5.
- El HUD muestra "Nivel N/5".
- Una partida nueva (desde inicio, fin de partida o victoria) empieza en el nivel 1 con 3 vidas.
- Actualizar `arkanoid/CLAUDE.md` y `arkanoid/README.md`.

**Fuera de alcance (para specs futuras):**

- Selector de dificultad (Fácil/Normal/Difícil).
- Modo infinito o más de 5 niveles.
- Aumento de velocidad dentro de un mismo nivel (por ladrillo destruido o por tiempo).
- Guardar el nivel más alto alcanzado. `localStorage` sigue guardando solo `ladrillazo:highScore`.
- Power-ups, ladrillos indestructibles, ladrillos móviles.
- Cambios de tamaño de la pala por nivel.
- Música o sonidos nuevos para la transición.
- Pausa y menú de opciones.

---

## Modelo de datos

Convenciones de la SPEC 01: coordenadas con origen arriba a la izquierda, píxeles lógicos, velocidades en px/s, `deltaTime` en segundos. Las constantes viven en el archivo de la clase que configuran.

```js
// Nuevo estado en GAME_STATES (src/game.js)
LEVEL_COMPLETE: 'levelComplete',

// Definición de un nivel (src/systems/levelDefinitions.js)
// '#' = ladrillo, '.' = hueco. Cada fila mide exactamente 12 caracteres.
const LEVEL_DEFINITIONS = [
  { name: 'Muro', resistantRatio: 0, shape: [/* 4 filas */] },
  { name: 'Pirámide', resistantRatio: 0.10, shape: [/* 6 filas */] },
  { name: 'Diamante', resistantRatio: 0.15, shape: [/* 10 filas */] },
  { name: 'Corazón', resistantRatio: 0.20, shape: [/* 9 filas */] },
  { name: 'Anillos', resistantRatio: 0.25, shape: [/* 9 filas */] },
];

// Dificultad derivada del nivel (src/systems/levelDifficulty.js)
const BASE_BALL_SPEED = 320;
const BALL_SPEED_STEP_PER_LEVEL = 35;
const MAX_BALL_SPEED = 460;
const MAX_LIVES = 4;
```

Formas (se escriben tal cual en `levelDefinitions.js`):

```
Nivel 1 — Muro (48)   Nivel 2 — Pirámide (42)   Nivel 3 — Diamante (60)
############           .....##.....              .....##.....
############           ....####....              ....####....
############           ...######...              ...######...
############           ..########..              ..########..
                       .##########.              .##########.
                       ############              .##########.
                                                 ..########..
                                                 ...######...
                                                 ....####....
                                                 .....##.....
```

```
Nivel 4 — Corazón (74)   Nivel 5 — Anillos (64)
.####..####.             ############
############             #..........#
############             #.########.#
############             #.#......#.#
.##########.             #.#.####.#.#
..########..             #.#......#.#
...######...             #.########.#
....####....             #..........#
.....##.....             ############
```

Ladrillos de cada nivel:

| Nivel | Forma    | Ladrillos | Ratio resistentes | Resistentes (`round`) | Velocidad de bola |
| ----- | -------- | --------- | ----------------- | --------------------- | ----------------- |
| 1     | Muro     | 48        | 0                 | 0                     | 320 px/s          |
| 2     | Pirámide | 42        | 0.10              | 4                     | 355 px/s          |
| 3     | Diamante | 60        | 0.15              | 9                     | 390 px/s          |
| 4     | Corazón  | 74        | 0.20              | 15                    | 425 px/s          |
| 5     | Anillos  | 64        | 0.25              | 16                    | 460 px/s          |

Color y puntos de los ladrillos normales: se asignan por fila, en ciclo `red, yellow, green, cyan, magenta` (50, 40, 30, 20, 10 puntos, 1 golpe). Un ladrillo resistente es `gray`, 2 golpes, 60 puntos, y reemplaza a uno normal elegido al azar entre los de la forma.

Estado de partida (cambios sobre `Game`):

```js
// Campos nuevos o modificados
this.currentLevel = 1;   // 1..LEVEL_DEFINITIONS.length
this.lives;              // máximo MAX_LIVES
```

Todos los números anteriores viven como constantes con nombre en el archivo de la clase que configuran.

---

## Plan de implementación

Una clase por archivo, camelCase, sin abreviaturas. Cada paso deja el juego ejecutable.

```
arkanoid/src/
├── game.js                    (modificado: currentLevel, LEVEL_COMPLETE, vidas)
├── entities/
│   └── ball.js                (modificado: velocidad por nivel)
├── systems/
│   ├── levelDefinitions.js    (nuevo: LEVEL_DEFINITIONS)
│   ├── levelDifficulty.js     (nuevo: LevelDifficulty)
│   └── levelLayout.js         (modificado: LevelBuilder.build(levelNumber); se elimina LEVEL_ROWS)
└── ui/
    ├── hud.js                 (modificado: muestra "Nivel N/5")
    └── screenRenderer.js      (modificado: pantalla LEVEL_COMPLETE)
```

1. **Formas.** Crear `levelDefinitions.js` con los 5 niveles. Reescribir `LevelBuilder.build(levelNumber)` para leer la matriz y colorear por fila (sin resistentes aún). `Game` añade `currentLevel = 1`. Registrar el script en `index.html` antes de `levelLayout.js`. Prueba: con `currentLevel` en 1 se ve el Muro. Cambiar el valor a mano muestra cada forma.
2. **Resistentes al azar.** En `LevelBuilder`, tras construir los ladrillos, convertir `Math.round(ratio × total)` ladrillos elegidos al azar en `gray`. Prueba: dos cargas del nivel 3 dan posiciones distintas y 9 grises.
3. **Dificultad.** Crear `LevelDifficulty` con `ballSpeedForLevel(levelNumber)` (lineal, con tope). `Ball` recibe la velocidad al lanzar en lugar de usar `BALL_SPEED` fijo. Prueba: con `currentLevel` en 5 la bola viaja a 460 px/s.
4. **Transición.** Añadir `LEVEL_COMPLETE`. Al limpiar un nivel menor que el último: sumar 1 vida con tope `MAX_LIVES`, pasar a `LEVEL_COMPLETE`. Espacio o clic: `currentLevel += 1`, construir el nivel, bola a `SERVING`. Pantalla en `ScreenRenderer` con "Nivel N completado" y el nombre del siguiente. Prueba: limpiar el nivel 1 y ver el nivel 2.
5. **Victoria y reinicio.** `VICTORY` solo al limpiar el último nivel. `startNewGame` reinicia `currentLevel` a 1. Reducir `MAX_DELTA_TIME` a `1 / 30`. Prueba: completar los 5 niveles y ver victoria. Reiniciar y ver el nivel 1.
6. **HUD.** `Hud` dibuja "Nivel N/5" sin pisar puntaje, récord ni vidas. Prueba: el número cambia al avanzar.
7. **Documentación.** En commits `docs` separados de los `feat`: actualizar el árbol y los puntos clave de `arkanoid/CLAUDE.md` (ya no es "un nivel" ni "velocidad constante") y `arkanoid/README.md` (niveles, formas, dificultad, vidas).

---

## Criterios de aceptación

- [x] `index.html` abre sin errores ni advertencias en la consola.
- [x] Una partida nueva empieza en el nivel 1 con 3 vidas y puntaje 0.
- [x] El HUD muestra "Nivel N/5" y el número cambia al avanzar de nivel.
- [x] Los niveles 1 a 5 muestran las formas Muro, Pirámide, Diamante, Corazón y Anillos, con 48, 42, 60, 74 y 64 ladrillos.
- [x] El nivel 1 no tiene ladrillos grises. Los niveles 2 a 5 tienen 4, 9, 15 y 16 grises.
- [x] Al reiniciar el mismo nivel en dos partidas, las posiciones de los grises pueden diferir y la forma es idéntica.
- [x] Un ladrillo gris sigue pidiendo 2 golpes y suma 60.
- [x] La velocidad de la bola es 320, 355, 390, 425 y 460 px/s en los niveles 1 a 5.
- [x] La velocidad se mantiene constante en todos los rebotes dentro de un nivel.
- [x] Perder una vida no cambia la velocidad del nivel actual.
- [x] Al limpiar los niveles 1 a 4 aparece la pantalla de transición con el nombre del nivel siguiente.
- [x] En la transición, Espacio o clic cargan el siguiente nivel con la bola sobre la pala.
- [x] Al limpiar un nivel con 3 vidas, pasan a 4. Con 4 vidas siguen en 4.
- [x] El puntaje se conserva entre niveles.
- [x] Al limpiar el nivel 5 aparece la pantalla de victoria y no se suma vida.
- [x] Desde fin de partida o victoria, Espacio o clic empiezan en el nivel 1 con 3 vidas.
- [x] El récord se guarda en `localStorage['ladrillazo:highScore']` al terminar la partida, y no se escribe ninguna otra clave.
- [x] Cada clase está en su propio archivo en camelCase y los scripts nuevos están en `index.html` antes de `src/main.js`.
- [x] No hay identificadores abreviados (`ctx`, `dt`, `vx`) en `src/`.
- [x] El árbol de `arkanoid/CLAUDE.md` y `arkanoid/README.md` coincide con los archivos reales.

---

## Decisiones

- **Sí:** 5 niveles con victoria al final. Es una partida corta, con pocas formas que diseñar y fácil de verificar.
- **No:** modo infinito. Pide ciclo de formas y tope de dificultad sin final. Va en otra spec.
- **Sí:** dificultad como función del nivel, sin selector. Es lo que se pidió y evita un segundo eje de balance.
- **Sí:** formas como matrices de texto escritas a mano. Control total de la silueta y datos fáciles de leer. Se descartaron las formas generadas por función.
- **Sí:** variación leve en la posición de los ladrillos resistentes. Mantiene la silueta predeterminada y hace que cada partida se sienta distinta. Se descartaron los huecos al azar, que pueden dejar ladrillos inalcanzables, y los colores al azar, que no afectan la dificultad.
- **Sí:** el ratio de resistentes sube con el nivel (0 → 25 %). Es el segundo factor de dificultad junto con la velocidad. El nivel 1 queda sin grises como introducción.
- **Sí:** velocidad lineal `+35 px/s` por nivel con tope. Se eligió ese paso sobre +30 y +50. Es predecible y llega a 460 px/s. Descartada la tabla por nivel, que añade datos sin beneficio.
- **No:** subir la velocidad dentro del nivel. Es más difícil de balancear y de probar.
- **Sí:** +1 vida al limpiar un nivel, con tope de 4. Compensa la dificultad creciente sin permitir acumular vidas sin límite. No se da vida al limpiar el último nivel, porque la partida termina.
- **Sí:** puntaje y vidas se conservan entre niveles. El récord premia llegar lejos.
- **Sí:** pantalla de transición con avance por Espacio o clic. Reutiliza la misma entrada que el resto de pantallas y da una pausa antes de la bola más rápida.
- **No:** persistir el nivel más alto. `localStorage` queda con una sola clave, como en la SPEC 01.
- **Sí:** `MAX_DELTA_TIME` baja a `1 / 30`. A 460 px/s el límite anterior (0,05 s) permitía saltos de 23 px por cuadro, casi la altura de un ladrillo.

---

## Riesgos

| Riesgo                                                                          | Mitigación                                                                                                          |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| La bola atraviesa ladrillos a 460 px/s en cuadros lentos                        | `MAX_DELTA_TIME = 1 / 30` limita el avance a ~15 px por cuadro, menor que el alto del ladrillo (24 px).             |
| La bola queda atrapada dentro de los Anillos entre ladrillos cercanos           | Los pasillos internos miden al menos 1 ladrillo (48 px). Se mantiene la regla de una colisión por cuadro. Probar a mano el nivel 5. |
| Una forma deja ladrillos inalcanzables y no se puede ganar                      | Todas las formas son compactas y se destruyen desde fuera hacia dentro. Se verifica jugando cada nivel completo.    |
| El muro del Diamante (10 filas, hasta y = 300) deja poco espacio a la bola      | La pala queda cerca de y = 440. Verificar a mano que hay recorrido libre.                                           |
| Una fila de la matriz con largo distinto de 12 rompe el centrado                | `LevelBuilder` valida el largo y lanza un error claro en consola.                                                   |
| Cambiar `MAX_DELTA_TIME` ralentiza el juego en equipos a menos de 30 fps        | Es un efecto aceptado. El juego sigue jugable, solo en cámara lenta.                                                |

---

## Lo que **no** está en esta spec

- Selector de dificultad.
- Modo infinito o más de 5 niveles.
- Aceleración de la bola dentro de un nivel.
- Guardar el nivel más alto alcanzado.
- Power-ups, ladrillos indestructibles o móviles.
- Sonidos o música nuevos.
- Pausa, opciones, soporte táctil o móvil.
- Pruebas automatizadas, bundler o dependencias.

Cada uno, si se aborda, va en su propia spec.
