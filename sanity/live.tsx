// Vista del Studio (espacio VIVE VLANC): la web dentro de la columna derecha, al lado del formulario.
// D13 · docs/specs/vista-ligada.md
//
// Solo se monta cuando la web está dentro de un iframe (`enStudio` en App.tsx), y se carga con
// React.lazy: fuera del Studio ni se descarga, y la web pide los datos como siempre (sanityClient.fetch).
//
// Mensajes (postMessage), todos con `tipo` empezando por «vlanc:»:
// - web → Studio  `vlanc:lista`        la web está lista: el Studio le manda los datos.
// - Studio → web  `vlanc:datos`        resultado de la consulta con el BORRADOR que se edita (sin token en la web).
// - web → Studio  `vlanc:diapositiva`  en qué diapositiva está (`id`), la lista de ids y si la ha movido
//                                       alguien (`navegado`): solo entonces salta el formulario a su pestaña.
// - Studio → web  `vlanc:ir`           ir a la diapositiva `id` (el formulario cambió de pestaña o de elemento).
// Sin «pincho y edito» (stega): los textos llegan limpios, así que las medidas no cambian (D12).
import { useEffect, useRef } from 'react';

// Solo se aceptan mensajes del Studio publicado y del Studio en local.
const ORIGENES = ['https://propuestasvlanc.sanity.studio', 'http://localhost:3333'];

export default function VistaEnVivo({ diapositiva, navegaciones, ids, onData, onIr }: {
  diapositiva: string | null;
  navegaciones: number;
  ids: string[];
  onData: (data: any) => void;
  onIr: (id: string) => void;
}) {
  const origen = useRef<string | null>(null);
  // Las funciones de App cambian en cada render: se leen siempre las últimas.
  const llamadas = useRef({ onData, onIr });
  llamadas.current = { onData, onIr };

  useEffect(() => {
    const alRecibir = (e: MessageEvent) => {
      if (e.source !== window.parent || !ORIGENES.includes(e.origin)) return;
      const m = e.data;
      if (!m || typeof m.tipo !== 'string') return;
      origen.current = e.origin;
      if (m.tipo === 'vlanc:datos' && m.datos) llamadas.current.onData(m.datos);
      else if (m.tipo === 'vlanc:ir' && typeof m.id === 'string') llamadas.current.onIr(m.id);
    };
    window.addEventListener('message', alRecibir);
    // Aún no se sabe el origen del Studio; el aviso no lleva datos, así que puede ir a cualquiera.
    window.parent.postMessage({ tipo: 'vlanc:lista' }, '*');
    return () => window.removeEventListener('message', alRecibir);
  }, []);

  const lista = ids.join('|');
  const navegacionesAvisadas = useRef(navegaciones);
  useEffect(() => {
    if (!diapositiva) return;
    const navegado = navegaciones !== navegacionesAvisadas.current;
    navegacionesAvisadas.current = navegaciones;
    window.parent.postMessage({ tipo: 'vlanc:diapositiva', id: diapositiva, ids, navegado }, origen.current ?? '*');
    // `lista` resume `ids`: solo se avisa si cambia la diapositiva o las que hay
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diapositiva, lista]);

  return null;
}
