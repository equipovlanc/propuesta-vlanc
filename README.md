# Propuestas VLANC

Propuesta de honorarios de arquitectura de VLANC, navegable como una presentación de diapositivas a pantalla
completa. Cada cliente tiene la suya, identificada por un *slug* en la dirección (`/<cliente>`). Todo el contenido
vive en Sanity (proyecto `j14bbmni`, dataset `production`).

El proyecto son **dos repos**:

- **Este, la web** (React 19 + Vite): GitHub `equipovlanc/propuesta-vlanc`, desplegada en Vercel. Aquí está toda
  la documentación, y aquí se edita el esquema de Sanity (`sanity/proposal.schema.ts`).
- **El Studio de Sanity**: GitHub `equipovlanc/propuestas-vlanc-sanity` (privado), carpeta local
  `C:\Users\jgont\VLANC\WEB\propuestasvlanc(SANITYSTUDIO)`, publicado en https://propuestasvlanc.sanity.studio.
  El esquema se copia allí y tiene que ser idéntico. Tiene dos espacios de trabajo: **Clásico** (el de siempre) y
  **VIVE VLANC**, con la marca, una pestaña por diapositiva y la propuesta al lado, que se actualiza en tiempo real.

## Cómo arrancarlo

Necesita Node.js.

```
npm install
npm run dev          # http://localhost:3000/<cliente>  (sin slug, la portada de acceso del estudio)
```

No necesita claves: el dataset de Sanity es de lectura pública.

## Cómo comprobarlo

```
python scripts/comprobar.py            # lint, build, esquema idéntico al del Studio y secretos
python scripts/comprobar.py --rapido   # lo rápido, antes de cada commit
```

Necesita la carpeta del Studio al lado (o su ruta en la variable `OTRO_REPO`). La CI
(`.github/workflows/ci.yml`) ejecuta lo mismo en cada push, bajando el Studio con una clave de solo lectura, y busca
secretos con gitleaks.

## Cómo publicarlo

Cada push a `main` lo despliega Vercel solo. El Studio se publica desde su carpeta con
`npx sanity deploy --url propuestasvlanc -y`. Al cambiar el esquema, primero se sube el Studio y después la web.

## Documentos

- `CLAUDE.md`: reglas de oro y acoplamientos frágiles.
- `docs/ROADMAP.md`: estado y siguiente paso.
- `docs/BITACORA.md`: una entrada por sesión.
- `CHANGELOG.md`: cada cambio, con lo que hubo que hacer en el Studio.
- `docs/DECISIONES.md`: lo decidido, que no se reabre.
- `docs/ARQUITECTURA.md` y `docs/SANITY.md`: cómo funciona la web y el contenido.
- `docs/specs/`: una especificación por tarea grande.
