# Pausa activa

Mod para Claude Code. Cada 45 minutos (o los que elijas) aparece encima del cuadro donde escribes un recordatorio para ponerte de pie, saltar, mover el cuerpo, ejercitar un músculo, relajar los ojos y tomar agua. El botón **Listo ✓** lo cierra.

## Instalación

En la terminal, dentro de una sesión de Claude Code:

```
/plugin install pausa-activa --marketplace infantoken/pausa-activa
```

Responde `y` para añadir el marketplace y luego elige el alcance (Enter para el de usuario, que lo deja activo en todas tus sesiones).

Desde una consola (fuera de Claude Code):

```
claude plugin install pausa-activa --marketplace infantoken/pausa-activa
```

En la app de escritorio, donde `/plugin` no funciona: haz clic en **+** junto a la caja donde escribes, entra en **Plugins**, elige **Add marketplace** con `infantoken/pausa-activa` y luego **Add plugin**.

## Comando /pausa

- `/pausa`: dice cada cuántos minutos aparece.
- `/pausa 50`: cambia el intervalo a 50 minutos (de 1 a 600). Se guarda para las próximas sesiones.
- `/pausa off`: lo apaga.
- `/pausa on`: lo vuelve a encender cada 45 minutos.

## Cómo saber que cargó

Escribe `/pausa`: debe responder cada cuántos minutos aparece el recordatorio.

## Probarlo desde una copia local

```
claude --plugin-dir "<ruta a esta carpeta>"
```
