# Sanity: contenido, esquema y migraciones

| | |
|---|---|
| Proyecto | `j14bbmni` |
| Dataset | `production` |
| Tipo de documento | `proposal` (uno por cliente, identificado por `slug`) |
| Studio | `C:\Users\jgont\VLANC\WEB\propuestasvlanc(SANITYSTUDIO)` — Sanity 5, CLI 6 |
| Studio publicado | **propuestasvlanc.sanity.studio** |
| Esquema en el Studio | `schemaTypes/proposal.schema.ts`, registrado en `schemaTypes/index.ts` |

## Los dos espacios de trabajo del Studio

Desde el 2026-12-09 el Studio tiene dos espacios sobre el mismo proyecto y dataset (los datos son los mismos):

| Espacio | Dirección | Qué es |
|---|---|---|
| **Clásico** | `/clasico` (la raíz lleva aquí) | El Studio de siempre, sin cambios. |
| **VIVE VLANC** | `/vive` | Marca de VLANC, una pestaña por diapositiva en el orden de la web y la **Vista** ligada a la derecha. |

- **Tres columnas** ([D13](DECISIONES.md#d13), spec [vista-ligada](specs/vista-ligada.md)): Propuestas → elegir
  una → su formulario en medio y la **Vista** (la web real de Vercel) a la derecha, que se abre sola. La Vista se
  actualiza mientras se escribe (en ~0,5 s), con lo que aún no se ha guardado, antes de publicar.
- **Ligadas en los dos sentidos:**
  - Pasar de diapositiva en la Vista pone el formulario en la pestaña de esa sección y lo baja hasta su parte (la
    fila de la fase, de la fase de inversión o del servicio premium). En «All fields» no cambia de pestaña: solo baja.
  - Cambiar de pestaña lleva la web a la primera diapositiva de la sección.
  - Desplazar el formulario (rueda, teclado, barra), también en «All fields», lleva la web a la diapositiva de lo que
    se está leyendo (la parte que cruza una línea cerca de arriba del panel). Los saltos del propio enlace no cuentan.
  - Abrir o pinchar dentro de una fase, una fase de inversión o un servicio premium lleva la web a esa diapositiva.
- **En la Vista, cada diapositiva sale en su estado final**, como al imprimir: sin animaciones de entrada ni pasos
  internos (Misión, El Proceso, Inversión, Ofertas, Pago, Divisoria y Contacto aparecen ya completas). La rueda en la
  Vista pasa de diapositiva en diapositiva. Lo activa `?vista=studio` en la dirección que abre la Vista; fuera de
  ella la web se ve como siempre.
- **«Abrir en otra ventana»** (botón arriba de la Vista, 2026-12-14): la misma Vista en una ventana del navegador, para
  llevarla a otra pantalla, con los mismos datos en vivo y el mismo enlace. Mientras está fuera, la columna dice «La
  vista está en otra ventana» y se puede cerrar con la ✕; al abrir otra propuesta, la ventana pasa a esa y no se abre
  la columna. «Traerla aquí» (o cerrar la ventana) la devuelve a la columna. Si el navegador bloquea la ventana, la
  Vista lo dice: hay que permitir las ventanas emergentes de `propuestasvlanc.sanity.studio`.
- Cómo está hecho, en el Studio: `vive/datos.ts` (lo usa el formulario: evalúa la consulta con groq-js sobre el
  documento, con lo que aún no se ha guardado, sin token), `vive/conexion.ts` (conecta una web abierta, la del iframe
  o la de la ventana, por postMessage), `vive/vista.tsx` (la columna y su botón), `vive/ventana.ts` (la ventana
  aparte), `vive/ligado.tsx` (envuelve el formulario: abre la Vista y lo liga), `vive/enlace.ts` (canal en memoria
  entre formulario, columna y ventana), `vive/secciones.ts` (qué diapositiva es de qué pestaña) y `vive/consulta.ts`
  (copia **idéntica** de [../sanity/consulta.ts](../sanity/consulta.ts); la comprobación lo exige). En la web:
  [../sanity/live.tsx](../sanity/live.tsx).
- **Si cambian los ids de diapositiva** de la web (App.tsx), hay que revisar `vive/secciones.ts`; si no, la Vista
  sigue funcionando pero el formulario no sabrá a qué pestaña ir.
- La Vista se puede cerrar (la ✕ de su panel); no vuelve a abrirse hasta abrir otra propuesta.
- **Sin «pincho y edito»** (stega), decisión de Jose: ver [D12](DECISIONES.md#d12). La antigua «Vista en vivo»
  (herramienta Presentation) se quitó con D13.
- Las pestañas las pone `vive/pestanas.ts` del Studio **por encima** del esquema: `proposal.schema.ts` no cambia.
  Su tabla, `PESTANAS`, está en `vive/secciones.ts`. **Al añadir un campo de primer nivel al esquema, añádelo
  también a `PESTANAS`**; si no, solo sale en «All fields» y el desplazamiento no lo conoce.
- Lo demás del espacio VIVE VLANC está también en `vive/`: el tema (colores de la web) y el logo.
- Probar en local: web con `npm run dev` (puerto 3000) y Studio con
  `SANITY_STUDIO_PREVIEW_URL=http://localhost:3000 npm run dev` (puerto 3333). Hace falta añadir antes los dos
  orígenes a CORS (`npx sanity cors add http://localhost:3333 --credentials` y
  `npx sanity cors add http://localhost:3000 --no-credentials`) y quitarlos al acabar (`npx sanity cors delete …`).
- Los enlaces de antes del 2026-12-09 (`…/structure/…`, sin `/clasico`) muestran «Workspace not found» con un
  botón «Go to default workspace» que lleva al Clásico.
- `propuestasvlanc.sanity.studio` redirige siempre al panel de sanity.io
  (`https://www.sanity.io/@oMQkTEKpJ/studio/schc08ato8ish370taou4p8j`), que abre el Studio dentro: es cosa de la
  plataforma de Sanity, no de esta configuración. (Para probarlo con Playwright hay que pedir el documento con la
  cabecera `Sec-Fetch-Dest: iframe` y poner el token en `localStorage`, clave `__studio_auth_token_j14bbmni`.)
- Aviso inofensivo al publicar: «Workspaces … declare different `auth` configurations». Ninguno de los dos
  espacios configura `auth`; los dos usan el inicio de sesión normal del proyecto.

## Ciclo de un cambio de esquema

1. Se edita [../sanity/proposal.schema.ts](../sanity/proposal.schema.ts) en este repo, y la web si
   el campo nuevo cambia lo que se ve.
2. Se copia el archivo a `<studio>/schemaTypes/proposal.schema.ts` (Claude o Jose).
3. **Se sube primero el Studio** (commit y push en su repo) y se publica:
   `npx sanity deploy --url propuestasvlanc -y`.
4. **Después, la web**: commit y push. Vercel despliega solo.
5. Solo si hace falta: la migración (ver más abajo).

Para la web no importa quién va primero: nunca se rompe por ir por delante del Studio,
porque un campo que todavía no existe se lee como `undefined` y el convenio
`isActive !== false` lo interpreta como visible. El orden es por la CI: la de la web
compara su esquema con el `main` del Studio y, si la web sube antes, sale en rojo.

`python scripts/comprobar.py` (en cualquiera de los dos repos) comprueba que las dos copias
son idénticas, sin mirar los finales de línea, y avisa de migraciones `.ts` sin copiar. Lo hace
`scripts/esquema_igual.py`, el mismo fichero en los dos repos. En la CI de la web, el Studio
se baja con una clave de despliegue de solo lectura (secreto `STUDIO_DEPLOY_KEY`); la CI del
Studio no compara.

## Publicar y migrar desde Claude

Claude puede publicar el Studio y ejecutar migraciones: el CLI usa la sesión de
`sanity login` que ya está activa en esta máquina. Las banderas `-y` (deploy) y
`--no-confirm` (migraciones) son imprescindibles, porque la herramienta Bash no tiene
teclado y cualquier pregunta interactiva deja el comando colgado.

`--url propuestasvlanc` se mantiene por seguridad: desde el 2026-12-09 `sanity.cli.ts` ya
guarda `deployment.appId` (`schc08ato8ish370taou4p8j`, el del Studio publicado), así que el
CLI no pregunta a dónde publicar; la bandera asegura además que nunca se cree un Studio
nuevo en otra dirección.

El `sanity.cli.ts` del Studio ya declara `projectId` y `dataset`, así que los comandos de
migración **no** necesitan `--project` ni `--dataset`.

## Interruptores de visibilidad

Son 26, todos booleanos con `initialValue: true` y todos leídos con
`isActive !== false`. Se agrupan en tres niveles:

### Secciones enteras (quitan una o más diapositivas)

`situation`, `mission`, `process`, `team`, `testimonials`, `scopeIntro`,
`scopePhases`, `investment`, `specialOffers`, `payment`, `payment.finePrint`,
`dividerSlide`, `guarantees`, `premiumServices`.

### Elementos de una lista (quitan una diapositiva o una fila)

- `guarantees.items[].isActive` — además oculta los botones que abrirían esa garantía.
- `premiumServices.services[].isActive` — quita la diapositiva de ese servicio.
- `specialOffers.conditionalOffer.isActive` y `specialOffers.launchOffer.isActive`
  — quitan un paso interno de la sección de ofertas.
- `contact.rrss[].isActive` — quita un icono.
- `investment.phases[].isActive` — quita esa página de inversión entera.

### Botones

| Campo | Botón |
|---|---|
| `process.badgeButtonIsActive` | Garantía bajo el paso 3 del proceso |
| `scopePhases.phases[].videoButtonIsActive` | "Ver vídeo" de la fase |
| `scopePhases.phases[].guaranteeButtonIsActive` | Garantía principal de la fase |
| `scopePhases.phases[].additionalGuarantees[].isActive` | Cada garantía adicional |
| `specialOffers.launchOffer.premiumButtonIsActive` | Abre el popup del servicio premium |
| `contact.web.isActive` | Enlace a la web |
| `contact.printButtonIsActive` | "[ IMPRIMIR PROPUESTA / PDF ]" |

**Sin interruptor, a propósito:** los controles del reproductor de vídeo, las × de
cerrar popups, los enlaces del índice y la navegación de la cabecera. Son mecanismos
de la interfaz: esconderlos dejaría páginas en las que no se puede hacer nada. Los
teléfonos de contacto tampoco, porque no son enlaces: si se borra el número desaparecen.

## Las fases de la sección de inversión

`investment` puede tener varias páginas, una por cada elemento de `investment.phases`.
Cada fase lleva su propio texto de la columna izquierda y su propia tabla completa;
lo único común a todas es el título (`investment.title`) y el lugar y fecha
(`investment.locationDate`), que además usan Ofertas Especiales, Forma de Pago y la
letra pequeña.

`phaseLabel` es el nombre de la fase ("FASE 1", o lo que se quiera). Se pinta en la
celda izquierda de la fila de planes y en la de la fila de precios, y es visible
desde que se llega a la página, sin pasos. Si se deja vacío no aparece nada.

**Para añadir una fase**: menú ⋮ de una fase existente → **Duplicate**. La copia nace
con todo el contenido relleno y solo hay que retocar lo que cambie.

**Compatibilidad**: mientras `phases` esté vacío, el propio objeto `investment` hace
de fase 1 con sus campos de siempre, y el esquema los muestra. En cuanto existe una
fase, esos campos heredados se **ocultan solos** en el Studio (ya no se leen) para que
nadie edite donde no toca. Ver [D7](DECISIONES.md#d7).

## Precios de los servicios premium

Cada servicio puede tener **varios botones de precio**: `premiumServices.services[].prices`
es un array y se pinta un botón por entrada, en fila y en el orden del array. Aparecen
tanto en la página del servicio como en el popup de la oferta de lanzamiento.

El campo antiguo `price` (un solo texto) sigue existiendo y actúa de reserva mientras
`prices` esté vacío; en cuanto hay precios en el array, el Studio lo oculta. Mismo
patrón que las fases de inversión: ver [D8](DECISIONES.md#d8).

## Migraciones

### ¿Hace falta migrar?

**Para que la web funcione, casi nunca.** El convenio `isActive !== false` hace que
el contenido antiguo, sin el campo nuevo, se siga mostrando.

Donde sí ayuda es en la **coherencia visual del Studio**: un booleano sin valor se
dibuja apagado, así que Jose vería interruptores en "off" en contenido que sí se
muestra. Las migraciones de este proyecto son de ese tipo: cosméticas, opcionales
e idempotentes.

### Cómo se ejecuta (sin tokens)

El CLI usa la sesión de `sanity login`, no hace falta crear ningún token.
Desde la carpeta del **Studio**:

```bash
npx sanity migration run <id>                              # simulacro: solo imprime
npx sanity migration run <id> --no-dry-run                 # aplica, preguntando
npx sanity migration run <id> --no-dry-run --no-confirm    # aplica sin preguntar
```

`--no-confirm` es lo que permite que la ejecute Claude: sin esa bandera el CLI
espera un sí por teclado y el comando se queda colgado.

El simulacro imprime el contenido completo de cada parche, o sea decenas de miles
de caracteres. Para ver solo el alcance:
`npx sanity migration run <id> 2>&1 | grep -c "^\[patch\] \[proposal\]"`.
Ese número incluye **borradores**, así que suele ser mayor que el de propuestas
publicadas.

El `<id>` es el nombre del archivo sin extensión. El CLI acepta
`migrations/<id>.ts` o `migrations/<id>/index.ts`, carga el TypeScript al vuelo
(no hay que compilar) y alcanza también los borradores.

### Cómo se escribe una

Ver [../sanity/migrations/activar-botones.ts](../sanity/migrations/activar-botones.ts)
como plantilla. Las reglas que seguimos:

- Solo tocar lo que no tiene valor (`v !== true && v !== false`). Nunca reactivar
  algo que Jose haya apagado a mano.
- Direccionar los elementos de un array por `_key`, nunca por posición:
  `at('ruta.array[_key=="abc"].campo', set(true))`.
- No escribir dentro de un objeto que no existe: comprobar el padre antes.
- Idempotente: ejecutarla dos veces no debe generar ningún cambio la segunda vez.

Antes de entregarla, simularla contra los datos reales sin escribir: compilar el
archivo con esbuild, pasar `migrate.document()` sobre los documentos traídos en
lectura y contar los parches. Así se sabe el volumen exacto antes de tocar nada.

Migraciones ya aplicadas: ver [CHANGELOG.md](../CHANGELOG.md).

## Consultar el dataset en lectura

El dataset es de lectura pública, así que se puede consultar desde este repo sin
credenciales (solo documentos publicados, no borradores). Script de usar y tirar:

```bash
cat > _probe.mjs <<'JS'
import {createClient} from '@sanity/client';
const c = createClient({projectId:'j14bbmni',dataset:'production',apiVersion:'2024-06-24',useCdn:false});
console.log(JSON.stringify(await c.fetch(`*[_type=="proposal"]{"slug":slug.current, title}`), null, 2));
JS
node _probe.mjs; rm -f _probe.mjs
```

Tiene que vivir dentro del repo para que resuelva `@sanity/client` de
`node_modules`. Úsalo para comprobar hipótesis sobre el contenido antes de
proponer cambios, y bórralo después.

## Reutilizar bloques entre propuestas

Se hace con el **Copy/Paste nativo** del Studio, sin tocar el esquema:

1. En la propuesta origen, menú **⋮** del elemento → **Copy**.
2. En la propuesta destino, menú **⋮** del **campo** (el array) → **Paste field**.

- Copiar un **elemento** y pegarlo en un array lo **añade al final**.
- Copiar el **campo array completo** y pegarlo **reemplaza** toda la lista del destino.
- El `_key` se regenera al pegar, así que no hay colisiones.
- Los *assets* no se duplican: se reutiliza la referencia a la imagen.

Tras pegar una **fase**, revisar su campo "Garantía a mostrar (Número)": es una
posición, no un vínculo, y en el destino puede apuntar a otra garantía.

Por qué esto y no bloques compartidos por referencia:
[DECISIONES.md](DECISIONES.md#d2).
