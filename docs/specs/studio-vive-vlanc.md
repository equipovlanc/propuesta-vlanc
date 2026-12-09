# Especificación: Studio VIVE VLANC con vista previa en tiempo real

- **Fecha y commit de inicio:** 2026-12-09 · web `3ba560c` · Studio `bb988b0`.
- **Aprobado por Jose:** «el pincho y edito no es necesario, con tener los cambios en la ventana en tiempo real es
  suficiente. si no hay peligro vamos con una propuesta pero si funciona una funcionan todas.. solo hay un esquema
  por tanto son todas iguales practicamente» (2026-12-09).
- **Problema:** el Studio es una lista larguísima de bloques y, para ver cómo queda un cambio, hay que publicar y
  recargar la web.
- **Apetito:** una sesión. Si no sale, se para y se vuelve a dar forma.

## Solución

1. **Dos espacios de trabajo en el mismo Studio** (propuestasvlanc.sanity.studio), con el mismo proyecto y los mismos
   datos:
   - **Clásico** (`/clasico`): exactamente el de hoy.
   - **VIVE VLANC** (`/vive`): con la marca (logo y colores de la web), con una pestaña por diapositiva en el orden
     de la web y con la herramienta **Presentation**: el formulario a un lado y la propuesta real al otro, que se
     actualiza mientras se escribe, antes de publicar.
2. **Web:** se añade el modo en vivo con `@sanity/react-loader`, que solo se activa dentro del Studio (iframe de
   Presentation). Fuera, la web pide los datos como ahora.
3. **Esquema:** el mismo `proposal.schema.ts`. Las pestañas se le añaden por encima solo en el espacio VIVE VLANC
   (`vive/pestanas.ts` del Studio), sin cambiar nombres de campos: no hay migración y el esquema sigue idéntico en los
   dos repos.

## Límites y lo que queda fuera

- Sin «pincho y edito» (Jose: no es necesario). Así no se meten caracteres invisibles en los textos, y las medidas
  que hace la web para encajarlos no se tocan.
- Que al tocar un campo la vista salte a esa diapositiva: fuera, por ahora.

## Riesgos

- Con varios espacios de trabajo, Sanity exige una dirección para cada uno: el Clásico pasa de `/` a `/clasico`. La
  raíz sigue llevando al Studio.
- Actualizar `@sanity/client` de la web (6 → 8, lo exige el loader). Se prueba con `npm run build` y con varias
  propuestas antes de publicar.

## Terminado cuando

- [ ] `python scripts/comprobar.py` en verde en los dos repos y la CI en verde.
- [ ] En local: el espacio VIVE VLANC abre una propuesta en Presentation y un cambio sin publicar se ve en la vista
      previa en menos de 2 segundos.
- [ ] La web publicada se ve igual que antes (misma propuesta, mismos datos) fuera del Studio.
- [ ] El espacio Clásico conserva todas las funciones de hoy.
- [ ] Jose lo ha probado y dado por bueno.
