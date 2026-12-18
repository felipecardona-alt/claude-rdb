# Ladrillazo

Juego de ladrillos original hecho con HTML5 Canvas y JavaScript vanilla, sin dependencias. Destruye todo el muro con la bola sin dejarla caer. Hay 5 niveles y empiezas con 3 vidas.

## Cómo jugar

- Los ladrillos de color se destruyen de un golpe y suman 50, 40, 30, 20 o 10 puntos según la fila.
- Los ladrillos grises resisten dos golpes y suman 60 puntos.
- Si la bola cae, pierdes una vida. Si pierdes todas, termina la partida.
- Al destruir todos los ladrillos de un nivel pasas al siguiente y ganas 1 vida, hasta un máximo de 4. El puntaje y las vidas se conservan.
- Si completas el nivel 5, ganas.
- El récord se guarda en tu navegador (`localStorage`).

## Niveles y dificultad

La dificultad sube con el nivel: la bola se mueve más rápido y el muro cambia de forma. Los ladrillos grises aparecen en posiciones al azar en cada partida.

| Nivel | Forma | Ladrillos | Grises | Velocidad de la bola |
|-------|-------|-----------|--------|----------------------|
| 1 | Muro | 48 | 0 | 320 px/s |
| 2 | Pirámide | 42 | 4 | 355 px/s |
| 3 | Diamante | 60 | 9 | 390 px/s |
| 4 | Corazón | 74 | 15 | 425 px/s |
| 5 | Anillos | 64 | 16 | 460 px/s |

Las formas están en `src/systems/levelDefinitions.js`.

## Controles

| Acción | Control |
|--------|---------|
| Mover la pala | Mouse, flechas izquierda/derecha o A/D |
| Lanzar la bola, empezar, pasar de nivel o reiniciar | Espacio o clic izquierdo |
| Pausar y reanudar | `P` o `Esc` |

La pala sigue al último dispositivo que uses, mouse o teclado.

Solo se puede pausar mientras la bola está sobre la pala o en juego. El juego también se pausa solo al cambiar de pestaña o ventana, y se reanuda únicamente con `P` o `Esc` (el clic y Espacio no reanudan).

## Cómo ejecutar

Abre `index.html` en el navegador, o sírvelo con:

```
npx serve .
```

## Estructura

```
arkanoid/
├── index.html
├── style.css
├── CLAUDE.md
├── README.md
├── assets/
│   ├── spritesheet-breakout.png
│   ├── spritesheet.js
│   └── sounds/
└── src/
    ├── main.js
    ├── game.js
    ├── entities/
    │   ├── paddle.js
    │   ├── ball.js
    │   ├── brick.js
    │   └── explosion.js
    ├── systems/
    │   ├── inputController.js
    │   ├── collisionDetector.js
    │   ├── levelDefinitions.js
    │   ├── levelLayout.js
    │   ├── levelDifficulty.js
    │   ├── soundPlayer.js
    │   ├── highScoreStorage.js
    │   └── explosionFrameBuilder.js
    └── ui/
        ├── hud.js
        └── screenRenderer.js
```

## Créditos

Spritesheet: Petraheim.
