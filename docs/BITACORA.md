# Bitácora de Propuestas VLANC

Una entrada por sesión, la más reciente arriba: commit de inicio, qué se hizo (en una línea, con su entrada del
`CHANGELOG.md`, que lleva el detalle) y qué sigue. Las de meses anteriores, a `docs/bitacora/AAAA-MM.md`.
Lo anterior al 2026-12-04 está solo en `CHANGELOG.md`.

## 2026-12-04 · Método común en los dos repos

- **Inicio:** web `de9f284` · Studio `7ef4259`.
- **Hecho:** plantilla común aplicada sin pisar lo que había: ROADMAP, BITÁCORA, `scripts/comprobar.py` (lint,
  build, esquema idéntico y secretos) y CI en la web; el Studio, como repo satélite, con su comprobación y su CI
  (`bb988b0`). Clave de solo lectura para que la CI de la web lea el Studio. Ver CHANGELOG y D11.
- **Siguiente:** lo que pida Jose.
