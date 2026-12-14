# Cambios

Qué se cambió, cuándo, y qué hubo que hacer en el Studio. Lo más reciente arriba.

Cada entrada indica si requirió acción manual de Jose:
**[esquema]** copiar `proposal.schema.ts` + `npm run deploy` ·
**[migración]** ejecutar una migración · **[web]** solo push, Vercel despliega solo.

---

## 2026-12-14 · La Vista, en otra ventana para una segunda pantalla
**[web]** · **[Studio desplegado]** · Studio: `019f9a5` (subido y publicado) · Decisión: [D13](docs/DECISIONES.md#d13) · Spec: [vista-ligada](docs/specs/vista-ligada.md) (ventana aparte)

Jose preguntó si podía tener el visor en una pantalla y todo lo demás en la otra. Arriba de la Vista hay ahora un
botón **«Abrir en otra ventana»**: la misma web, en una ventana del navegador que se arrastra a la otra pantalla.

- La ventana recibe lo que se escribe (aún sin guardar) y va ligada al formulario en los dos sentidos, igual que la
  columna. Mientras está fuera, la columna dice «La vista está en otra ventana» y se puede cerrar con la ✕.
- Al abrir otra propuesta con la ventana abierta, la ventana pasa a esa y no se abre la columna.
- «Traerla aquí» (en la columna, abriendo la pestaña Vista del panel) o cerrar la ventana la devuelve a la columna.
- Si el navegador bloquea la ventana emergente, la Vista lo dice.
- Si el Studio se recarga con la ventana abierta, la ventana se vuelve a conectar sola en unos segundos (la web de la
  ventana avisa cada 3 s con `vlanc:sigo`).
- Studio: los datos para la web los prepara ahora el formulario (`vive/datos.ts`), que está siempre abierto; la
  conexión con una web, la de la columna o la de la ventana, está en `vive/conexion.ts`, y la ventana en
  `vive/ventana.ts`. Nueva dependencia directa: `@sanity/icons` (ya venía con Sanity).
- Web: `sanity/live.tsx` habla con `window.opener` si no está en un iframe, y `App.tsx` cuenta como Studio la
  ventana abierta por él con `?vista=studio`. Para cualquier visitante, nada cambia.
- Probado en local con un navegador automático: abrir, saltos en los dos sentidos, texto en vivo (< 1 s), columna
  cerrada, cambio de propuesta, Studio recargado y «Traerla aquí»; y lo mismo en producción. Revisado por el revisor: solo acepta mensajes
  del origen de la web.
- De paso: `CLAUDE.md` vuelve a 100 líneas (la CI estaba en rojo desde el 2026-12-10 por pasarse dos).
- **Jose, en el Studio:** nada. Recargar. La primera vez, si el navegador avisa de una ventana emergente bloqueada,
  permitirla para `propuestasvlanc.sanity.studio`.

---

## 2026-12-10 · Testimonios, Garantías e Índice bien en ventanas estrechas (y en la Vista del Studio)
**[web]**

Jose vio que en la Vista «Qué dicen de nosotros» y «Nuestras garantías» no salían bien hasta agrandar el panel.
Causa: algunas clases de Tailwind con prefijo de tamaño (`md:grid-cols-3`, `md:block`, `sm:grid-cols-2`…) miran el
ancho real de la ventana, y `index.html` solo forzaba el diseño de escritorio para las `lg:`. En ventanas de menos de
768 px, Testimonios y Garantías caían a una columna y el Índice perdía su imagen. Le pasaba también a cualquier
visitante con una ventana estrecha.

- `index.html`: se fuerzan dentro de `#app-container` todas las clases `sm:`, `md:` y `xl:` que se usan; `sm:` va
  antes que `lg:` para que, si un elemento lleva las dos, gane `lg:`. Al usar una clase nueva con prefijo de tamaño
  en una diapositiva, hay que añadirla ahí.
- El cursor propio, fuera del lienzo, sigue escondiéndose en pantallas pequeñas.
- **Jose, en el Studio:** nada. Recargar.

---

## 2026-12-09 · Vista: el formulario la mueve al desplazarse y las diapositivas salen en su estado final
**[web]** · **[Studio desplegado]** · Studio: `5044afc` (subido y publicado) · Decisión: [D13](docs/DECISIONES.md#d13) · Spec: [vista-ligada](docs/specs/vista-ligada.md) (ajustes)

Ajustes que pidió Jose tras probar la Vista ligada:
- **Desplazar el formulario mueve la web**, también en «All fields»: va a la diapositiva de la parte que se está
  leyendo, contando también las filas de las fases, fases de inversión y servicios premium, y la letra pequeña.
- **La web baja el formulario hasta su parte:** al pasar de la fase 2 a la 3 en la Vista, el formulario baja a la
  fila de la fase 3. En «All fields» no cambia de pestaña: solo baja.
- **En la Vista, cada diapositiva sale en su estado final**, como al imprimir: sin animaciones de entrada ni pasos
  internos. La rueda en la Vista pasa de diapositiva en diapositiva. Lo activa `?vista=studio`, que el Studio pone en
  la dirección de la Vista; fuera de ella la web se ve exactamente igual que antes.
- **Studio:** `vive/ligado.tsx` (desplazamiento y bajada hasta la parte); la tabla de pestañas pasa de
  `vive/pestanas.ts` a `vive/secciones.ts`; `vive/vista.tsx` añade `?vista=studio`.
- **Web** (`App.tsx`): modo de estado final solo con `?vista=studio` dentro de un iframe.
- **Jose, en el Studio:** nada. Recargar la página del Studio.

---

## 2026-12-09 · Vista propia a la derecha del formulario, ligada diapositiva a diapositiva
**[web]** · **[Studio desplegado]** · Web: `ebff31b` · Studio: `b4c1d21` (subido y publicado) · Decisión: [D13](docs/DECISIONES.md#d13) · Spec: [vista-ligada](docs/specs/vista-ligada.md)

- **Studio, espacio VIVE VLANC:** Propuestas → elegir una → formulario en medio y **Vista** a la derecha, que se abre
  sola. Sustituye a la «Vista en vivo» (Presentation), que desaparece; el Clásico no cambia.
  - La Vista se actualiza mientras se escribe, con lo que aún no se ha guardado: tecleo visto en 0,5–0,8 s.
  - **Ligadas en los dos sentidos:** pasar de diapositiva en la Vista pone el formulario en la pestaña de esa sección;
    cambiar de pestaña lleva la web a la primera diapositiva de la sección; abrir una fase, una fase de inversión o un
    servicio premium lleva la web a esa diapositiva.
  - Ficheros nuevos en `vive/`: `vista.tsx`, `ligado.tsx`, `enlace.ts`, `secciones.ts` y `consulta.ts`. Se quitan
    `presentacion.ts` y `lista.tsx`. `groq-js` pasa a dependencia directa.
- **Web:** la consulta sale de `App.tsx` a `sanity/consulta.ts`, que se copia **idéntica** al Studio
  (`vive/consulta.ts`); la comprobación lo exige. `sanity/live.tsx` se reescribe con mensajes propios
  (`vlanc:*`) y sin las librerías de Sanity: el trozo que solo se descarga dentro del Studio pasa de 52 KB a 0,8 KB.
  Se quitan `@sanity/react-loader`, `@sanity/visual-editing` y `styled-components`. Fuera del Studio la web se ve igual.
- Probado en local y en el Studio publicado con `nombre-nombre` (borrador temporal, borrado al acabar).
- **Límites:** al pasar de diapositiva, el formulario va a la pestaña pero no abre la fase concreta. Si se cierra la
  Vista, no vuelve a abrirse hasta abrir otra propuesta.
- **Jose, en el Studio:** nada. Recargar la página del Studio y probarlo.

---

## 2026-12-09 · Vista en vivo: ya no sale «Unable to connect» al abrirla directamente
**[web]** · **[Studio desplegado]** · Studio: `5d3b755` (subido y publicado)

Al abrir la pestaña «Vista en vivo» sin haber entrado antes en una propuesta, la vista previa cargaba la portada de
la web, que no se conectaba al Studio: se quedaba en «Loading.» y acababa en «Unable to connect».

- **Web** (`sanity/live.tsx`): dentro del Studio, también la portada se conecta. Cuando el Studio pide otra
  propuesta, la web carga su dirección.
- **Studio** (`vive/lista.tsx`): lista de propuestas a la izquierda de la Vista en vivo. Al pulsar una, se abre en
  el centro y su formulario a la derecha. `@sanity/ui` pasa a dependencia directa (la misma versión que ya usaba
  Sanity).
- **Jose, en el Studio:** nada. Recargar la página del Studio.

---

## 2026-12-09 · Studio con dos espacios: Clásico y VIVE VLANC con vista en vivo
**[web]** · **[Studio desplegado]** · Studio: `153e688`, `5d17417` (subidos y publicados) · Decisión: [D12](docs/DECISIONES.md#d12)

- **Studio** (publicado en propuestasvlanc.sanity.studio): dos espacios con el mismo proyecto y los mismos datos,
  y un selector arriba a la izquierda para pasar de uno a otro.
  - **Clásico** (`/clasico`): el de siempre, sin cambios. La raíz lleva aquí.
  - **VIVE VLANC** (`/vive`): colores y logo de VLANC, una pestaña por diapositiva en el orden de la web
    (`vive/pestanas.ts`, por encima del esquema; no cambia ni hay migración) y la herramienta **Vista en vivo**
    (Presentation). La vista en vivo pone la propuesta real al lado del formulario y la actualiza con el borrador
    mientras se escribe, antes de publicar. Comprobado en producción con `nombre-nombre`: el cambio se ve en 1,5 s.
  - Los enlaces antiguos sin `/clasico` muestran «Workspace not found», con un botón que lleva al Clásico.
  - `sanity.cli.ts` guarda ya el `appId` del Studio publicado.
- **Web:** `sanity/live.tsx` recibe los borradores desde el Studio, sin «pincho y edito» (stega). Solo se carga dentro
  del iframe del Studio y va en un trozo aparte: fuera del Studio la web se ve igual que antes. `@sanity/client` pasa
  de 6 a 8. El paquete principal crece unos 14 KB comprimidos.
- **Jose, en el Studio:** nada que copiar ni migrar. Solo probarlo: selector → VIVE VLANC → una propuesta →
  pestaña «Vista en vivo». El interruptor «Edit» de esa vista no hace nada (es el «pincho y edito», que no se
  activa).

---

## 2026-12-04 · Método común en los dos repos: comprobación con el esquema idéntico y CI
**[web]** · Studio: `bb988b0` (ya subido; no hay que publicarlo, el esquema no cambia)

El proyecto sigue ahora la plantilla común ([D11](docs/DECISIONES.md#d11)), sin pisar
lo que había:

- **`python scripts/comprobar.py`**, en los dos repos: `npm run lint`, `npm run build`
  (en el Studio, además, `eslint` y `tsc`), secretos con gitleaks y
  `scripts/esquema_igual.py`, que deja en rojo si el esquema difiere entre la web y el
  Studio y avisa de migraciones sin copiar. Sustituye al `diff` manual.
- **CI en los dos repos** (comprobar y secretos). La de la web baja el Studio con una
  clave de despliegue de solo lectura (secreto `STUDIO_DEPLOY_KEY`) y compara el esquema
  con su `main`. **Nuevo orden al cambiar el esquema: primero se sube el Studio y después
  la web.**
- Web: `docs/ROADMAP.md`, `docs/BITACORA.md` y `docs/specs/_plantilla.md` nuevos; README
  real en lugar del de AI Studio; CLAUDE.md recortado a 99 líneas (las explicaciones de
  `--url` y `-y` pasan a `docs/SANITY.md`); `/arranque` y `/cierre` adaptados.
- Studio: repo satélite, con README, CLAUDE.md corto y `docs/` que remiten aquí.

---

## 2026-11-02 · La diapositiva divisoria sin vídeo ya no sale en blanco
**[web]**

Si la sección no tiene vídeo cargado en Sanity, la imagen y su texto aparecen al
llegar, encadenados igual que al volver a la página: primero la imagen y medio
segundo después el texto.

Antes la imagen sólo se mostraba una vez la sección quedaba marcada como vista, y
el texto esperaba a que terminase un vídeo que no existía. Resultado: la
diapositiva se veía en blanco, se consumía su paso interno y se pasaba a Garantías
sin haber enseñado nada. Afectaba a la propuesta `alicia-rosa`, la única sin vídeo.

Además, sin vídeo la sección ya no consume paso interno: no hay nada que revelar,
así que ese scroll era tiempo muerto.

---

## 2026-10-06 · Trabajos Contemplados se reparte en varias páginas si no cabe
**[web]**

Si una fase no cabe, primero se encoge el texto hasta 2px. Si aun así no entra, se
vuelve al tamaño original y la fase se reparte en varias diapositivas idénticas.

- La unidad que se mueve es el apartado completo: número, título y cuerpo viajan
  juntos, nunca se corta un texto por la mitad.
- El título de la fase se repite en cada página; los botones van sólo en la última.
- Ids `phase-N`, `phase-N-2`…, así que los enlaces del índice no se mueven.

El reparto lo calcula `utils/scopePhasesSplitter.ts` midiendo el contenido real en
un contenedor oculto, esperando a que carguen las tipografías. Al decidirse antes de
construir las diapositivas, el componente ya no mide nada en vivo y deja de depender
de las animaciones de entrada.

Verificado con un DOM simulado sobre diez repartos: no se pierden ni se repiten
apartados, no hay páginas vacías ni a medio llenar, nunca encoge más de lo
necesario y al partir siempre vuelve al tamaño original.


---

## 2026-10-06 · Corrige el ajuste automático, que encogía siempre al máximo
**[web]**

La medición comparaba coordenadas de pantalla entre el logo y el contenido de la
diapositiva, y se dispara al montar, justo cuando la diapositiva está entrando
con una animación de escala de 3x. El hueco salía muy negativo y el texto se
reducía hasta el tope en todas las fases, hubiera desbordamiento o no.

Ahora todo se mide como desplazamiento dentro del lienzo de 1920px, así que la
escala se cancela y la medida es correcta en cualquier instante de la animación.
Afecta también a Servicios Premium, que tenía el mismo defecto.


---

## 2026-10-06 · Trabajos Contemplados encoge el texto si invade el logo
**[web]**

Cuando el contenido de una fase crece hasta acercarse al borde inferior del logo,
el texto de esa columna se reduce de 1 en 1 px hasta dejar el hueco libre, con un
tope de 4px. Mismo patrón que ya usaba Servicios Premium.

El cálculo del borde del logo se extrae a `utils/logoBottom.ts` y ahora sube por
los ancestros para quedarse con el logo de su página. Esto corrige de paso que, al
imprimir, Servicios Premium medía siempre contra el logo de la primera página y por
eso nunca aplicaba la reducción en el PDF.


---

## 2026-10-06 · Mismo revelado por pasos en todas las fases de inversión
**[web]**

Se retira la excepción que mostraba entero el texto de la columna izquierda a
partir de la segunda fase. Ahora todas las fases revelan ese texto paso a paso,
junto con las columnas de la tabla, igual que la primera.


---

## 2026-10-06 · Centrado del nombre de fase en la tabla de inversión
**[web]**

La celda izquierda de la fila de precios llevaba 16px de padding vertical, así que
al meter dentro el nombre de la fase la fila crecía por debajo de su fondo marrón y
arrastraba los precios hacia abajo. Sin padding vertical y con `h-full`, la fila
vuelve a medir sus 35px y todo queda centrado. Mismo arreglo en la fila de planes,
donde el contenido sí cabía pero el centrado salía por casualidad.


---

## 2026-10-06 · Varios precios por servicio premium
**[esquema]** **[web]** **[migración recomendada]**

`premiumServices.services[].prices` es ahora un array: un botón de precio por
entrada, en fila. Aplica tanto a la página del servicio como al popup de la oferta
de lanzamiento.

El campo `price` antiguo se conserva de reserva y se oculta en el Studio en cuanto
hay precios en el array, siguiendo [D8](docs/DECISIONES.md#d8).

Migración `precios-premium-a-lista.ts`: aditiva e idempotente. **Ejecutada**
contra `production`: 86 parches (67 servicios publicados más los de borradores).
Comprobado después: 67 servicios con array `prices`, ninguno sin él, y ningún
valor distinto del `price` original, que se conserva.


---

## 2026-10-06 · La inversión admite varias fases
**[esquema]** **[web]** **[migración necesaria]**

La sección de inversión pasa a ser un array de fases: cada una es una página
completa con su texto y su tabla, y se añade duplicando una existente desde el
Studio. Decisión [D7](docs/DECISIONES.md#d7).

- `phaseLabel` por fase, visible sin pasos en la celda izquierda de la fila de
  planes y de la fila de precios.
- Cada página lleva su propio `maxSteps`, porque las fases pueden tener distinto
  número de planes.
- Los campos antiguos se conservan como fase 1 de reserva y se ocultan en el Studio
  en cuanto hay fases.

Migración `inversion-a-fases.ts`: aditiva e idempotente. **Ejecutada** contra
`production`: 23 documentos (18 propuestas publicadas y 5 borradores). Comprobado
después: las 18 tienen su FASE 1 con sus planes y precios.

Antes de todo esto se guardó el primer commit real del Studio
(`7ac20c1` en `propuestasvlanc(SANITYSTUDIO)`), que hasta ahora tenía el esquema y
las migraciones sin versionar.


---

## 2026-10-06 · Despliegue y migraciones del Studio sin preguntas

Queda anotado que el Studio publicado es **propuestasvlanc.sanity.studio** y que
Claude puede desplegarlo y migrar por su cuenta con `npx sanity deploy --url
propuestasvlanc -y` y `--no-confirm`. Sin esas banderas el CLI espera una respuesta
por teclado y el comando se queda colgado.

Sin efecto sobre la web ni sobre Sanity.


---

## 2026-10-06 · Comandos de arranque y cierre de sesión

Añadidos dos comandos de proyecto en `.claude/skills/`:

- **`/arranque`**: comprobaciones de solo lectura antes de empezar (decisiones
  cerradas, estado del repo, divergencia del esquema frente al Studio, migraciones
  sin copiar).
- **`/cierre`**: verificación del build, registro en `CHANGELOG.md` y
  `docs/DECISIONES.md`, commit, push y lista de pasos manuales para el Studio.
  Pensado también para usarlo a mitad de sesión, porque lo escrito en disco
  sobrevive a la compactación del contexto.

Sin efecto sobre la web ni sobre Sanity.


---

## 2026-10-06 · Documentación del proyecto

Añadidos [CLAUDE.md](CLAUDE.md), [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md),
[docs/SANITY.md](docs/SANITY.md), [docs/DECISIONES.md](docs/DECISIONES.md) y este
registro, para que cada sesión arranque con el contexto puesto y las decisiones
queden escritas.

Sin efecto sobre la web ni sobre Sanity.

---

## 2026-09-15 · Interruptores para los botones · `74e21c1`
**[esquema]** **[web]** **[migración opcional]**

Interruptor propio para cada botón de contenido: vídeo y garantías de cada fase
(principal y adicionales), garantía del paso 3 del proceso, botón del servicio
premium, enlace web, iconos de redes y botón de imprimir. Decisión [D6](docs/DECISIONES.md#d6).

Corregido un fallo anterior: el contador de pasos de Ofertas Especiales ignoraba los
interruptores de las ofertas, así que al desactivar una quedaba un paso fantasma en
la navegación. Las dos copias de esa condición se verificaron idénticas.

Migración opcional `activar-botones.ts` (322 valores sobre 17 propuestas), solo para
que los interruptores se vean encendidos en el Studio. **Descartada**: no se va a
ejecutar, ver [D9](docs/DECISIONES.md#d9).

---

## 2026-09-10 · Ajustes de maquetación de Servicios Premium
**[web]**

Serie de retoques en el bloque de servicios premium: separación mínima bajo la barra,
título a dos líneas solo si hay sitio, y el hueco del logo protegido.

---

## 2026-08-28 · Activar y desactivar servicios premium · `f149460`
**[esquema]** **[web]** **[migración]**

Interruptor `isActive` por servicio premium. Al desactivar uno desaparece su
diapositiva, y la numeración, la navegación y el PDF se ajustan solos. Los
identificadores de diapositiva se anclaron a la posición original para no desviar
los enlaces del índice: decisión [D3](docs/DECISIONES.md#d3).

Migración `activar-servicios-premium.ts` **ejecutada**: 63 servicios de 17 propuestas
marcados explícitamente como activos. Comprobado después: 0 sin valor.

También en esta fecha se decidió ejecutar las migraciones con el CLI sin tokens:
decisión [D4](docs/DECISIONES.md#d4).

---

## 2026-06-10 y anteriores · Activar y desactivar secciones
**[esquema]** **[web]**

Serie de cambios que introdujo el interruptor de sección (`situation`, `mission`,
`process`, `team`, `testimonials`, `scopeIntro`, `scopePhases`, `investment`,
`specialOffers`, `payment`, letra pequeña, separadora, `guarantees`,
`premiumServices`) y el convenio de lectura `isActive !== false`:
decisión [D1](docs/DECISIONES.md#d1).
