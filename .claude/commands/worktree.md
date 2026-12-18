---
description: Crea un git worktree en .trees/[nombre] y ejecuta ahí las instrucciones recibidas
argument-hint: <instrucciones a ejecutar en el worktree>
---

Debes crear un git worktree aislado y ejecutar en él el siguiente requerimiento.

Requerimiento: $ARGUMENTS

## Pasos

1. **Determina el nombre** del worktree a partir del requerimiento: kebab-case, en minúsculas, corto y descriptivo (máximo 4 palabras), sin tildes ni caracteres especiales. Ejemplo: "agregar sistema de power-ups" → `power-ups`.
2. **Verifica** que `.trees/[nombre]` no exista. Si existe, agrega un sufijo numérico (`-2`, `-3`) o pregunta al usuario si prefiere reutilizarlo.
3. **Crea el worktree** desde la raíz del repositorio:
   ```
   git worktree add .trees/[nombre]
   ```
   Esto crea también una rama nueva con el nombre `[nombre]`. Si esa rama ya existe, usa `git worktree add .trees/[nombre] [nombre]` solo si el usuario lo confirma.
4. **Ejecuta el requerimiento dentro del worktree**: todos los comandos, lecturas y ediciones deben hacerse sobre la ruta `.trees/[nombre]/...`, nunca sobre el directorio principal. Para comandos de shell usa el directorio de trabajo `.trees/[nombre]`.
5. **Commits** (si el requerimiento implica commitear): formato gitmoji + tipo + título corto, siguiendo git flow, y hazlos dentro del worktree.
6. **No elimines** el worktree al terminar. Al final informa: nombre del worktree, ruta, rama creada y resumen de lo hecho.

## Reglas

- Si `$ARGUMENTS` está vacío, pregunta al usuario qué quiere ejecutar en el worktree antes de crearlo.
- No modifiques archivos del directorio principal mientras trabajas en el worktree.
- Usa nombres descriptivos y completos, sin abreviaturas.
