# Tetris

Implementación del clásico **Tetris** en JavaScript vanilla, usando HTML5 Canvas y CSS. Sin dependencias externas, sin frameworks, sin proceso de build: solo abrir y jugar.

![Tech](https://img.shields.io/badge/HTML5-Canvas-orange)
![Tech](https://img.shields.io/badge/CSS3-blueviolet)
![Tech](https://img.shields.io/badge/JavaScript-Vanilla-yellow)

---

## Tabla de contenidos

- [Tetris](#tetris)
  - [Tabla de contenidos](#tabla-de-contenidos)
  - [Qué hace el proyecto](#qué-hace-el-proyecto)
  - [Cómo ejecutar el juego](#cómo-ejecutar-el-juego)
    - [Opción 1: abrir el archivo directamente](#opción-1-abrir-el-archivo-directamente)
    - [Opción 2: servidor local (recomendado)](#opción-2-servidor-local-recomendado)
  - [Controles](#controles)
  - [Cómo funciona](#cómo-funciona)
    - [1. `index.html`](#1-indexhtml)
    - [2. `style.css`](#2-stylecss)
    - [3. `game.js`](#3-gamejs)
    - [Flujo del juego](#flujo-del-juego)
  - [Tecnologías](#tecnologías)
  - [Estructura del proyecto](#estructura-del-proyecto)
  - [Personalización](#personalización)
  - [Licencia](#licencia)

---

## Qué hace el proyecto

Es una versión jugable del Tetris clásico con todas las mecánicas que esperarías:

- Tablero de **10 × 20** celdas.
- Las **7 piezas estándar** (I, O, T, S, Z, J, L) con colores diferenciados.
- **Rotación** con _wall kicks_ básicos (pequeños desplazamientos para que la pieza pueda rotar pegada a la pared).
- **Soft drop** (bajada acelerada) y **hard drop** (caída instantánea).
- **Pieza fantasma** (_ghost piece_): muestra dónde aterrizará la pieza actual.
- **Vista previa** de la siguiente pieza.
- **Sistema de puntuación** clásico de Tetris (100 / 300 / 500 / 800 multiplicado por nivel).
- **Bonificaciones**: combo encadenado, T-spin, Back-to-Back y Perfect Clear, con efectos visuales y sonoros (ver abajo).
- **Niveles** que aumentan cada 10 líneas y aceleran la caída.
- **Menú de pausa** (`P` o `Esc`) con Reanudar, Reiniciar, Ver controles y selector de **Nivel inicial** (1–10, guardado en `localStorage`), y **Game Over** con opción de reinicio.
- **Piezas especiales**: cada 5 líneas aparece una pieza de 1×1 con un efecto que se activa al aterrizar (ver tabla abajo).
- **Toggle de tema** oscuro (por defecto) / claro, con la preferencia guardada en `localStorage`.
- **Skins visuales** (selector **SKIN** del panel): Retro (por defecto), Neón (fondo negro y brillo), Pastel (bloques redondeados) y Pixel art (textura 3×3). Se aplican al instante, también en pausa, y se guardan en `localStorage` (`tetris-skin`). Son independientes del tema claro/oscuro.

### Menú de pausa

`P` o `Esc` abren un menú propio (`#pause-menu`, distinto del overlay de Game Over) y bloquean todas las teclas de juego mientras está abierto:

- **Reanudar**: continúa la partida (también con `P` / `Esc`).
- **Reiniciar**: empieza una partida nueva sin recargar la página.
- **Ver controles**: muestra u oculta la lista de teclas.
- **Nivel inicial** (1–10): se aplica a la **próxima** partida y se guarda en `localStorage` (`tetris-start-level`). En Clásico, `nivel = inicial + ⌊líneas / 10⌋`; en Desafío, es el nivel de arranque.

Al reanudar se ignoran brevemente las repeticiones de tecla (`RESUME_KEY_REPEAT_COOLDOWN_MILLISECONDS`) para que una tecla aún pulsada no mueva la pieza.

### Piezas especiales

Cada `SPECIAL_PIECE_LINES_INTERVAL` (5) líneas, la siguiente pieza es especial. El panel **SPECIAL** muestra cuántas líneas faltan. La pieza no se fija en el tablero: aplica su efecto donde aterriza y desaparece.

| Pieza | Efecto |
| ----- | ------ |
| 💣 Bomba | Destruye el área 3×3 centrada en la celda de aterrizaje |
| ↔ / ↕ Rayo | Limpia la fila (↔) o la columna (↕) completa donde aterriza |
| 🎨 Tinte | Convierte en comodines (★) todos los bloques del color sobre el que cae (o del color más frecuente si cae al suelo) |
| ⬇ Gravedad | Compacta los huecos: los bloques de cada columna caen hasta el fondo |
| ❄ Congelar | Pausa la caída automática durante 5 s (aún puedes mover y soltar la pieza) |

- **Comodín (★)**: cada comodín cubre un hueco vacío de su fila para completar la línea.
- Bomba y Rayo dan `10 × nivel` puntos por bloque destruido.

### Bonificaciones

| Bonus | Cómo se consigue | Puntos |
| ----- | ---------------- | ------ |
| **Combo** | Limpiar líneas en piezas consecutivas; el 2.º clear multiplica ×2, el 3.º ×3… Se reinicia al colocar una pieza sin limpiar | Multiplica el clear |
| **T-spin** | Bloquear la T justo tras rotarla con 3+ esquinas de su caja 3×3 ocupadas | 400 / 800 / 1200 / 1600 (0–3 líneas) × nivel |
| **Back-to-Back** | Dos clears "difíciles" seguidos (Tetris o T-spin con líneas) | ×1.5 sobre el clear |
| **Perfect Clear** | Dejar el tablero completamente vacío tras limpiar líneas | +2000 × nivel |

- Los multiplicadores se acumulan (combo × Back-to-Back). El panel **COMBO** muestra el combo activo y `B2B`.
- Efectos visuales: destello del tablero y textos flotantes (`TETRIS`, `T-SPIN DOUBLE`, `COMBO x3`, `PERFECT CLEAR!`).
- Efectos sonoros (Web Audio, sin archivos): el tono sube con cada combo. `M` activa/desactiva el sonido (se guarda en `localStorage`).

### Modo Desafío

Pulsa `C` (o el botón **Modo**) para alternar entre Clásico y Desafío. En Desafío el nivel no depende de las líneas totales: cada uno tiene un objetivo y modificadores propios (`CHALLENGE_LEVELS` en `game.js`). Al cumplir el objetivo pasas al siguiente nivel (+1000 × nivel); si fallas (tiempo agotado o top-out) reintentas el mismo nivel.

| # | Nivel | Objetivo | Modificador |
| - | ----- | -------- | ----------- |
| 1 | Calentamiento | Limpiar 10 líneas | — |
| 2 | Terreno minado | Limpiar 15 líneas | 6 filas pre-colocadas |
| 3 | Contrarreloj | Limpiar 40 líneas en 2 min | Límite de tiempo |
| 4 | Marea de basura | Sobrevivir 60 s | Sube una fila de basura cada 10 s |
| 5 | Fantasmas | Limpiar 10 líneas | Piezas invisibles al tocar suelo |
| 6 | Ruinas | Limpiar 20 líneas | 8 filas pre-colocadas |
| 7 | Resistencia | Sobrevivir 90 s | Basura cada 10 s |
| 8 | Mundo al revés | Limpiar 20 líneas | Rotación inversa |
| 9 | Niebla inversa | Limpiar 15 líneas | Invisibles + rotación inversa |
| 10 | Final | Sobrevivir 120 s | Basura cada 10 s + rotación inversa |

### Récords locales

Al cargar la página aparece una pantalla de inicio con la tabla de récords, "Mejor combo" y "Máx. líneas" de todas las partidas. Pulsa **Jugar** (o `Enter` / `Espacio`) para empezar. Al terminar la partida, si la puntuación entra en el top 5 se muestra "¡Nuevo récord!" y un campo de nombre (máx. 12 caracteres; vacío = "Anónimo"); `Enter` o **Guardar** lo registra y se resalta en la tabla. Los datos (`{ name, score, lines, bestCombo, mode, date }`) se guardan en `localStorage` (`tetris-high-scores`); **Borrar récords** los elimina tras confirmar. La lógica vive en `highScores.js`.

---

## Cómo ejecutar el juego

No hay nada que instalar ni compilar. Tienes dos opciones:

### Opción 1: abrir el archivo directamente

```bash
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

### Opción 2: servidor local (recomendado)

Cualquier servidor estático funciona. Algunos ejemplos:

```bash
# Con Python 3
python3 -m http.server 8000

# Con Node.js (npx)
npx serve .

# Con PHP
php -S localhost:8000
```

Después abre `http://localhost:8000` en el navegador.

---

## Controles

| Tecla     | Acción                            |
| --------- | --------------------------------- |
| `←` / `→` | Mover la pieza horizontalmente    |
| `↑` o `X` | Rotar la pieza en sentido horario |
| `↓`       | Soft drop (bajar más rápido)      |
| `Espacio` | Hard drop (caída instantánea)     |
| `P` / `Esc` | Abrir el menú de pausa / reanudar |
| `Enter` / `Espacio` | Empezar desde la pantalla de inicio |
| `Enter`   | Guardar el nombre en un récord    |

---

## Cómo funciona

El juego se compone de tres archivos que cooperan:

### 1. `index.html`

Define la estructura visual:

- Un `<canvas id="board">` de **300 × 600** píxeles donde se renderiza el tablero.
- Un panel lateral con `SCORE`, `LINES`, `LEVEL`, vista de la siguiente pieza y la lista de controles.
- Un overlay para los estados **PAUSA** y **GAME OVER**.

### 2. `style.css`

Aporta el aspecto visual con estética _dark / retro arcade_: fondo oscuro, tipografía monoespaciada para los marcadores y _backdrop blur_ en los overlays.

### 3. `game.js`

Contiene toda la lógica del juego. A grandes rasgos:

- **Modelo del tablero**: una matriz `ROWS × COLS` donde cada celda guarda `0` (vacía) o un índice de color (1–7) que identifica la pieza.
- **Piezas**: definidas como matrices cuadradas. Para rotar se calcula la transposición + reverso de filas (`rotateCW`).
- **Detección de colisiones** (`collide`): comprueba que ninguna celda de la pieza salga del tablero ni se solape con bloques ya fijados.
- **Wall kicks** (`tryRotate`): si la rotación choca, intenta desplazar la pieza ±1 y ±2 columnas antes de descartar el giro.
- **Game loop** (`loop`): basado en `requestAnimationFrame`, acumula el tiempo transcurrido y baja la pieza una fila cuando se supera `dropInterval`.
- **Limpieza de líneas** (`clearLines`): recorre el tablero de abajo hacia arriba; cada fila completa se elimina y se inserta una vacía en la cima.
- **Puntuación**: usa la tabla clásica `[0, 100, 300, 500, 800]` multiplicada por el nivel actual; el hard drop suma 2 puntos por celda recorrida y el soft drop 1 punto por fila.
- **Nivel y velocidad**: el nivel sube cada 10 líneas; la velocidad de caída se calcula como `max(100, 1000 − (level − 1) × 90)` milisegundos.
- **Ghost piece** (`ghostY`): proyecta la posición final de la pieza actual hacia abajo y la dibuja con `globalAlpha = 0.2`.

### Flujo del juego

```
init()
  ├─ createBoard()                  → matriz vacía
  ├─ next = randomPiece()
  ├─ spawn()                        → mueve next a current y genera nueva next
  └─ requestAnimationFrame(loop)
        ↓
   loop(timestamp)
     ├─ acumula dt
     ├─ si dt ≥ dropInterval → baja la pieza o llama a lockPiece()
     ├─ draw()  (grid + tablero + ghost + pieza actual)
     └─ requestAnimationFrame(loop)

   keydown → mover / rotar / soft-drop / hard-drop / pausa
```

Cuando una pieza recién generada ya colisiona al aparecer (`spawn`), se dispara `endGame()` y se muestra el overlay de **Game Over**.

---

## Tecnologías

- **HTML5** — marcado y dos elementos `<canvas>` (tablero y vista previa).
- **CSS3** — _flexbox_, variables de color, `backdrop-filter` y `box-shadow`.
- **JavaScript (ES6+) vanilla** — `const`/`let`, _arrow functions_, _spread operator_, `Array.from`, _template literals_…
- **Canvas 2D API** — para todo el renderizado del juego.
- **`requestAnimationFrame`** — para el bucle de juego sincronizado con el navegador.

**Sin dependencias.** No hay `package.json`, ni bundler, ni transpilador.

---

## Estructura del proyecto

```
03-tetris/
├── index.html      # Estructura del DOM y canvas
├── style.css       # Estilos del juego (dark theme)
├── highScores.js   # Tabla de récords local (localStorage)
├── skins.js        # Skins visuales (colores, fondo y dibujo de bloques)
├── game.js         # Toda la lógica del Tetris
├── pauseMenu.js    # Menú de pausa: botones, nivel inicial y bloqueo de teclas
└── README.md
```

---

## Personalización

Algunos parámetros fáciles de tunear en `game.js`:

| Constante      | Significado                              | Por defecto           |
| -------------- | ---------------------------------------- | --------------------- |
| `COLS`         | Columnas del tablero                     | `10`                  |
| `ROWS`         | Filas del tablero                        | `20`                  |
| `BLOCK`        | Tamaño en píxeles de cada celda          | `30`                  |
| `COLORS`       | Paleta de colores por tipo de pieza      | 7 colores             |
| `LINE_SCORES`  | Puntos por 1, 2, 3 o 4 líneas eliminadas | `[0,100,300,500,800]` |
| `dropInterval` | Velocidad inicial de caída en ms         | `1000`                |

Para crear una skin nueva, añade una entrada a `SKINS` en `skins.js` con `{ name, colors, boardBackground, gridColor, drawBlock(context, x, y, color, size) }`. `colors` debe conservar los mismos índices que `COLORS` (piezas especiales, comodín y basura incluidos); `boardBackground` y `gridColor` en `null` usan los del tema claro/oscuro.

> Si cambias `COLS`, `ROWS` o `BLOCK`, recuerda ajustar también `width` y `height` del `<canvas id="board">` en `index.html` para que coincida (`COLS × BLOCK` × `ROWS × BLOCK`).

---

## Licencia

Proyecto de uso libre con fines educativos y de práctica.
