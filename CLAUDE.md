# CLAUDE.md — Propuestas VLANC

Propuesta de honorarios de arquitectura, navegable como una presentación de
diapositivas a pantalla completa. Cada cliente tiene su propia propuesta,
identificada por un *slug* en la URL. Todo el contenido vive en Sanity.

Proyecto de VLANC: cuentas, datos y marca de VLANC (GitHub `equipovlanc`). Todo en español.

> [Roadmap](docs/ROADMAP.md) · [Bitácora](docs/BITACORA.md) · [Decisiones](docs/DECISIONES.md) ·
> [Cambios](CHANGELOG.md) · [Arquitectura](docs/ARQUITECTURA.md) · [Sanity](docs/SANITY.md)

## Las tres piezas y quién las toca

| Pieza | Dónde | Quién la cambia |
|---|---|---|
| **Web** (React 19 + Vite) | este repo → GitHub `equipovlanc/propuesta-vlanc` (público) → Vercel | **Claude**: edita, commitea y pushea. Vercel despliega solo. |
| **Sanity Studio** | `C:\Users\jgont\VLANC\WEB\propuestasvlanc(SANITYSTUDIO)` → GitHub `equipovlanc/propuestas-vlanc-sanity` (privado) → **propuestasvlanc.sanity.studio** | **Claude puede hacerlo entero**: copiar el esquema, desplegar y migrar ([docs/SANITY.md](docs/SANITY.md)). |
| **Datos** (dataset) | Sanity cloud, proyecto `j14bbmni`, dataset `production` | Jose desde el Studio; Claude solo mediante migraciones que Jose ejecuta. |

**El Studio NO está en este repo.** Es un repo satélite: sus `docs/` remiten a los de aquí, y lo
hecho allí se apunta aquí. La carpeta [sanity/](sanity/) de aquí es un buzón de intercambio:

- [sanity/proposal.schema.ts](sanity/proposal.schema.ts) — se edita aquí y se copia a
  `<studio>/schemaTypes/proposal.schema.ts`. **Tienen que ser idénticos**: lo exige la comprobación.
- [sanity/migrations/](sanity/migrations/) — se copian a `<studio>/migrations/` cuando haya que migrar.
- [sanity/client.ts](sanity/client.ts) — **NO copiar**. Es código vivo de la web.

**Al cambiar el esquema: copiar al Studio, subir primero el Studio y después la web.** La CI de la
web compara su esquema con el `main` del Studio; en el orden contrario sale en rojo.

## Rutina de sesión

- **Al empezar:** `/abrir` (o `/arranque`, el procedimiento propio de este repo, que lo completa:
  estado del repo, esquema sincronizado y migraciones sin copiar). Solo lectura.
- **Tarea grande:** antes de programar, `docs/specs/<tarea>.md` (copia de `docs/specs/_plantilla.md`)
  aprobado por Jose.
- **Paso a paso:** un paso, `python scripts/comprobar.py --rapido`, commit. En rojo no se guarda ni se
  da nada por terminado. Antes de push, la comprobación entera.
- **Al cerrar un bloque** (también a mitad de sesión): `/cierre` o `/cerrar`. Comprobación entera,
  entrada en `CHANGELOG.md` (el detalle del cambio y qué le toca a Jose en el Studio), entrada corta en
  `docs/BITACORA.md` (la sesión), `docs/ROADMAP.md` al día («Siguiente paso»), commit y push.
- **Decisiones:** solo existen si Jose las dice; van a `docs/DECISIONES.md` (D11, D12…) con su frase.
- Dejar siempre dicho qué le toca a Jose en el Studio y qué va solo por Vercel.

## Comprobar

`python scripts/comprobar.py` (`--rapido` antes de cada commit): `npm run lint` (tsc), `npm run build`,
esquema idéntico al del Studio (`scripts/esquema_igual.py`, el mismo fichero en los dos repos;
avisa de migraciones sin copiar) y secretos con gitleaks. La CI ejecuta lo mismo en cada push.
Un rojo en la CI **no frena a Vercel**: se arregla antes de seguir.

```bash
npm run dev          # http://localhost:3000/<slug> (sin slug, la portada de acceso)
# en la carpeta del Studio:
npx sanity deploy --url propuestasvlanc -y                 # despliega sin preguntar
npx sanity migration run <id>                              # simulacro, no escribe
npx sanity migration run <id> --no-dry-run --no-confirm    # aplica sin preguntar
```

`-y`, `--no-confirm` y `--url` son obligatorios (por qué, en [docs/SANITY.md](docs/SANITY.md#publicar-y-migrar-desde-claude)).
Antes de migrar, **simular siempre**, y comprobar el resultado consultando el dataset.

## Reglas de oro

1. **`isActive !== false` siempre.** Un interruptor sin valor significa VISIBLE. Nunca
   `isActive === true` ni `if (isActive)`. Así **añadir interruptores no requiere migración** ([D1](docs/DECISIONES.md#d1)).
2. **Los ids de slide no se mueven.** Al filtrar elementos ocultos, el `id` usa la posición ORIGINAL
   del array y la visible solo el número de página. Si no, el índice abre otra página.
3. **Nunca convertir bloques en referencias compartidas** (fases, garantías, servicios premium) ([D2](docs/DECISIONES.md#d2)).
4. **Un cambio de esquema casi nunca basta por sí solo.** Si afecta a lo que se ve, la web también cambia.
5. **Añadir un interruptor es ocultar, no borrar.** El texto se conserva en Sanity.
6. Las secciones que aparecen y desaparecen afectan a numeración, navegación, hashes `#page-N` e
   impresión a la vez ([docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)).

## Acoplamientos frágiles

Romper uno de estos no da error, solo hace que la web mienta.

- **`getSpecialOffersSteps` en [App.tsx](App.tsx) duplica la lógica de
  [SpecialOffers.tsx](components/SpecialOffers.tsx)**: si divergen, aparece un paso fantasma.
- **Las garantías se referencian por POSICIÓN**: `guarantees.items[0]` en El Proceso, `items[i+1]` como
  defecto de cada fase, y `selectedGuarantee` es un número. Reordenarlas cambia qué popup abre cada botón.
- **El popup de la oferta de lanzamiento usa `premiumServices.services[1]`**, índice fijo sobre el array
  SIN filtrar. Desactivar un servicio no lo mueve; reordenarlos sí.
- **Las clases de Tailwind con prefijo de tamaño (`sm:`, `md:`, `lg:`, `xl:`) dentro de una diapositiva hay que
  forzarlas en `index.html`** (bloque «FORZAR LAYOUT DESKTOP»): miran el ancho real de la ventana y, sin eso, la
  diapositiva se descoloca en ventanas estrechas y en la Vista del Studio.
- **Las fases copiadas de otra propuesta arrastran su `selectedGuarantee`**, que apuntará a la garantía
  que ocupe esa posición en el destino.

## Detalles del entorno

- `GEMINI_API_KEY` en `.env.local` es un resto del scaffold de AI Studio: `vite.config.ts` la inyecta y
  nadie la lee.
- `sanity` es dependencia solo para que compilen los tipos del esquema y las migraciones.
- Vista del Studio (espacio VIVE VLANC, a la derecha del formulario y ligada a él, [D13](docs/DECISIONES.md#d13)):
  [sanity/live.tsx](sanity/live.tsx), solo dentro del iframe y cargado aparte. La consulta está en
  [sanity/consulta.ts](sanity/consulta.ts) y se copia idéntica a `<studio>/vive/consulta.ts` (lo exige la
  comprobación). Si cambian los ids de diapositiva, revisar `<studio>/vive/secciones.ts`.
  **Sin stega** ([D12](docs/DECISIONES.md#d12)): la web mide los textos para encajarlos.
- La CI de la web lee el Studio con una clave de despliegue de solo lectura (secreto `STUDIO_DEPLOY_KEY`).
- Windows + Git Bash. Los avisos `LF will be replaced by CRLF` al hacer commit son normales.
