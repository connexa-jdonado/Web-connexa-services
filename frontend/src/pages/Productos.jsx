import { useEffect, useRef, useState } from 'react';
import { Head } from 'vite-react-ssg';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Image, Link } from '@/lib/next-compat';
import { useLang } from '@/context/LanguageContext';

export default function ProductosClient() {
  const { lang } = useLang();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const ctaRef = useRef(null);
  const wfVideoRef = useRef(null);
  const [wfPlaying, setWfPlaying] = useState(false);
  const fsmImgRef = useRef(null);

  const tr = (es, en) => (lang === 'es' ? es : en);

  useEffect(() => {
    const els = document.querySelectorAll('.fade-up');
    // El HTML prerenderizado muestra el texto (.prod-page sin .prod-anim).
    // Lo que ya está en pantalla queda visible; el resto anima al hacer scroll.
    const vh = window.innerHeight;
    els.forEach((el) => {
      if (el.classList.contains('prod-fsm-image')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) el.classList.add('visible');
    });
    pageRef.current?.classList.add('prod-anim');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.1 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [lang]);

  useEffect(() => {
    const onScroll = () => {
      if (ctaRef.current) ctaRef.current.classList.toggle('visible', window.scrollY > 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const targets = [fsmImgRef.current].filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.style.animation = 'mockupSlideIn 0.75s cubic-bezier(0.22,0.61,0.36,1) forwards';
          io.unobserve(e.target);
        }
      }),
      { threshold: 0.15 }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  // Video de WFBuilder: muestra la portada con botón de play; al hacer clic se reproduce con controles nativos (sin autoplay ni loop).
  const playWfVideo = () => {
    const video = wfVideoRef.current;
    if (!video) return;
    setWfPlaying(true);
    video.controls = true;
    video.play().catch(() => {});
  };

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  return (
    <div className="prod-page" ref={pageRef}>
      <Head>
        <title>Productos: WFBuilder y FSMTool | Connexa Services</title>
        <meta name="description" content="WFBuilder orquesta operaciones de campo con IA sobre cualquier plataforma de field service. FSMTool simplifica la administración masiva de OFS." />
        <meta name="keywords" content="Oracle Field Service, OFSC, Field Service Management, WFBuilder, Workflow Builder, FSMTool, orquestación de operaciones de campo, implementación OFSC" />
      </Head>
      <style>{`
        @keyframes mockupSlideIn {
          from { opacity: 0; transform: translateX(60px); }
          to   { opacity: 1; transform: translateX(0);    }
        }
        @keyframes heroFloat {
          0%, 100% { transform: translateY(0px); }
          50%      { transform: translateY(-12px); }
        }
      `}</style>
      {/* ── HERO ── */}
      <section className="prod-hero prod-hero-section">
        <div className="container prod-hero-inner" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="prod-hero-text" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: '58%' }}>
          <nav className="breadcrumb" aria-label={tr('Ruta de navegación', 'Breadcrumb')}>
            <Link href="/">{tr('Inicio', 'Home')}</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-cur" aria-current="page">{tr('Productos', 'Products')}</span>
          </nav>
          <div className="page-hero-eyebrow">
            <div className="page-hero-eyebrow-dot"></div>
            <span>{tr('Soluciones propias · Desarrolladas por Connexa', 'Proprietary Solutions · Built by Connexa')}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            <h1 className="page-hero-h1" style={{ margin: 0 }} dangerouslySetInnerHTML={{ __html: tr('Orquesta y controla<br/>tus <em>operaciones de campo</em>', 'Orchestrate and control<br/>your <em>field operations</em>') }} />
          </div>
          <div className="prod-hero-logos" style={{ display: 'flex', alignItems: 'center', gap: '14px', margin: '24px 0' }}>
            <Image src="/assets/OFSC-hq.png" alt="Oracle Field Service" width={44} height={44} sizes="44px" style={{ borderRadius: '10px', flexShrink: 0 }} />
            <img src="/assets/zinier-hq.webp" alt={tr('Logo de Zinier', 'Zinier logo')} width={44} height={44} style={{ borderRadius: '10px', flexShrink: 0, background: '#fff' }} />
          </div>
          <p className="page-hero-sub">{tr('WFBuilder orquesta procesos, sistemas y agentes de IA en toda tu operación de campo, sobre tu plataforma de field service y el resto de tus sistemas. FSMTool simplifica la administración masiva de OFS.', 'WFBuilder orchestrates processes, systems and AI agents across your field operation, on top of your field service platform and the rest of your systems. FSMTool simplifies bulk OFS administration.')}</p>
          <div className="prod-hero-ctas" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '28px' }}>
            <RouterLink to="/servicios#contacto" className="btn-primary">{tr('Agendar demo', 'Schedule demo')}</RouterLink>
            <a href="#prod-workflow" className="btn-ghost" onClick={(e) => { e.preventDefault(); scrollTo('prod-workflow'); }}>{tr('Ver productos', 'View products')}</a>
          </div>
          </div>
          <div className="prod-hero-svg" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="420" height="320" viewBox="0 0 420 320" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ overflow: 'visible' }}>
              <g style={{ animation: 'heroFloat 3.5s ease-in-out infinite', filter: 'drop-shadow(0 0 18px #71B136)' }}>
                <rect x="20" y="20" width="175" height="115" rx="14" fill="#1e3a5f" stroke="#71B136" strokeWidth="1"/>
                <svg x="32" y="30" width="32" height="28" viewBox="0 0 28 24" fill="none">
                  <path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/>
                  <path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/>
                  <path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/>
                </svg>
                <text x="32" y="100" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="15" fontWeight="700" fill="white">WFBuilder</text>
              </g>
              <g style={{ animation: 'heroFloat 3.5s ease-in-out 1.2s infinite', filter: 'drop-shadow(0 0 18px #71B136)' }}>
                <rect x="225" y="185" width="165" height="115" rx="14" fill="#1e3a5f" stroke="#71B136" strokeWidth="1"/>
                <svg x="237" y="197" width="32" height="28" viewBox="0 0 28 24" fill="none">
                  <path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/>
                  <path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/>
                  <path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/>
                </svg>
                <text x="237" y="265" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="15" fontWeight="700" fill="white">FSMTool</text>
              </g>
            </svg>
          </div>
        </div>
      </section>

      <style>{`
        /* Reveal: el texto y el video de WFBuilder se ven antes de hidratar; la captura de FSMTool no cambia */
        .prod-page:not(.prod-anim) .fade-up:not(.prod-fsm-image) { opacity: 1; transform: none; }

        /* Contraste AA sobre el fondo gris del bloque WFBuilder */
        #prod-workflow .showcase-desc,
        #prod-workflow .benefit-desc { color: var(--text-body); }

        /* Botón de play centrado sobre la portada del video de WFBuilder */
        .prod-wfb-video-wrap { position: relative; }
        .prod-wfb-play {
          position: absolute; top: 50%; left: 50%;
          width: 76px; height: 76px; margin: -38px 0 0 -38px;
          display: flex; align-items: center; justify-content: center;
          border: 3px solid #fff; border-radius: 50%;
          background: var(--accent); color: var(--primary);
          box-shadow: 0 8px 24px rgba(23,37,84,0.28);
          cursor: pointer; padding: 0;
          transition: transform 0.2s ease-out, box-shadow 0.2s ease-out;
        }
        .prod-wfb-play svg { margin-left: 4px; }
        .prod-wfb-play:hover { transform: scale(1.06); }
        .prod-wfb-play:focus-visible { outline: 3px solid var(--primary); outline-offset: 4px; transform: scale(1.06); }
        @media (prefers-reduced-motion: reduce) {
          .prod-wfb-play { transition: none; }
          .prod-wfb-play:hover, .prod-wfb-play:focus-visible { transform: none; }
        }

        /* Hover y foco de los CTA de producto (mismo aspecto que el hover anterior) */
        .prod-ctas .btn-primary,
        .prod-ctas .btn-secondary { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .prod-ctas .btn-primary:hover,
        .prod-ctas .btn-primary:focus-visible { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(23,37,84,0.28); }
        .prod-ctas .btn-secondary:hover,
        .prod-ctas .btn-secondary:focus-visible { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(23,37,84,0.18); }

        @media (prefers-reduced-motion: reduce) {
          .prod-page .fade-up:not(.prod-fsm-image) { opacity: 1; transform: none; transition: none; }
          .prod-hero-svg g { animation: none !important; }
        }

        @media (max-width: 1024px) {
          .prod-hero-svg  { display: none !important; }
          .prod-hero-text { max-width: 100% !important; }

          .prod-wfb-layout   { flex-direction: column !important; direction: ltr !important; }
          .prod-wfb-text     { display: contents !important; }
          .prod-wfb-layout .showcase-name    { order: 1 !important; }
          .prod-wfb-layout .showcase-tagline { order: 2 !important; }
          .prod-wfb-image    { order: 3 !important; max-width: 100% !important; margin-left: 0 !important; margin-top: 16px !important; }
          .prod-wfb-layout .showcase-desc    { order: 4 !important; margin-top: 16px !important; }
          .prod-wfb-layout .benefits-list    { order: 5 !important; }
          .prod-wfb-layout .showcase-ctas    { order: 6 !important; }

          .prod-fsm-layout   { flex-direction: column !important; }
          .prod-fsm-text     { display: contents !important; }
          .prod-fsm-layout .showcase-name    { order: 1 !important; }
          .prod-fsm-layout .showcase-tagline { order: 2 !important; }
          .prod-fsm-image    { order: 3 !important; max-width: 100% !important; margin-left: 0 !important; margin-top: 16px !important; }
          .prod-fsm-layout .showcase-desc    { order: 4 !important; margin-top: 16px !important; }
          .prod-fsm-layout .benefits-list    { order: 5 !important; }
          .prod-fsm-layout .showcase-ctas    { order: 6 !important; }
        }

        @media (max-width: 768px) {
          .prod-hero-svg     { display: none !important; }
          .prod-hero-section { padding-bottom: 24px !important; }

          .prod-wfb-layout   { flex-direction: column !important; padding: 48px 20px !important; }
          .prod-wfb-text     { display: contents !important; }
          .prod-wfb-layout .showcase-name    { order: 1 !important; }
          .prod-wfb-layout .showcase-tagline { order: 2 !important; }
          .prod-wfb-image    { order: 3 !important; max-width: 100% !important; margin-left: 0 !important; margin-top: 16px !important; }
          .prod-wfb-layout .showcase-desc    { order: 4 !important; margin-top: 16px !important; }
          .prod-wfb-layout .benefits-list    { order: 5 !important; }
          .prod-wfb-layout .showcase-ctas    { order: 6 !important; }

          .prod-fsm-layout   { flex-direction: column !important; padding: 48px 20px !important; }
          .prod-fsm-text     { display: contents !important; }
          .prod-fsm-layout .showcase-name    { order: 1 !important; }
          .prod-fsm-layout .showcase-tagline { order: 2 !important; }
          .prod-fsm-image    { order: 3 !important; max-width: 100% !important; margin-left: 0 !important; margin-top: 16px !important; }
          .prod-fsm-layout .showcase-desc    { order: 4 !important; margin-top: 16px !important; }
          .prod-fsm-layout .benefits-list    { order: 5 !important; }
          .prod-fsm-layout .showcase-ctas    { order: 6 !important; }
        }
      `}</style>

      {/* ── WORKFLOW BUILDER SHOWCASE (FIRST) ── */}
      <div className="showcase alt" id="prod-workflow">
        <div className="container" style={{ maxWidth: '100%', width: '100%' }}>
          <div className="showcase-grid mirror prod-wfb-layout" style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: '0', padding: '48px 64px', marginTop: '40px' }}>
            <div className="fade-up d2 prod-wfb-image" style={{ maxWidth: '55%', marginLeft: '40px' }}>
              <div className="browser-frame">
                <div className="browser-toolbar">
                  <div className="browser-dots"><span></span><span></span><span></span></div>
                  <div className="browser-address">newwfbuilder.fsmtool.com/workflows</div>
                </div>
                <div className="prod-wfb-video-wrap">
                  <video
                    ref={wfVideoRef}
                    src="/assets/wfbuilder-video.mp4"
                    poster="/assets/wfbuilder-video-poster.webp"
                    playsInline
                    preload="none"
                    width={1920}
                    height={1080}
                    aria-label={tr('Cómo funciona WFBuilder: desde un pedido en lenguaje natural al asistente hasta la automatización funcionando en vivo', 'How WFBuilder works: from a natural-language request to the assistant through to the automation running live')}
                    style={{ width: '100%', height: 'auto', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block', borderRadius: '12px', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }}
                  />
                  {!wfPlaying && (
                    <button
                      type="button"
                      className="prod-wfb-play"
                      onClick={playWfVideo}
                      aria-label={tr('Reproducir video: cómo funciona WFBuilder', 'Play video: how WFBuilder works')}
                    >
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="showcase-text prod-wfb-text" style={{ alignSelf: 'flex-start', paddingTop: '0', flex: 1 }}>
              <h2 className="showcase-name fade-up d1" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>WFBuilder <span style={{color:'#172554', fontSize:'0.7em', fontWeight:700, display:'inline-flex', alignItems:'center', gap:'4px'}}>
                <svg width="58" height="54" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/><path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/></svg> AI</span></h2>
              <p className="showcase-tagline fade-up d2">{tr('Automatiza y gestiona toda tu operación de campo desde un solo lugar', 'Automate and manage your entire field operation from one place')}</p>
              <p className="showcase-desc fade-up d2">{tr('WFBuilder es la plataforma para automatizar y gestionar tu operación de campo. Se conecta con tu plataforma de field service y con el resto de tus sistemas, actúa como middleware entre ellos y suma agentes de IA que vigilan la operación y actúan ante cada evento.', 'WFBuilder is the platform to automate and manage your field operation. It connects to your field service platform and the rest of your systems, acts as middleware between them, and adds AI agents that watch over the operation and act on every event.')}</p>
              <div className="benefits-list fade-up d3" role="list">
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div>
                  <div><div className="benefit-title">{tr('Cualquier evento inicia un proceso', 'Any event can start a process')}</div><div className="benefit-desc">{tr('Webhooks, horarios, eventos de tu field service, ejecución manual o un mensaje en Teams, WhatsApp o Slack.', 'Webhooks, schedules, field service events, manual runs or a message in Teams, WhatsApp or Slack.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg></div>
                  <div><div className="benefit-title">{tr('Workflows y orquestaciones visuales', 'Visual workflows and orchestrations')}</div><div className="benefit-desc">{tr('Combina acciones sobre tu field service, lógica, APIs, bases de datos, notificaciones e IA en un editor visual; encadena workflows en orquestaciones y pruébalos antes de publicar.', 'Combine field service actions, logic, APIs, databases, notifications and AI in a visual editor; chain workflows into orchestrations and test them before publishing.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1"/><path d="M7 12H4"/><path d="M20 12h-3"/><path d="M12 7V4"/><path d="M12 20v-3"/></svg></div>
                  <div><div className="benefit-title">{tr('Asistente y agentes de IA que construyen y operan contigo', 'An AI assistant and agents that build and operate with you')}</div><div className="benefit-desc">{tr('Describe en lenguaje natural lo que necesitas y el asistente crea el disparador, el workflow y la orquestación. Los agentes de IA actúan solo con los permisos que les asignas.', 'Describe what you need in plain language and the assistant creates the trigger, the workflow and the orchestration. AI agents act only within the permissions you grant.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
                  <div><div className="benefit-title">{tr('Control y gobierno de punta a punta', 'End-to-end control and governance')}</div><div className="benefit-desc">{tr('Ejecuciones individuales o masivas con historial, dashboards de consumo y KPIs, auditoría, roles y aprobación de cambios.', 'Single or bulk runs with full history, usage and KPI dashboards, auditing, roles and change approval.')}</div></div>
                </div>
              </div>
              <div className="showcase-ctas prod-ctas fade-up d4">
                <Link href="/productos/workflow-builder" className="btn-primary">
                  {tr('Conocer WFBuilder', 'Explore WFBuilder')}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
                </Link>
                <Link href="/productos/workflow-builder#demo" className="btn-secondary">{tr('Agendar demo', 'Schedule demo')}</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── FSMTOOL SHOWCASE (SECOND) ── */}
      <div className="showcase" id="prod-fsmtool">
        <div className="container" style={{ maxWidth: '100%', width: '100%' }}>
          <div className="showcase-grid prod-fsm-layout" style={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: '0', padding: '48px 64px', marginTop: '40px' }}>
            <div className="showcase-text prod-fsm-text" style={{ alignSelf: 'flex-start', paddingTop: '0', flex: 1 }}>
              <h2 className="showcase-name fade-up d1" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>FSMTool <span style={{color:'#172554', fontSize:'0.7em', fontWeight:700, display:'inline-flex', alignItems:'center', gap:'4px'}}><svg width="28" height="24" viewBox="0 0 28 24" fill="none" aria-hidden="true"><path d="M16 1.5l.9 3.2 3.2.9-3.2.9L16 9.7l-.9-3.2-3.2-.9 3.2-.9z" fill="#71B136" stroke="#71B136" strokeWidth="0.4" strokeLinejoin="round"/><path d="M7 7l.6 2.2 2.2.6-2.2.6L7 12.6l-.6-2.2-2.2-.6 2.2-.6z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.65"/><path d="M21 14l.5 1.6 1.6.5-1.6.5L21 18.2l-.5-1.6-1.6-.5 1.6-.5z" fill="#71B136" stroke="#71B136" strokeWidth="0.3" strokeLinejoin="round" opacity="0.45"/></svg> AI</span></h2>
              <p className="showcase-tagline fade-up d2">{tr('Operaciones masivas en OFS, sin complejidad', 'Bulk OFS operations, without complexity')}</p>
              <p className="showcase-desc fade-up d2">{tr('FSMTool es una suite de administración y monitoreo de operaciones construida nativamente sobre Oracle Field Service Cloud. Permite a los equipos de operaciones ejecutar acciones masivas, visualizar el estado en tiempo real y automatizar los procesos del día a día.', 'FSMTool is an operations administration and monitoring suite built natively on Oracle Field Service Cloud. It lets operations teams execute bulk actions, visualize status in real time, and automate day-to-day processes.')}</p>
              <div className="benefits-list fade-up d3" role="list">
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1"/><path d="M7 12H4"/><path d="M20 12h-3"/><path d="M12 7V4"/><path d="M12 20v-3"/></svg></div>
                  <div><div className="benefit-title">{tr('Agente de IA integrado', 'Integrated AI agent')}</div><div className="benefit-desc">{tr('Agente de IA para crear y optimizar tus operaciones automáticamente.', 'AI agent to create and optimize your operations automatically.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><polyline points="7 14 10 10 13 12 17 7"/></svg></div>
                  <div><div className="benefit-title">{tr('Dashboard inteligente con IA', 'Intelligent AI dashboard')}</div><div className="benefit-desc">{tr('Agente de IA para automatizar la gestión masiva de tu operación.', 'AI agent to automate bulk management of your operation.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg></div>
                  <div><div className="benefit-title">{tr('Eficiencia operacional ×3', 'Operational efficiency ×3')}</div><div className="benefit-desc">{tr('Ejecuta acciones sobre miles de órdenes en segundos.','Execute actions on thousands of orders in seconds.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></div>
                  <div><div className="benefit-title">{tr('Visibilidad en tiempo real', 'Real-time visibility')}</div><div className="benefit-desc">{tr('Dashboard operacional con KPIs y alertas automáticas.', 'Operational dashboard with KPIs and automatic alerts.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></div>
                  <div><div className="benefit-title">{tr('Sin riesgo de errores', 'No risk of errors')}</div><div className="benefit-desc">{tr('Validaciones integradas antes de cada acción masiva.', 'Integrated validations before every bulk action.')}</div></div>
                </div>
                <div className="benefit-row" role="listitem">
                  <div className="benefit-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg></div>
                  <div><div className="benefit-title">{tr('Reportería exportable', 'Exportable reporting')}</div><div className="benefit-desc">{tr('Exporta cualquier vista a Excel o PDF con un clic.','Export any view to Excel or PDF with one click.')}</div></div>
                </div>
              </div>
              <div className="showcase-ctas prod-ctas fade-up d4">
                <Link href="/productos/fsmtool" className="btn-primary">
                  {tr('Conocer FSMTool', 'Explore FSMTool')}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>
                </Link>
                <Link href="/productos/fsmtool#demo" className="btn-secondary">{tr('Agendar demo', 'Schedule demo')}</Link>
              </div>
            </div>
            <div className="fade-up d2 prod-fsm-image" style={{ maxWidth: '55%', marginLeft: '40px' }}>
              <div className="browser-frame" ref={fsmImgRef} style={{ opacity: 0 }}>
                <div className="browser-toolbar">
                  <div className="browser-dots"><span></span><span></span><span></span></div>
                  <div className="browser-address">app.connexaservices.com/fsmtool</div>
                </div>
                <img src="/assets/fsmtool-home.png" style={{ width: '100%', display: 'block', borderRadius: '12px', borderBottomLeftRadius: '12px', borderBottomRightRadius: '12px' }} alt="FSMTool dashboard" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CTA ── */}
      <section id="contacto" className="prod-cta">
        <div className="container prod-cta-inner">
          <span className="section-label">{tr('Demo en vivo', 'Live demo')}</span>
          <h2 className="cta-headline" dangerouslySetInnerHTML={{ __html: tr('¿Quieres ver WFBuilder y FSMTool<br/><em>en acción</em>?', 'Want to see WFBuilder and FSMTool<br/><em>in action</em>?') }} />
          <p className="cta-sub">{tr('Agenda una demo personalizada con nuestro equipo.', 'Schedule a personalized demo with our team.')}</p>
          <div className="cta-btns">
            <Link to="/servicios#contacto" className="btn-primary cta-btn-lg">{tr('Agendar demo', 'Schedule demo')}</Link>
          </div>
        </div>
      </section>

      <button ref={ctaRef} className="cta-flotante" onClick={() => navigate('/servicios#contacto')}>
        {tr('AGENDAR DEMO', 'SCHEDULE DEMO')}
      </button>
    </div>
  );
}
