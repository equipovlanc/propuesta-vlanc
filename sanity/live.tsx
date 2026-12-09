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

export default function VistaEnVivo({ query, slug, onData }: {
  query: string;
  slug: string;
  onData: (data: any) => void;
}) {
  useLiveMode({});
  const { data } = useQuery<any>(query, { slug });

  // Presentation exige además el canal de edición visual: sin él tapa la vista con «Unable to connect».
  // Sin stega no hay nada que señalar, así que no aparece ningún «pincho y edito».
  // Import dinámico: va en su propio fichero y solo se descarga dentro del Studio.
  useEffect(() => {
    let desactivar: (() => void) | undefined;
    let cancelado = false;
    import('@sanity/visual-editing').then(({ enableVisualEditing }) => {
      if (!cancelado) desactivar = enableVisualEditing();
    });
    return () => { cancelado = true; desactivar?.(); };
  }, []);

  useEffect(() => {
    if (data) onData(data);
    // onData cambia en cada render de App; solo importa cuándo llegan datos nuevos
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);
  return null;
}
