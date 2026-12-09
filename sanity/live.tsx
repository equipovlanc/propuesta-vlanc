// Vista previa en tiempo real dentro del Studio (herramienta Presentation del espacio VIVE VLANC).
//
// Solo se monta cuando la web está dentro de un iframe (`enStudio` en App.tsx), y se carga con
// React.lazy: fuera del Studio ni se descarga, y la web pide los datos como siempre (sanityClient.fetch).
// Dentro de Presentation, el Studio envía por postMessage el resultado de la consulta con los
// BORRADORES, sin publicar y sin token en la web, y lo vuelve a enviar con cada cambio.
// Sin «pincho y edito» (stega): los textos llegan limpios, así que las medidas de
// scopePhasesSplitter y finePrintSplitter no cambian (docs/specs/studio-vive-vlanc.md).
import { useEffect } from 'react';
import { createQueryStore } from '@sanity/react-loader';
import sanityClient from './client';

const { useQuery, useLiveMode } = createQueryStore({ client: sanityClient, ssr: false });

// Los datos de la propuesta abierta, con los borradores, en vivo.
function DatosEnVivo({ query, slug, onData }: { query: string; slug: string; onData: (data: any) => void }) {
  useLiveMode({});
  const { data } = useQuery<any>(query, { slug });
  useEffect(() => {
    if (data) onData(data);
    // onData cambia en cada render de App; solo importa cuándo llegan datos nuevos
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  return null;
}

// slug vacío = la portada de acceso: no hay datos que pedir, pero el canal con el Studio tiene que
// abrirse igual, o Presentation se queda en «Loading.» y acaba en «Unable to connect».
export default function VistaEnVivo({ query, slug, onData }: {
  query: string;
  slug: string;
  onData: (data: any) => void;
}) {
  // Canal de edición visual: Presentation lo exige para conectar. Sin stega no hay nada que señalar,
  // así que no aparece ningún «pincho y edito». Import dinámico: solo se descarga dentro del Studio.
  // `history`: cuando el Studio pide abrir otra propuesta (lista de la izquierda), la web carga esa
  // dirección entera, porque el slug se lee al arrancar.
  useEffect(() => {
    let desactivar: (() => void) | undefined;
    let cancelado = false;
    import('@sanity/visual-editing').then(({ enableVisualEditing }) => {
      if (cancelado) return;
      desactivar = enableVisualEditing({
        history: {
          subscribe: (navigate) => {
            navigate({ type: 'replace', url: window.location.pathname + window.location.search });
            return () => {};
          },
          update: (u) => {
            if (u.type === 'pop') window.history.back();
            else {
              // Solo cuenta la ruta (/<slug>): los parámetros que añade el Studio no cambian de propuesta,
              // y compararlos provocaría recargas en bucle.
              const destino = new URL(u.url, window.location.href);
              if (destino.pathname !== window.location.pathname) window.location.assign(destino.pathname);
            }
          },
        },
      });
    });
    return () => { cancelado = true; desactivar?.(); };
  }, []);

  return slug ? <DatosEnVivo query={query} slug={slug} onData={onData} /> : null;
}
