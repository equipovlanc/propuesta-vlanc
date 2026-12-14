# Bitácora de Propuestas VLANC

Una entrada por sesión, la más reciente arriba: commit de inicio, qué se hizo (en una línea, con su entrada del
`CHANGELOG.md`, que lleva el detalle) y qué sigue. Las de meses anteriores, a `docs/bitacora/AAAA-MM.md`.
Lo anterior al 2026-12-04 está solo en `CHANGELOG.md`.

## 2026-12-14 · La Vista en otra ventana

- **Inicio:** web `b39fbb4` · Studio `5044afc`.
- **Hecho:** Jose preguntó por tener el visor en una pantalla y el resto en otra; botón «Abrir en otra ventana» en
  la Vista, con datos en vivo y enlace en los dos sentidos, aunque se cierre la columna. Ver CHANGELOG. CI de la
  web otra vez en verde (CLAUDE.md pasaba de 100 líneas). Web `f4329b7`, Studio `019f9a5` (publicado); probado
  en local y en producción.
- **Incidencia:** una prueba automática entró por una dirección mal formada y creó un borrador vacío sin título
  (`drafts.proposal`, con «Z7» en la portada); borrado a los pocos minutos. No tocó ninguna propuesta real.
- **Jose:** probó la ventana en dos pantallas y dio por buena la vista ligada: «Sí, la doy por buena». ✅ en el
  ROADMAP y la spec cerrada.
- **Siguiente:** lo que Jose pida.

## 2026-12-10 · Vista: diapositivas que se descolocaban en paneles estrechos

- **Inicio:** web `13df842` · Studio `5044afc`.
- **Hecho:** Testimonios, Garantías e Índice se descolocaban con la ventana estrecha (clases `md:`/`sm:` sin forzar
  en `index.html`); arreglado para la Vista y para cualquier visitante. Ver CHANGELOG.
- **Siguiente:** que Jose dé por buena la vista ligada.

## 2026-12-09 · Studio VIVE VLANC con vista en vivo

- **Inicio:** web `3ba560c` · Studio `bb988b0`.
- **Hecho:** segundo espacio del Studio (VIVE VLANC: marca, pestañas por diapositiva y Vista en vivo); el Clásico
  pasa a `/clasico`. En la web, `sanity/live.tsx` (web `3a3849f`, Studio `153e688` y `5d17417`, publicado).
  Comprobado en local y en producción. Ver CHANGELOG y D12.
- **Corrección:** Jose vio «Unable to connect» al abrir la Vista en vivo directamente: la portada se conecta y hay
  lista de propuestas a la izquierda (Studio `5d3b755`).
- **Vista ligada (D13):** Jose pidió la vista a la derecha y ligada al formulario. Spec aprobada y construida: vista
  propia en lugar de Presentation, consulta compartida (web `ebff31b`, Studio `b4c1d21`, publicado). Probado en local
  y en producción. Ver CHANGELOG.
- **Ajustes tras la prueba de Jose:** el desplazamiento del formulario mueve la Vista (también en «All fields»), la
  web baja el formulario hasta su parte y la Vista enseña cada diapositiva en su estado final (Studio `5044afc`).
- **Siguiente:** que Jose lo pruebe y lo dé por bueno.

## 2026-12-04 · Método común en los dos repos

- **Inicio:** web `de9f284` · Studio `7ef4259`.
- **Hecho:** plantilla común aplicada sin pisar lo que había: ROADMAP, BITÁCORA, `scripts/comprobar.py` (lint,
  build, esquema idéntico y secretos) y CI en la web; el Studio, como repo satélite, con su comprobación y su CI
  (`bb988b0`). Clave de solo lectura para que la CI de la web lea el Studio. Ver CHANGELOG y D11.
- **Siguiente:** lo que pida Jose.
