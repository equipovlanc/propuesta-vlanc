"""¿El esquema de Sanity (y la consulta) son idénticos en los dos repos? Lo usa scripts/comprobar.py (PROPIAS).

    python scripts/esquema_igual.py

El mismo fichero vive en los dos repos y detecta en cuál está:
  - web (propuesta-vlanc):           sanity/proposal.schema.ts  y  sanity/migrations/*.ts
  - Studio (propuestas-vlanc-sanity): schemaTypes/proposal.schema.ts  y  migrations/*.ts
  - la consulta de la propuesta: sanity/consulta.ts (web)  =  vive/consulta.ts (Studio, la usa su Vista; D13)

El otro repo se busca en la variable OTRO_REPO o, si no está, en la carpeta hermana (las dos viven en
C:\\Users\\jgont\\VLANC\\WEB\\). Se comparan sin tener en cuenta los finales de línea (CRLF/LF).

  - Esquema o consulta distintos, o el otro repo no está: sale con 1 (rojo).
  - Una migración .ts de la web que falta o difiere en el Studio: solo «aviso:» (son opcionales, D9).
  - En la CI del Studio, sin OTRO_REPO: se salta con aviso. La CI de la web sí compara (contra el main del
    Studio); así, al cambiar el esquema, se sube primero el Studio y después la web, y ninguna CI queda en rojo.
"""
import os
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
WEB = "vlanc-architecture-proposal4"
STUDIO = "propuestasvlanc(SANITYSTUDIO)"


def lado():
    """('web' | 'studio', nombre de la carpeta del otro repo)."""
    if (RAIZ / "sanity" / "proposal.schema.ts").is_file():
        return "web", STUDIO
    if (RAIZ / "schemaTypes" / "proposal.schema.ts").is_file():
        return "studio", WEB
    sys.exit("no encuentro proposal.schema.ts ni en sanity/ ni en schemaTypes/")


def rutas(raiz, es_web):
    """(esquema, carpeta de migraciones) de un repo."""
    if es_web:
        return raiz / "sanity" / "proposal.schema.ts", raiz / "sanity" / "migrations"
    return raiz / "schemaTypes" / "proposal.schema.ts", raiz / "migrations"


def texto(f):
    return f.read_bytes().replace(b"\r\n", b"\n")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    yo, otro_nombre = lado()
    otro = Path(os.environ["OTRO_REPO"]) if os.environ.get("OTRO_REPO") else RAIZ.parent / otro_nombre
    if not otro.is_dir():
        if os.environ.get("CI") and yo == "studio":
            print("aviso: esquema: en la CI del Studio no se compara (lo hace la CI de la web contra este main)")
            return 0
        print(f"no encuentro el otro repo en {otro} (OTRO_REPO lo cambia)")
        return 1

    web, studio = (RAIZ, otro) if yo == "web" else (otro, RAIZ)
    esq_web, mig_web = rutas(web, True)
    esq_studio, mig_studio = rutas(studio, False)

    for f in (esq_web, esq_studio):
        if not f.is_file():
            print(f"falta {f}")
            return 1
    if texto(esq_web) != texto(esq_studio):
        print("ESQUEMA DISTINTO entre los dos repos:")
        print(f"  web:    {esq_web}")
        print(f"  Studio: {esq_studio}")
        print("  Si el cambio es de la web, cópialo al Studio (y súbelo primero); si alguien editó el Studio, ese manda.")
        return 1

    con_web, con_studio = web / "sanity" / "consulta.ts", studio / "vive" / "consulta.ts"
    for f in (con_web, con_studio):
        if not f.is_file():
            print(f"falta {f}")
            return 1
    if texto(con_web) != texto(con_studio):
        print("CONSULTA DISTINTA entre los dos repos:")
        print(f"  web:    {con_web}")
        print(f"  Studio: {con_studio}")
        print("  Se edita en la web y se copia al Studio (y se sube primero el Studio).")
        return 1

    for m in sorted(mig_web.glob("*.ts")):
        destino = mig_studio / m.name
        if not destino.is_file():
            print(f"aviso: migración sin copiar al Studio: {m.name}")
        elif texto(m) != texto(destino):
            print(f"aviso: migración distinta en el Studio: {m.name}")
    print("esquema y consulta idénticos en los dos repos")
    return 0


if __name__ == "__main__":
    sys.exit(main())
