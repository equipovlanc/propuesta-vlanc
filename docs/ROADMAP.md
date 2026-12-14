# Roadmap de Propuestas VLANC

Lo primero que se lee al abrir sesión y lo último que se actualiza al cerrarla. El detalle de cada cambio está
en `CHANGELOG.md`; las decisiones, en `docs/DECISIONES.md`.

Última actualización: 2026-12-14.

Cada fase y cada tarea lleva su marca al principio de la línea o del título: ✅ hecho, 🔄 en marcha, ⏳ por hacer
(la pestaña «Plan» del panel las lee, con «Siguiente paso», «Pendiente de Jose» y «Por decidir»).

## Estado

En producción: la web en Vercel (`equipovlanc/propuesta-vlanc`, cada push a `main` se despliega) y el Studio en
propuestasvlanc.sanity.studio (`equipovlanc/propuestas-vlanc-sanity`). Esquema y migraciones idénticos en los dos
repos. Desde el 2026-12-04, los dos siguen el método común ([D11](DECISIONES.md#d11)). Desde el 2026-12-09, el
Studio tiene dos espacios: Clásico (`/clasico`) y VIVE VLANC (`/vive`) ([D12](DECISIONES.md#d12)); en VIVE VLANC, el
formulario en medio y la Vista de la web a la derecha, ligados diapositiva a diapositiva ([D13](DECISIONES.md#d13)).

## Plan

- ✅ Activar y desactivar secciones, servicios premium y botones (2026-06 a 2026-09).
- ✅ Inversión en varias fases y varios precios por servicio premium (2026-10-06).
- ✅ Trabajos Contemplados: encoge el texto y, si no cabe, reparte en varias páginas (2026-10-06).
- ✅ La diapositiva divisoria sin vídeo ya no sale en blanco (2026-11-02).
- ✅ Método común en los dos repos: ROADMAP, BITÁCORA, comprobación con esquema idéntico y CI (2026-12-04).
- ✅ Studio VIVE VLANC: marca, pestañas en el orden de la web y vista en vivo, junto al Clásico (2026-12-09).
- 🔄 Vista propia a la derecha del formulario, ligada diapositiva a diapositiva (hecha y probada en producción el
  2026-12-09, con los ajustes de su primera prueba: desplazamiento en «All fields» y estado final, y desde el
  2026-12-14 con «Abrir en otra ventana» para una segunda pantalla; falta que Jose la dé por buena).

## Siguiente paso

Vista ligada ([D13](DECISIONES.md#d13), spec `docs/specs/vista-ligada.md`) construida, publicada y probada en
producción, con los ajustes de la primera prueba de Jose, el arreglo de los paneles estrechos (2026-12-10) y la
ventana aparte para una segunda pantalla (2026-12-14). Falta que Jose la pruebe; con su visto bueno, se marca ✅ y
las casillas que quedan de la spec.

## Por decidir

- Nada.

## Pendiente de Jose

1. Probar el Studio VIVE VLANC (selector arriba a la izquierda → VIVE VLANC → Propuestas → una propuesta: la Vista
   se abre sola a la derecha), también con «Abrir en otra ventana» en dos pantallas, y darlo por bueno. (La migración cosmética `activar-botones.ts` queda sin ejecutar a propósito: D9.)

## Procesos abiertos

- Ninguno.
