# Especificación: vista propia al lado del formulario, ligada diapositiva a diapositiva

Se escribe antes de programar y Jose la aprueba (su frase va a `docs/DECISIONES.md`, D13).

- **Fecha y commit de inicio:** 2026-12-09 · web `0b9902e` · Studio `5d3b755`.

## Problema

La «Vista en vivo» actual (herramienta Presentation de Sanity) tiene dos defectos para Jose:
- **El formulario no sigue a la vista, ni la vista al formulario.** Si pasas a la diapositiva de Inversión, el
  formulario se queda en la pestaña donde estuviera.
- **El orden de las columnas es fijo:** lista | web | formulario. Jose quiere el formulario en medio y la web a la
  derecha del todo.

Sus palabras: «si cambio de diapositiva en la ventana de vista en la de formularios voy al primer punto de esta y
viceversa, conforme voy avanzando en el formulario va cambiando y bajando la web» y «puede estar lo que es la
visualizacion de la web a la derecha del todo y el formulario en medio».

## Apetito

Una sesión de trabajo, pruebas incluidas. Si se pasa, se para y se vuelve a dar forma.

## Solución, a grandes rasgos

**Solo en el espacio VIVE VLANC.** El Clásico no se toca.

1. **Columnas: lista | formulario | web.** Se hace dentro de la herramienta «Propuestas» (Structure):
   - A la izquierda, la lista de propuestas de siempre.
   - En medio, el formulario con sus pestañas.
   - A la derecha, una vista nueva, «Vista», con la web de esa propuesta.
   - La vista se abre sola al abrir una propuesta, usando la división de panel de Sanity (la que ya hay a mano con
     el botón «dividir»).
2. **Datos en tiempo real, con los borradores.**
   - La «Vista» hace en el Studio la misma consulta que la web, con los borradores, cada vez que cambia el documento
     (tarda lo mismo que ahora, 1–2 s).
   - Le pasa el resultado a la web por `postMessage`. La web no lleva token ni ve nada que no le mande el Studio.
   - La consulta deja de vivir dentro de `App.tsx` y pasa al buzón, `sanity/consulta.ts`, que se copia al Studio
     como el esquema. `scripts/esquema_igual.py` comprueba que las dos copias son idénticas.
3. **La web y el formulario se siguen, en los dos sentidos.**
   - **Vista → formulario:** al cambiar de diapositiva, la web dice cuál es (`phase-3`, `investment-2`, …) y el
     formulario salta a su pestaña y sube arriba.
   - **Formulario → vista:** al cambiar de pestaña, la web va a la primera diapositiva de esa sección. Al pinchar
     dentro de un elemento de una lista, la web va a la diapositiva de ese elemento. Los elementos que se ligan
     así son una fase de Trabajos Contemplados, una fase de Inversión y un servicio premium.
   - **Sin bucles:** ninguno de los dos lados se mueve si ya está en esa sección.
   - Tabla de correspondencias, un solo sitio en el Studio: `hero` → 01 Portada, `index` → 02 Índice…
     `phase-N` → 09, `investment-N` → 10, `payment` y `fine-print*` → 12, `premium-N` → 15, `contact` → 16.
     Los ids de diapositiva usan la posición original del array (regla de oro 2), así que `phase-3` es siempre
     `scopePhases.phases[2]`.
4. **Se quita la «Vista en vivo» de Presentation**, y con ella la lista de la izquierda (`vive/lista.tsx`), en
   cuanto la nueva esté probada. En la web, `sanity/live.tsx` pasa a escuchar `postMessage` y se van
   `@sanity/react-loader`, `@sanity/visual-editing` y `styled-components`: el trozo que solo se carga en el Studio
   se queda en mucho menos.

## Límites y lo que queda fuera

- La web pública no cambia: todo esto solo se carga dentro de un iframe, como ahora. Solo acepta mensajes de
  `propuestasvlanc.sanity.studio`, del panel de sanity.io y de `localhost:3333`.
- **Al pasar de diapositiva no se abre ningún elemento del formulario.** Abrir una fase abre un diálogo, y eso
  estorba mientras se recorre la propuesta. Solo cambia la pestaña.
- Dentro de una sección de varias páginas, la vista no sigue campo a campo (por ejemplo, a qué página de la letra
  pequeña cae un punto). Va al elemento, no al párrafo.
- Sin «pincho y edito» (D12), sin cambios de esquema y sin migración.

## Riesgos

- **Abrir la vista sola a la derecha** usa el enrutado de paneles de Sanity desde el formulario. Si no funciona
  bien, queda el botón «dividir» de Sanity, que es un clic. Se comprueba lo primero.
- **Bucles o saltos** entre la web y el formulario. Se comprueba con una prueba automática: 10 s quieto sin
  movimientos tras cada salto.
- **Animaciones de la web:** un salto a mitad de animación o con un popup abierto se ignora, como ahora. La web
  reintenta el último salto pedido cuando acaba la animación.
- **El panel de sanity.io** (el Studio dentro de un iframe): la vista queda un nivel más abajo y los mensajes van
  entre el Studio y su iframe, sin pasar por el panel. Hay que probarlo en producción.

## Terminado cuando

- [x] `python scripts/comprobar.py` en verde en los dos repos y la CI en verde.
- [x] Al abrir una propuesta en VIVE VLANC salen lista | formulario | vista, con la vista a la derecha.
- [x] Un cambio sin publicar se ve en la vista en 3 s como mucho (prueba con borrador temporal en `nombre-nombre`).
- [x] Al pasar de diapositiva en la vista, el formulario cambia a su pestaña. Al cambiar de pestaña o pinchar en la
      fase 2, la vista va a esa diapositiva. 10 s quieto después, sin saltos (prueba automática).
- [x] La web fuera del Studio se ve igual y no descarga nada nuevo. El Clásico, sin cambios.
- [x] Probado en producción, dentro del Studio publicado.
- [x] Revisión sin hallazgos de corrección abiertos.
- [x] Jose lo ha probado y dado por bueno (2026-12-14: «Sí, la doy por buena»).

## Ajustes tras la primera prueba de Jose (2026-12-09)

Jose: «en el modo all fields las paginas no van cambiando al ir hacia abajo, y otra cosa las paginas en el visor han
de mostrarse en su estado final de aparicion, es decir ya en el ultimo punto antes de cambiar hacia la siguiente
diapositiva […] deberia ser algo parecido al estado final que se imprime».

- **Desplazar el formulario mueve la web**, también en «All fields»: va a la diapositiva de la parte que cruza una
  línea cerca de arriba del panel (campos de primer nivel, filas de fases, fases de inversión y servicios premium, y la letra
  pequeña). Solo cuenta el desplazamiento que hace la persona; los saltos del enlace se marcan para no rebotar,
  y mientras la persona desplaza el formulario, este no se mueve solo (revisión: dos hallazgos, arreglados).
- **La web mueve el formulario hasta la parte**, no solo a la pestaña; en «All fields» no cambia de pestaña.
- **Estado final en la Vista** (`?vista=studio`): como la impresión, sin animaciones ni pasos internos.
- [x] Probado en local: en «All fields», bajando con la rueda la web recorre portada → … → contacto; la web hacia
      atrás baja el formulario hasta Pago sin salir de «All fields»; en Trabajos, fase 1 → 2 baja a la fila de la
      fase 2; capturas de Misión, El Proceso, Inversión y Contacto completas.
- [x] Probado en producción (Studio publicado, `nombre-nombre`): las mismas pruebas, con la rueda de 100 px pasando
      por las fases 1, 3, 4 y 5 (las filas miden ~60 px: una muesca puede saltarse una).
- [x] Jose lo ha probado y dado por bueno (2026-12-14: «Sí, la doy por buena»).

## Ventana aparte para una segunda pantalla (2026-12-14)

Jose: «quiero saber si es posible abrir en dos pantallas, es decir el visor en una y todo lo demas en la otra»; a la
propuesta (botón «Abrir en otra ventana», unas dos horas), «adelante».

- En la columna Vista, un botón **«Abrir en otra ventana»**: abre la web (`?vista=studio`) en una ventana del
  navegador que se lleva a la otra pantalla. Mismos datos en vivo y mismo enlace en los dos sentidos que la columna.
- Con la ventana abierta, la columna dice «La vista está en otra ventana» (con «Traerla aquí») y se puede cerrar: el
  enlace no depende de ella. Los datos se preparan en el formulario, no en la columna.
- Al abrir otra propuesta con la ventana abierta, la ventana pasa a esa propuesta y no se abre la columna.
- Al cerrar la ventana, todo vuelve a ser como antes (la columna, si está abierta, vuelve a enseñar la web).
- Web: `sanity/live.tsx` habla con `window.opener` si no está en un iframe; `enStudio` cuenta también la ventana
  abierta por el Studio con `?vista=studio`.
- Si el Studio se recarga, la ventana se recupera sola: su web avisa cada 3 s (`vlanc:sigo`) y el Studio la vuelve a
  conectar con la propuesta abierta (lo pidió el revisor: si no, quedaba desconectada sin decirlo).
- [x] Probado en local (navegador automático).
- [x] Probado en el Studio publicado (2026-12-14, la misma pasada que en local, en verde).
- [x] Jose lo ha probado con dos pantallas (2026-12-14: «Sí, la doy por buena»).
