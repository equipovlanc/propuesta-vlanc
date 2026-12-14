import React, { useState, useEffect, useRef, useMemo, Suspense, lazy } from 'react';
import { AnimatePresence, MotionGlobalConfig } from 'framer-motion';
import Header from './components/Header';
import Hero from './components/Hero';
import IndexSection from './components/IndexSection';
import Situation from './components/Situation';
import Mission from './components/Mission';
import Process from './components/Process';
import Team from './components/Team';
import Testimonials from './components/Testimonials';
import Scope from './components/Scope';
import ScopePhases from './components/ScopePhases';
import Investment from './components/Investment';
import SpecialOffers from './components/SpecialOffers';
import Payment from './components/Payment';
import FinePrint from './components/FinePrint';
import Guarantees from './components/Guarantees';
import PremiumServices from './components/PremiumServices';
import DividerSlide from './components/DividerSlide';
import Contact from './components/Contact';
import SectionSlide from './components/SectionSlide';
import StudioLanding from './components/StudioLanding';
import CustomCursor from './components/CustomCursor';
import sanityClient from './sanity/client';
import { PROPOSAL_QUERY } from './sanity/consulta';
// Vista del Studio (D13): dentro de un iframe o en la ventana aparte que abre el Studio (`?vista=studio` y con
// `window.opener`), y cargada aparte para no pesar en la web.
const VistaEnVivo = lazy(() => import('./sanity/live'));
const enStudio =
  typeof window !== 'undefined' &&
  (window.self !== window.top ||
    (!!window.opener && new URLSearchParams(window.location.search).get('vista') === 'studio'));
// En la Vista del Studio cada diapositiva se ve en su ESTADO FINAL, como al imprimir: sin animaciones de
// entrada ni pasos internos. Así se revisa el contenido entero de un vistazo (D13). La Vista del Studio
// abre la web con `?vista=studio`; si alguien incrustara la propuesta en otra página, se vería como siempre.
const vistaFinal = enStudio && new URLSearchParams(window.location.search).get('vista') === 'studio';
if (vistaFinal) MotionGlobalConfig.skipAnimations = true;
const estadoFinal = (comp: React.ReactNode) =>
  React.isValidElement(comp)
    ? React.cloneElement(comp, { step: 99, isPrintMode: true, isSectionCompleted: true } as any)
    : comp;
import { ScrollContext } from './context/ScrollContext';
import { calculateFinePrintSlides } from './utils/finePrintSplitter';
import { calculateScopePhaseLayout, type ScopePhaseLayout } from './utils/scopePhasesSplitter';

const getSpecialOffersSteps = (specialOffersData: any, premiumService: any) => {
    let s = 0;
    const plans = specialOffersData?.conditionalOffer?.discountedPlans || [];
    const hasConditional = specialOffersData?.conditionalOffer?.isActive !== false && Boolean(specialOffersData?.conditionalOffer?.title || specialOffersData?.conditionalOffer?.description || plans.length > 0);
    // Espejo exacto de showPremiumButton/hasLaunchOffer en SpecialOffers.tsx: si divergen,
    // el número de pasos de la sección deja de cuadrar con lo que se pinta.
    const showPremiumButton = specialOffersData?.launchOffer?.premiumButtonIsActive !== false && Boolean(specialOffersData?.launchOffer?.premiumServiceName && specialOffersData.launchOffer.premiumServiceName.trim().length > 0);
    const hasLaunch = specialOffersData?.launchOffer?.isActive !== false && Boolean(specialOffersData?.launchOffer?.title || specialOffersData?.launchOffer?.description || specialOffersData?.offerFooterText || showPremiumButton);
    const hasLogo = Boolean(specialOffersData?.overlayLogo);

    if (hasConditional) s++;
    if (hasLaunch) s++;
    if (hasLogo) s++;
    
    return s > 0 ? s : 1;
};

// Las paginas de inversion son varias: 'investment' es la primera y
// 'investment-2', 'investment-3'... las siguientes. Cada una lleva su propio
// numero de pasos en la propia seccion (maxSteps), porque pueden tener distinto
// numero de planes.
// Si una fase lleva botones, el bloque de texto se ancla 40px más arriba y hay
// menos sitio. Esto se mira antes de repartir, así que no puede consultar si la
// garantía apuntada sigue activa: en la duda da por hecho que hay botón, que es
// el caso con menos espacio y por tanto el seguro.
const faseTieneBotones = (fase: any): boolean => Boolean(
    (fase?.videoButtonIsActive !== false && fase?.videoButtonText?.trim())
    || (fase?.guaranteeButtonIsActive !== false && fase?.guaranteeText)
    || (fase?.additionalGuarantees ?? []).some((extra: any) => extra?.isActive !== false && extra?.guaranteeText)
);

const esInversion = (id?: string) => id === 'investment' || Boolean(id && id.startsWith('investment-'));


const App: React.FC = () => {
  const [proposalData, setProposalData] = useState<any>(null);
  const [finePrintData, setFinePrintData] = useState<{ totalPages: number, fontSize: number }>({ totalPages: 0, fontSize: 16 });
  // Reparto de cada fase de Trabajos Contemplados en una o varias diapositivas.
  const [scopeLayouts, setScopeLayouts] = useState<ScopePhaseLayout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Virtual Scroll State
  const [currentIndex, setCurrentIndex] = useState(() => {
    const hash = window.location.hash;
    if (hash && hash.startsWith('#page-')) {
      const index = parseInt(hash.replace('#page-', ''), 10);
      return isNaN(index) ? 0 : index;
    }
    return 0;
  });
  const [direction, setDirection] = useState(0); // 1 = forward, -1 = backward
  const [isAnimating, setIsAnimating] = useState(false);

  // Internal Step State
  const [internalStep, setInternalStep] = useState(0);
  // Estado para recordar qué secciones han sido completadas totalmente
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());
  // Estado para bloquear la navegación (ej: Modal abierto en paso 3 de special-offers)
  const [isNavigationBlocked, setNavigationBlocked] = useState(false);
  const [isPrintMode, setIsPrintMode] = useState(false);

  const [slug, setSlug] = useState<string | null>(null);
  const wheelTimeout = useRef<number | null>(null);

  useEffect(() => {
    setSlug(window.location.pathname.substring(1));
  }, []);

  // Vista del Studio (D13): si ya llegaron datos del Studio, y a qué diapositiva pide ir.
  const datosDelStudio = useRef(false);
  const [destinoStudio, setDestinoStudio] = useState<string | null>(null);
  // Cuántas veces ha movido alguien la web (navigate). El Studio solo cambia la pestaña del formulario
  // cuando la web se ha movido por esto, no cuando el borrador quita o añade diapositivas.
  const [navegaciones, setNavegaciones] = useState(0);

  // Fetch Data
  useEffect(() => {
    const fetchProposalData = async () => {
      if (!slug) return;
      try {
        const data = await sanityClient.fetch(PROPOSAL_QUERY, { slug });
        // Dentro del Studio puede haber llegado ya el borrador: lo publicado no lo pisa.
        if (datosDelStudio.current) return;
        if (!data) setError("No se ha encontrado la propuesta solicitada.");
        else setProposalData(data);
      } catch (err) {
        console.error(err);
        if (datosDelStudio.current) return;
        setError("Error de conexión.");
      } finally {
        setLoading(false);
      }
    };
    fetchProposalData();
  }, [slug]);

  // Reparto de Trabajos Contemplados: se mide el contenido real y se decide
  // cuánto encoger y, si aun así no cabe, en cuántas páginas repartirlo.
  useEffect(() => {
    const fases = proposalData?.scopePhases?.phases;
    if (!fases?.length) { setScopeLayouts([]); return; }

    let cancelado = false;
    const calcular = () => {
      if (cancelado) return;
      setScopeLayouts(fases.map((fase: any) => calculateScopePhaseLayout(fase, faseTieneBotones(fase))));
    };

    // Las fuentes cambian la altura del texto: medir antes de que carguen miente.
    if (document.fonts?.ready) document.fonts.ready.then(calcular);
    else calcular();

    return () => { cancelado = true; };
  }, [proposalData]);

  // Dynamic FinePrint Calculation
  useEffect(() => {
    if (proposalData?.payment?.finePrint) {
      // El contenedor real visualmente tiene ~488px de altura (-50px de margen inferior). 
      // Calculamos con 470 para dar un pequeño margen de seguridad y evitar cortes.
      const { totalPages, fontSize } = calculateFinePrintSlides(
        proposalData.payment.finePrint.content,
        proposalData.payment.finePrint.points,
        470 
      );
      setFinePrintData({ totalPages, fontSize });
    }
  }, [proposalData]);

  // Navigation Logic defined BEFORE sections to be used in closure
  // `forzar`: lo pide la Vista del Studio, donde no hay animación que esperar.
  const navigate = (newIndex: number, forzar = false) => {
    if (newIndex < 0) return;
    if (newIndex === currentIndex) return;
    if (isAnimating && !forzar) return;
    if (isNavigationBlocked) return; // Bloqueo si hay modal abierto

    const isMovingForward = newIndex > currentIndex;
    if (sectionsRef.current && newIndex >= sectionsRef.current.length) return;

    setDirection(isMovingForward ? 1 : -1);
    setCurrentIndex(newIndex);
    setNavegaciones(n => n + 1);

    // Recuperamos el ID de la sección actual para marcar como completada
    const currentSection = sectionsRef.current[currentIndex];
    if (isMovingForward && currentSection) {
      if (['mission', 'process', 'special-offers', 'divider-slide', 'payment'].includes(currentSection.id) || esInversion(currentSection.id)) {
        setCompletedSections(prev => new Set(prev).add(currentSection.id));
      }
    }
    // 'contact' es la última página: siempre se abandona hacia atrás → marcarla completada en cualquier dirección
    if (currentSection?.id === 'contact') {
      setCompletedSections(prev => new Set(prev).add('contact'));
    }

    // Determinamos el paso inicial de la NUEVA sección
    const nextSection = sectionsRef.current[newIndex];
    if (nextSection) {
      if (nextSection.id === 'mission') {
        if (completedSections.has('mission')) setInternalStep(2);
        else setInternalStep(isMovingForward ? 0 : 2);
      }
      else if (nextSection.id === 'process') {
        const processStepsCount = proposalData?.process?.steps?.length || 8;
        if (completedSections.has('process')) setInternalStep(processStepsCount);
        else setInternalStep(isMovingForward ? 0 : processStepsCount);
      }
      else if (esInversion(nextSection.id)) {
        const maxSteps = nextSection.maxSteps ?? 6;
        if (completedSections.has(nextSection.id)) setInternalStep(maxSteps);
        else setInternalStep(isMovingForward ? 0 : maxSteps);
      }
      else if (nextSection.id === 'payment') {
        if (completedSections.has('payment')) setInternalStep(1);
        else setInternalStep(isMovingForward ? 0 : 1);
      }
      else if (nextSection.id === 'special-offers') {
        const premiumServices = proposalData?.premiumServices?.services;
        const maxSteps = getSpecialOffersSteps(proposalData?.specialOffers, premiumServices?.[1]);
        if (completedSections.has('special-offers')) setInternalStep(maxSteps);
        else setInternalStep(isMovingForward ? 0 : maxSteps);
      }
      else if (nextSection.id === 'divider-slide') {
        // Sin vídeo no hay nada que revelar, así que la sección no consume pasos.
        const dividerStepsCount = nextSection.maxSteps ?? 1;
        if (completedSections.has('divider-slide')) setInternalStep(dividerStepsCount);
        else setInternalStep(isMovingForward ? 0 : dividerStepsCount);
      }
      else {
        setInternalStep(0);
      }
    }

    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), vistaFinal ? 400 : 1000);
  };

  // Sync index to URL hash
  useEffect(() => {
    window.location.hash = `page-${currentIndex}`;
  }, [currentIndex]);

  const navigateToId = (id: string) => {
    const index = sections.findIndex(s => s.id === id);
    if (index !== -1) navigate(index);
  };

  // Handler manual del botón de imprimir para asegurar la carga *antes* del prompt
  const handleManualPrint = () => {
    setIsPrintMode(true);
    setTimeout(() => {
      window.print();
    }, 500); // 500ms de delay para darle tiempo a React a renderizar todas las páginas de golpe
  };

  // Construct Sections Array dynamically
  const sections = (() => {
    if (!proposalData) return [];
    const d = proposalData;

    const list: any[] = [
      // 0: Hero
      { id: 'hero', comp: <Hero data={d.hero} headerData={d.header} logo={d.logos?.mainLogo} /> },
      // 1: Index
      { id: 'index', comp: <IndexSection data={d.index} onNavigate={(id) => navigateToId(id)} /> }
    ];

    let currentHeaderPage = 3;

    // 2: Situation
    if (d.situation?.isActive !== false) {
      list.push({ id: 'situation', comp: <Situation data={d.situation} />, headerPage: currentHeaderPage++ });
    }
    // 3: Mission
    if (d.mission?.isActive !== false) {
      list.push({ id: 'mission', comp: <Mission data={d.mission} step={internalStep} />, headerPage: currentHeaderPage++ });
    }
    
    // 4: Process (Condicional)
    if (d.process?.isActive !== false) {
      list.push({ id: 'process', comp: <Process data={d.process} guaranteeItem={d.guarantees?.items?.[0]} step={internalStep} />, headerPage: currentHeaderPage++ });
    }

    // 5: Team
    if (d.team?.isActive !== false) {
      list.push({ id: 'team', comp: <Team data={d.team} />, headerPage: currentHeaderPage++ });
    }
    // 6: Testimonials
    if (d.testimonials?.isActive !== false) {
      list.push({ id: 'testimonials', comp: <Testimonials data={d.testimonials} />, headerPage: currentHeaderPage++ });
    }
    // 7: Scope Intro
    if (d.scopeIntro?.isActive !== false) {
      list.push({ id: 'scope', comp: <Scope data={d.scopeIntro} />, headerPage: currentHeaderPage++ });
    }

    // Phases
    if (d.scopePhases?.isActive !== false) {
      (d.scopePhases?.phases || []).forEach((phase: any, i: number) => {
        let phaseGuarantee = d.guarantees?.items?.[i + 1];
        if (phase.selectedGuarantee !== undefined && phase.selectedGuarantee !== null) {
            const idx = Number(phase.selectedGuarantee) - 1;
            if (idx >= 0 && d.guarantees?.items?.[idx]) {
                phaseGuarantee = d.guarantees.items[idx];
            }
        }

        const guaranteesList: any[] = [];
        if (phase.guaranteeButtonIsActive !== false && phase.guaranteeText && phaseGuarantee) {
            guaranteesList.push({ text: phase.guaranteeText, item: phaseGuarantee });
        }

        if (phase.additionalGuarantees && Array.isArray(phase.additionalGuarantees)) {
            phase.additionalGuarantees.forEach((add: any) => {
                if (add.isActive !== false && add.guaranteeText) {
                    let addGuarantee = d.guarantees?.items?.[i + 1];
                    if (add.selectedGuarantee !== undefined && add.selectedGuarantee !== null) {
                        const idx = Number(add.selectedGuarantee) - 1;
                        if (idx >= 0 && d.guarantees?.items?.[idx]) addGuarantee = d.guarantees.items[idx];
                    }
                    if (addGuarantee) guaranteesList.push({ text: add.guaranteeText, item: addGuarantee });
                }
            });
        }

        // Una fase puede ocupar varias páginas. Mientras no se haya medido todavía
        // se pinta entera en una, que es como se veía antes de repartir.
        const layout = scopeLayouts[i];
        const paginas: (number[] | null)[] = layout?.pages?.length ? layout.pages : [null];

        paginas.forEach((indices, p) => {
          list.push({
            // El id de la primera página no cambia, para no romper los enlaces del
            // índice que ya apuntan a `phase-N`.
            id: p === 0 ? `phase-${i + 1}` : `phase-${i + 1}-${p + 1}`,
            comp: <ScopePhases
              data={phase}
              guaranteeItem={phaseGuarantee}
              guaranteesList={guaranteesList}
              subPhases={indices ? indices.map((k) => (phase.subPhases ?? [])[k]) : undefined}
              fontReduction={layout?.fontReduction ?? 0}
              showButtons={p === paginas.length - 1}
            />,
            headerPage: currentHeaderPage++
          });
        });
      });
    }

    // Una pagina por fase de inversion. Si todavia no se ha creado el array de
    // fases, el propio objeto `investment` hace de fase 1 con sus campos heredados,
    // asi que el contenido antiguo sigue viendose igual sin migrar nada.
    const fasesInversion: any[] = (Array.isArray(d.investment?.phases) && d.investment.phases.length > 0)
      ? d.investment.phases
      : (d.investment ? [d.investment] : []);

    if (d.investment?.isActive !== false) {
      fasesInversion.forEach((fase: any, i: number) => {
        if (fase?.isActive === false) return;
        list.push({
          // El id va por la posicion ORIGINAL para que los enlaces del indice no
          // se desvien al desactivar una fase intermedia.
          id: i === 0 ? 'investment' : `investment-${i + 1}`,
          comp: <Investment
            data={{ ...fase, title: d.investment?.title, locationDate: d.investment?.locationDate }}
            step={internalStep}
          />,
          headerPage: currentHeaderPage++,
          maxSteps: (fase?.tableHeaders?.length || 3) * 2
        });
      });
    }

    if (d.specialOffers?.isActive !== false) {
      list.push({
        id: 'special-offers',
        comp: <SpecialOffers
          data={d.specialOffers}
          investmentTitle={d.investment?.title}
          locationDate={d.investment?.locationDate}
          premiumService={d.premiumServices?.services?.[1]}
          step={internalStep}
          setNavigationBlocked={setNavigationBlocked}
          isSectionCompleted={completedSections.has('special-offers')}
        />,
        headerPage: currentHeaderPage++
      });
    }

    if (d.payment?.isActive !== false) {
      list.push({ id: 'payment', comp: <Payment data={d.payment} investmentTitle={d.investment?.title} locationDate={d.investment?.locationDate} step={internalStep} />, headerPage: currentHeaderPage++ });
    }

    // Letra Pequeña Dinámica
    const { totalPages, fontSize: fpFontSize } = finePrintData;
    
    // Solo mostramos si hay datos, y si se han calculado las páginas (totalPages > 0), y si la sección entera no está desactivada, y si el fineprint en sí está activo.
    if (d.payment?.isActive !== false && d.payment?.finePrint?.isActive !== false) {
      if (totalPages > 0) {
        for (let idx = 0; idx < totalPages; idx++) {
          list.push({
            id: idx === 0 ? 'fine-print' : `fine-print-${idx}`,
            comp: (
              <FinePrint 
                data={d.payment?.finePrint} 
                pageIndex={idx} 
                totalPages={totalPages}
                fontSize={fpFontSize}
                investmentTitle={d.investment?.title} 
                locationDate={d.investment?.locationDate} 
              />
            ),
            headerPage: currentHeaderPage++
          });
        }
      } else if (proposalData && finePrintData.totalPages === 0) {
        // Fallback mientras se calcula (loading state visual silencioso) o si no hay letrapequeña
        list.push({ 
          id: 'fine-print', 
          comp: <FinePrint data={d.payment?.finePrint} investmentTitle={d.investment?.title} locationDate={d.investment?.locationDate} />, 
          headerPage: currentHeaderPage++ 
        });
      }
    }

    // El resto de secciones siguen tras la letra pequeña
    // Hay un gap de 1 página (la 18 era el divider en el original si la letra pequeña era 1 página)
    // Mantendremos el divider como una página sin header explícito pero que cuenta.
    const dividerHeaderPage = currentHeaderPage++; 

    if (d.dividerSlide?.isActive !== false) {
      list.push({
        id: 'divider-slide',
        comp: <DividerSlide
          data={d.dividerSlide}
          step={internalStep}
          isSectionCompleted={completedSections.has('divider-slide')}
          setNavigationBlocked={setNavigationBlocked}
        />,
        // El paso interno existe para dejar correr el vídeo. Si no hay vídeo, la
        // imagen y el texto ya se ven al llegar y ese paso sólo sería scroll muerto.
        maxSteps: d.dividerSlide?.video ? 1 : 0
      });
    }

    if (d.guarantees?.isActive !== false) {
      list.push({ id: 'guarantees', comp: <Guarantees data={d.guarantees} />, headerPage: currentHeaderPage++ });
    }

    if (d.premiumServices?.isActive !== false) {
      // El índice `i` es siempre la posición ORIGINAL en Sanity: así los ids (`premium-N`)
      // se mantienen estables aunque se desactive un servicio intermedio.
      // La numeración de página, en cambio, es consecutiva sobre los servicios visibles.
      (d.premiumServices?.services || []).forEach((service: any, i: number) => {
        if (service?.isActive === false) return;
        list.push({
          id: `premium-${i + 1}`,
          comp: <PremiumServices data={service} image={service.image} index={i} />,
          headerPage: currentHeaderPage++
        });
      });
    }

    list.push({ id: 'contact', comp: <Contact data={d.contact} finalLogo={d.logos?.finalLogo} finalLogoVideo={d.logos?.finalLogoVideo} onPrint={handleManualPrint} isSectionCompleted={completedSections.has('contact')} onNavigate={(id) => navigateToId(id)} /> });

    return list;
  })();

  const sectionsRef = useRef(sections);
  sectionsRef.current = sections;

  // Dentro del Studio, si el borrador quita o añade diapositivas antes de la actual, la web se queda en la
  // MISMA diapositiva (por su id), en vez de en la misma posición. Fuera del Studio no se toca nada.
  const clavePaginas = sections.map((s: any) => s.id).join('|');
  const paginaAnterior = useRef<{ clave: string; id: string | null }>({ clave: '', id: null });
  useEffect(() => {
    if (!enStudio) return;
    const ids = clavePaginas ? clavePaginas.split('|') : [];
    const antes = paginaAnterior.current;
    if (antes.clave && antes.clave !== clavePaginas && antes.id) {
      const i = ids.indexOf(antes.id);
      if (i !== -1 && i !== currentIndex) {
        paginaAnterior.current = { clave: clavePaginas, id: antes.id };
        setCurrentIndex(i);
        return;
      }
    }
    paginaAnterior.current = { clave: clavePaginas, id: ids[currentIndex] ?? null };
  }, [clavePaginas, currentIndex]);

  // El Studio pidió ir a una diapositiva. Si hay una animación o un popup abierto, se espera a que acabe
  // y se reintenta; si la diapositiva no existe (sección oculta) o ya se está en ella, no se hace nada.
  useEffect(() => {
    // En la Vista en estado final no hay animación: se salta enseguida, aunque se esté «animando».
    if (!destinoStudio || (isAnimating && !vistaFinal) || isNavigationBlocked) return;
    const i = sectionsRef.current.findIndex((s: any) => s.id === destinoStudio);
    setDestinoStudio(null);
    if (i !== -1 && i !== currentIndex) navigate(i, vistaFinal);
    // navigate cambia en cada render; aquí solo importa cuándo se puede saltar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinoStudio, isAnimating, isNavigationBlocked, sections.length]);


  // Event Listeners
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (isAnimating) return;
      if (Math.abs(e.deltaY) < 30) return;
      if (isNavigationBlocked) return; // Bloquear scroll si modal abierto

      if (wheelTimeout.current) clearTimeout(wheelTimeout.current);

      wheelTimeout.current = window.setTimeout(() => {
        const activeSection = sections[currentIndex];
        const isCompleted = vistaFinal || completedSections.has(activeSection.id);

        if (activeSection.id === 'mission' && !isCompleted) {
          if (e.deltaY > 0) {
            if (internalStep < 2) { setInternalStep(prev => prev + 1); return; }
          } else {
            if (internalStep > 0) { setInternalStep(prev => prev - 1); return; }
          }
        }

        if (activeSection.id === 'process' && !isCompleted) {
          const totalSteps = proposalData?.process?.steps?.length || 8;
          if (e.deltaY > 0) {
            if (internalStep < totalSteps) { setInternalStep(prev => prev + 1); return; }
          } else {
            if (internalStep > 0) { setInternalStep(prev => prev - 1); return; }
          }
        }

        if (esInversion(activeSection.id) && !isCompleted) {
          const maxSteps = activeSection.maxSteps ?? 6;
          if (e.deltaY > 0) {
            if (internalStep < maxSteps) { setInternalStep(prev => prev + 1); return; }
          } else {
            if (internalStep > 0) { setInternalStep(prev => prev - 1); return; }
          }
        }

        if (activeSection.id === 'payment' && !isCompleted) {
          if (e.deltaY > 0) {
            if (internalStep < 1) { setInternalStep(prev => prev + 1); return; }
          } else {
            if (internalStep > 0) { setInternalStep(prev => prev - 1); return; }
          }
        }

        if (activeSection.id === 'special-offers' && !isCompleted) {
          const premiumServices = proposalData?.premiumServices?.services;
          const maxSteps = getSpecialOffersSteps(proposalData?.specialOffers, premiumServices?.[1]);
          if (e.deltaY > 0) {
            if (internalStep < maxSteps) { setInternalStep(prev => prev + 1); return; }
          } else {
            if (internalStep > 0) { setInternalStep(prev => prev - 1); return; }
          }
        }

        if (activeSection.id === 'divider-slide' && !isCompleted) {
          const totalSteps = activeSection.maxSteps ?? 1;
          if (e.deltaY > 0) {
            if (internalStep < totalSteps) { setInternalStep(prev => prev + 1); return; }
          } else {
            if (internalStep > 0) { setInternalStep(prev => prev - 1); return; }
          }
        }

        // Navegación Global Estándar
        if (e.deltaY > 0) navigate(currentIndex + 1);
        else navigate(currentIndex - 1);

      }, 50);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAnimating) return;
      if (isNavigationBlocked) return; // Bloquear teclado también

      const activeSection = sections[currentIndex];
      const isCompleted = vistaFinal || completedSections.has(activeSection.id);

      const handleStep = (maxSteps: number) => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
          if (internalStep < maxSteps) { setInternalStep(prev => prev + 1); return true; }
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
          if (internalStep > 0) { setInternalStep(prev => prev - 1); return true; }
        }
        return false;
      };

      if (activeSection.id === 'mission' && !isCompleted) if (handleStep(2)) return;
      if (activeSection.id === 'process' && !isCompleted) if (handleStep(proposalData?.process?.steps?.length || 8)) return;
      if (esInversion(activeSection.id) && !isCompleted) if (handleStep(activeSection.maxSteps ?? 6)) return;
      if (activeSection.id === 'payment' && !isCompleted) if (handleStep(1)) return;
      if (activeSection.id === 'special-offers' && !isCompleted) {
        const premiumServices = proposalData?.premiumServices?.services;
        if (handleStep(getSpecialOffersSteps(proposalData?.specialOffers, premiumServices?.[1]))) return;
      }
      if (activeSection.id === 'divider-slide' && !isCompleted) if (handleStep(activeSection.maxSteps ?? 1)) return;


      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') navigate(currentIndex + 1);
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') navigate(currentIndex - 1);
    };

    // Touch / Swipe para móvil
    let touchStartY = 0;
    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
    };
    const handleTouchEnd = (e: TouchEvent) => {
      if (isAnimating) return;
      if (isNavigationBlocked) return;
      const deltaY = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(deltaY) < 50) return; // mínimo 50px para considerar swipe

      const activeSection = sections[currentIndex];
      const isCompleted = vistaFinal || completedSections.has(activeSection.id);

      const tryStep = (maxSteps: number): boolean => {
        if (deltaY > 0) { if (internalStep < maxSteps) { setInternalStep(prev => prev + 1); return true; } }
        else { if (internalStep > 0) { setInternalStep(prev => prev - 1); return true; } }
        return false;
      };

      if (activeSection.id === 'mission' && !isCompleted && tryStep(2)) return;
      if (activeSection.id === 'process' && !isCompleted && tryStep(proposalData?.process?.steps?.length || 8)) return;
      if (esInversion(activeSection.id) && !isCompleted && tryStep(activeSection.maxSteps ?? 6)) return;
      if (activeSection.id === 'payment' && !isCompleted && tryStep(1)) return;
      if (activeSection.id === 'special-offers' && !isCompleted) {
        const premiumServices = proposalData?.premiumServices?.services;
        if (tryStep(getSpecialOffersSteps(proposalData?.specialOffers, premiumServices?.[1]))) return;
      }
      if (activeSection.id === 'divider-slide' && !isCompleted && tryStep(activeSection.maxSteps ?? 1)) return;

      if (deltaY > 0) navigate(currentIndex + 1);
      else navigate(currentIndex - 1);
    };

    window.addEventListener('wheel', handleWheel);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [currentIndex, isAnimating, sections, internalStep, proposalData, completedSections, isNavigationBlocked]);

  // Print Mode Handler
  useEffect(() => {
    // Escucha el evento 'beforeprint' y 'afterprint' que dispara el navegador nativamente.
    const handleBeforePrint = () => {
      setIsPrintMode(true);
    };
    const handleAfterPrint = () => {
      setIsPrintMode(false);
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    // Safari fallback (A veces beforeprint puede fallar, dependemos fuertemente del onPrint del Header)
    const mediaQueryList = window.matchMedia('print');
    mediaQueryList.addEventListener('change', (mql) => {
      if (mql.matches) {
        setIsPrintMode(true);
      } else {
        setIsPrintMode(false);
      }
    });

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  // Renders
  if (!slug) return (
    <>
      {/* En el Studio, también la portada se conecta: si no, «Unable to connect» */}
      <CustomCursor />
      <div id="app-container" style={{ width: '1920px', height: '1080px', position: 'relative', overflow: 'hidden' }}>
        <StudioLanding />
      </div>
    </>
  );
  // Dentro del Studio, el borrador llega en vivo y sustituye a lo cargado; la web y el formulario se siguen.
  const vistaEnVivo = enStudio && slug ? (
    <Suspense fallback={null}>
      <VistaEnVivo
        diapositiva={sections[currentIndex]?.id ?? null}
        navegaciones={navegaciones}
        ids={sections.map((s: any) => s.id)}
        onData={(d) => { datosDelStudio.current = true; setProposalData(d); setError(null); setLoading(false); }}
        onIr={setDestinoStudio}
      />
    </Suspense>
  ) : null;

  if (loading) return <>{vistaEnVivo}<div className="h-screen bg-vlanc-bg flex items-center justify-center text-vlanc-primary font-bold tracking-widest uppercase">Cargando...</div></>;
  if (error) return <>{vistaEnVivo}<div className="h-screen bg-vlanc-bg flex items-center justify-center">{error}</div></>;

  const activeSection = sections[currentIndex] || sections[0];

  if (isPrintMode) {
    return (
      <div id="app-container" className="print-container">
        {sections.map((section, index) => {
          // Clone the element to force max step if needed
          const compWithMaxStep = React.isValidElement(section.comp)
            ? React.cloneElement(section.comp, { step: 99, isPrintMode: true } as any)
            : section.comp;

          return (
            <div key={`print-slide-${index}`} style={{ width: '420mm', height: '297mm', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'visible', pageBreakAfter: 'always', pageBreakInside: 'avoid', breakAfter: 'page', breakInside: 'avoid', backgroundColor: '#ffffff', boxSizing: 'border-box' }}>
              <div style={{ flexShrink: 0, width: '1920px', height: '1080px', position: 'relative', zoom: 0.82677165, backgroundColor: '#ffffff', overflow: 'visible' }}>
                {compWithMaxStep}
                {section.headerPage && (
                  <div className="absolute inset-0 z-[999] pointer-events-none">
                    <Header
                      logo={proposalData.logos?.smallLogo}
                      pageNumber={section.headerPage}
                      onNavigate={() => { }}
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <ScrollContext.Provider value={direction}>
      {vistaEnVivo}
      <CustomCursor />
      <div id="app-container" style={{ width: '1920px', height: '1080px', position: 'relative', overflow: 'hidden' }}>
        <div className="relative w-full h-full perspective-[1000px]">
          <AnimatePresence initial={true} custom={direction} mode="popLayout">
            <SectionSlide key={currentIndex} id={activeSection.id} direction={direction}>
              {vistaFinal ? estadoFinal(activeSection.comp) : activeSection.comp}
            </SectionSlide>
          </AnimatePresence>
        </div>
        <div className="absolute right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2 pointer-events-none opacity-20 no-print">
          {sections.map((_, i) => (
            <div key={i} className={`w-1 h-1 rounded-full transition-all ${i === currentIndex ? 'bg-vlanc-primary scale-150' : 'bg-vlanc-black'}`} />
          ))}
        </div>
        {/* Header al final del DOM para que su z-[60] siempre gane sobre el perspective container */}
        {currentIndex > 1 && (
          <Header
            logo={proposalData.logos?.smallLogo}
            pageNumber={activeSection.headerPage}
            onNavigate={navigate}
          />
        )}
      </div>
    </ScrollContext.Provider>
  );
};

export default App;