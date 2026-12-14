// Vista del Studio (espacio VIVE VLANC): la web dentro de la columna derecha, al lado del formulario, o en una
// ventana aparte que abre el Studio para llevarla a otra pantalla. D13 · docs/specs/vista-ligada.md
//
// Solo se monta cuando la web está dentro de un iframe o en la ventana que abrió el Studio (`enStudio` en App.tsx;
// el Studio le habla desde `window.parent` o desde `window.opener`), y se carga con
// React.lazy: fuera del Studio ni se descarga, y la web pide los datos como siempre (sanityClient.fetch).
//
// Mensajes (postMessage), todos con `tipo` empezando por «vlanc:»:
// - web → Studio  `vlanc:lista`        la web está lista: el Studio le manda los datos.
// - Studio → web  `vlanc:datos`        resultado de la consulta con el BORRADOR que se edita (sin token en la web).
// - web → Studio  `vlanc:diapositiva`  en qué diapositiva está (`id`), la lista de ids y si la ha movido
//                                       alguien (`navegado`): solo entonces salta el formulario a su pestaña.
// - Studio → web  `vlanc:ir`           ir a la diapositiva `id` (el formulario cambió de pestaña o de elemento).
// - web → Studio  `vlanc:sigo`         solo en la ventana aparte, cada 3 s: si el Studio se ha recargado, la
//                                       recupera (<studio>/vive/ventana.ts).
// Sin «pincho y edito» (stega): los textos llegan limpios, así que las medidas no cambian (D12).
import { useEffect, useRef } from 'react';

// Solo se aceptan mensajes del Studio publicado y del Studio en local.
const ORIGENES = ['https://propuestasvlanc.sanity.studio', 'http://localhost:3333'];

// Quién es el Studio: la página que contiene el iframe, o la que abrió esta ventana.
const studio = (): Window | null => (window.self !== window.top ? window.parent : window.opener);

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
      if (!e.source || e.source !== studio() || !ORIGENES.includes(e.origin)) return;
      const m = e.data;
      if (!m || typeof m.tipo !== 'string') return;
      origen.current = e.origin;
      if (m.tipo === 'vlanc:datos' && m.datos) llamadas.current.onData(m.datos);
      else if (m.tipo === 'vlanc:ir' && typeof m.id === 'string') llamadas.current.onIr(m.id);
    };
    window.addEventListener('message', alRecibir);
    // Aún no se sabe el origen del Studio; el aviso no lleva datos, así que puede ir a cualquiera.
    studio()?.postMessage({ tipo: 'vlanc:lista' }, '*');
    const sigo = window.self === window.top ? window.setInterval(() => studio()?.postMessage({ tipo: 'vlanc:sigo' }, '*'), 3000) : 0;
    return () => {
      window.removeEventListener('message', alRecibir);
      clearInterval(sigo);
    };
  }, []);

  const lista = ids.join('|');
  const navegacionesAvisadas = useRef(navegaciones);
  useEffect(() => {
    if (!diapositiva) return;
    const navegado = navegaciones !== navegacionesAvisadas.current;
    navegacionesAvisadas.current = navegaciones;
    studio()?.postMessage({ tipo: 'vlanc:diapositiva', id: diapositiva, ids, navegado }, origen.current ?? '*');
    // `lista` resume `ids`: solo se avisa si cambia la diapositiva o las que hay
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diapositiva, lista]);

  return null;
}
