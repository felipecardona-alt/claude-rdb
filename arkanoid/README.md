# Ladrillazo

Juego de ladrillos original hecho con HTML5 Canvas y JavaScript vanilla, sin dependencias. Destruye todo el muro con la bola sin dejarla caer. Tienes 3 vidas.

## Cómo jugar

- Los ladrillos de color se destruyen de un golpe y suman 50, 40, 30, 20 o 10 puntos según la fila.
- Los ladrillos grises resisten dos golpes y suman 60 puntos.
- Si la bola cae, pierdes una vida. Con la tercera, termina la partida.
- Si destruyes todos los ladrillos, ganas.
- El récord se guarda en tu navegador (`localStorage`).

## Controles

| Acción | Control |
|--------|---------|
| Mover la pala | Mouse, flechas izquierda/derecha o A/D |
| Lanzar la bola, empezar o reiniciar | Espacio o clic izquierdo |

La pala sigue al último dispositivo que uses, mouse o teclado.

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
    │   ├── levelLayout.js
    │   ├── soundPlayer.js
    │   ├── highScoreStorage.js
    │   └── explosionFrameBuilder.js
    └── ui/
        ├── hud.js
        └── screenRenderer.js
```

## Créditos

Spritesheet: Petraheim.
