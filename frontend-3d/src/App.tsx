import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import { copy, type Lang } from "./content";
import { SectionPanel, SiteInspectorModal, type InspectSite } from "./Hud";
import { LAST_STOP, STOPS, STOP_INDEX, type FocusId, type WorldId } from "./stops";
import { createWorld, type WorldApi } from "./world/engine";
import { createSanAndreasWorld } from "./world/sa/engine";
import logoMark from "./assets/logo-mark.png";

const initialWorld = (): WorldId => {
  try {
    const param = new URLSearchParams(window.location.search).get("world");
    if (param === "sa" || param === "prague") return param;
    const saved = localStorage.getItem("aw-world");
    if (saved === "sa" || saved === "prague") return saved;
  } catch {
    /* ignore */
  }
  return "prague";
};

const initialLang = (): Lang => {
  try {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "cs" || param === "en") return param;
    const saved = localStorage.getItem("aw-lang");
    if (saved === "cs" || saved === "en") return saved;
  } catch {
    /* ignore */
  }
  const n = (navigator.language || "en").toLowerCase();
  return n.startsWith("cs") || n.startsWith("sk") ? "cs" : "en";
};

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [world, setWorld] = useState<WorldId>(initialWorld);
  const [stopIdx, setStopIdx] = useState(0);
  const [focus, setFocusState] = useState<FocusId | null>(null);
  const [autoPlay, setAutoPlay] = useState(false);
  const [menu, setMenu] = useState(false);
  const [explore, setExplore] = useState(false);
  const [inspect, setInspect] = useState<InspectSite>(null);
  const [webgl, setWebgl] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<WorldApi | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const stopIdxRef = useRef(0);
  const autoPlayRef = useRef(false);
  const focusRef = useRef<FocusId | null>(null);
  const exploreRef = useRef(false);

  const t = copy[lang];
  const currentStop = STOPS[stopIdx];
  const zoneLabel = world === "sa" ? currentStop.saZone[lang] : currentStop.zone[lang];

  const setFocus = useCallback((f: FocusId | null) => {
    focusRef.current = f;
    setFocusState(f);
    worldRef.current?.setFocus(f);
  }, []);

  /* ---------- mount active 3D world (Neo-Prague OR GTA San Andreas) cleanly at current scroll position! */
  useEffect(() => {
    document.documentElement.dataset.world = world;
    try {
      localStorage.setItem("aw-world", world);
      const url = new URL(window.location.href);
      url.searchParams.set("world", world);
      window.history.replaceState({}, "", url.toString());
    } catch {
      /* ignore */
    }

    if (!canvasRef.current) return;
    let introTween: gsap.core.Tween | null = null;
    try {
      const api = world === "sa" ? createSanAndreasWorld(canvasRef.current) : createWorld(canvasRef.current);
      worldRef.current = api;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(1, Math.max(0, window.scrollY / max));
      api.setProgress(frac * LAST_STOP);
      api.setExplore(exploreRef.current);
      if (focusRef.current) api.setFocus(focusRef.current);

      if (frac > 0.04) {
        api.state.intro = 1;
      } else {
        introTween = gsap.to(api.state, {
          intro: 1,
          duration: 1.9,
          ease: "power2.out",
        });
      }
    } catch (e) {
      console.warn("WebGL unavailable", e);
      setWebgl(false);
    }
    return () => {
      introTween?.kill();
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, [world]);

  /* ---------- sync explore mode */
  useEffect(() => {
    exploreRef.current = explore;
    worldRef.current?.setExplore(explore);
  }, [explore]);

  /* ---------- sync autoPlay ref */
  useEffect(() => {
    autoPlayRef.current = autoPlay;
  }, [autoPlay]);

  /* ---------- navigate smoothly to any of the 6 sections */
  const goTo = useCallback(
    (index: number, keepAuto = false) => {
      const clamped = Math.max(0, Math.min(LAST_STOP, index));
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const targetY = (clamped / LAST_STOP) * maxScroll;
      setMenu(false);
      if (!keepAuto) setAutoPlay(false);
      setFocus(null);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, {
          duration: 1.55,
          easing: (x) => 1 - Math.pow(1 - x, 4),
        });
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    [setFocus]
  );

  /* ---------- toggle Auto Tour (cinematic autopilot through the whole 3D world) */
  const toggleAutoTour = useCallback(() => {
    setAutoPlay((prev) => {
      if (prev) return false;
      setFocus(null);
      // If already at Contact (the finale), rewind smoothly to Hero first!
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (window.scrollY > maxScroll * 0.94) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
        stopIdxRef.current = 0;
        setStopIdx(0);
      }
      return true;
    });
  }, [setFocus]);

  /* ---------- smooth scroll track + cinematic Auto Tour cruise engine */
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, touchMultiplier: 1.3 });
    lenisRef.current = lenis;

    let lastTickMs = performance.now();
    let janaAutoSwitched = false;

    const syncScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(1, Math.max(0, window.scrollY / max));
      const p = frac * LAST_STOP;
      worldRef.current?.setProgress(p);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${frac})`;
      }
      const nearest = Math.round(p);
      if (nearest !== stopIdxRef.current) {
        stopIdxRef.current = nearest;
        setStopIdx(nearest);
        // Clear any previous section's manual sub-focus when scrolling into a new section
        if (focusRef.current) {
          focusRef.current = null;
          setFocusState(null);
          worldRef.current?.setFocus(null);
        }
        janaAutoSwitched = false;
      }
    };

    const tick = (time: number) => {
      lenis.raf(time * 1000);
      const now = performance.now();
      const dt = Math.min((now - lastTickMs) / 1000, 0.06);
      lastTickMs = now;

      // Autopilot cruise: smoothly glides between sections and gently slows down at each landmark!
      if (autoPlayRef.current) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const curFrac = Math.min(1, Math.max(0, window.scrollY / max));
        const p = curFrac * LAST_STOP;
        const distToStop = Math.abs(p - Math.round(p));

        // Cruise faster across open river/bridge/spire stretches, slow gently at each section stop to admire & read
        const speedStopsPerSec = distToStop < 0.14 ? 0.075 : 0.24;
        const nextP = p + speedStopsPerSec * dt;

        // While cruising gently through Section 02 (Projects), briefly swing from Kateřina -> Jana automatically!
        if (Math.round(p) === STOP_INDEX.projects) {
          if (p > STOP_INDEX.projects + 0.01 && !janaAutoSwitched) {
            janaAutoSwitched = true;
            focusRef.current = "proj-jana";
            setFocusState("proj-jana");
            worldRef.current?.setFocus("proj-jana");
          } else if (p > STOP_INDEX.projects + 0.16 && focusRef.current === "proj-jana") {
            focusRef.current = null;
            setFocusState(null);
            worldRef.current?.setFocus(null);
          }
        }

        if (nextP >= LAST_STOP) {
          window.scrollTo(0, max);
          setAutoPlay(false);
        } else {
          window.scrollTo(0, (nextP / LAST_STOP) * max);
        }
      }

      syncScroll();
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    window.addEventListener("scroll", syncScroll, { passive: true });

    // Any manual wheel or touch gesture yields Auto Tour immediately back to the user!
    const onUserInterrupt = () => {
      if (autoPlayRef.current) setAutoPlay(false);
    };
    window.addEventListener("wheel", onUserInterrupt, { passive: true });
    window.addEventListener("touchstart", onUserInterrupt, { passive: true });

    syncScroll();

    return () => {
      window.removeEventListener("scroll", syncScroll);
      window.removeEventListener("wheel", onUserInterrupt);
      window.removeEventListener("touchstart", onUserInterrupt);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  /* ---------- keyboard controls (arrows, Space for Auto Tour, H for Pure 3D) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape") {
        if (inspect) setInspect(null);
        else if (menu) setMenu(false);
        else if (explore) setExplore(false);
        else if (autoPlayRef.current) setAutoPlay(false);
        return;
      }
      if (inspect) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        goTo(stopIdxRef.current + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goTo(stopIdxRef.current - 1);
      } else if (e.key === " ") {
        e.preventDefault();
        toggleAutoTour();
      } else if (e.key.toLowerCase() === "h") {
        setExplore((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, toggleAutoTour, inspect, menu, explore]);

  /* ---------- pause scroll & Auto Tour when full-site inspector modal opens */
  useEffect(() => {
    if (inspect) {
      setAutoPlay(false);
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [inspect]);

  /* ---------- language persistence */
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === "cs"
        ? "Alfons Walker 3D – Neo-Praha · Weby na míru, IT & AI konzultace"
        : "Alfons Walker 3D – Neo-Prague · Custom Websites, IT & AI Consulting";
    try {
      localStorage.setItem("aw-lang", lang);
    } catch {
      /* ignore */
    }
  }, [lang]);

  const navItems: { id: typeof STOPS[number]["id"]; label: string; num: string }[] = [
    { id: "services", label: t.nav.services, num: "01" },
    { id: "projects", label: t.nav.projects, num: "02" },
    { id: "process", label: t.nav.process, num: "03" },
    { id: "about", label: t.nav.about, num: "04" },
    { id: "contact", label: t.nav.contact, num: "05" },
  ];

  return (
    <>
      {/* Fullscreen 3D World Canvas */}
      <canvas ref={canvasRef} className={`stage ${webgl ? "" : "off"}`} aria-hidden="true" />
      {!webgl && <div className="stage-fallback" aria-hidden="true" />}
      <div className={`vignette ${explore ? "light" : ""}`} aria-hidden="true" />

      {/* Top Scroll Progress Hairline */}
      <div className="top-progress" ref={progressBarRef} aria-hidden="true" />

      {/* Crisp Square Architectural Header (matching main site's all-square tech DNA) */}
      <header className="sq-header">
        <div className="sq-header-bar">
          <button type="button" className="sq-brand" onClick={() => goTo(0)} aria-label="Alfons Walker">
            <img src={logoMark} alt="" />
            <div>
              <strong>Alfons Walker</strong>
              <span>{world === "sa" ? "LOS SANTOS · SA" : "PRAGUE · 3D WORLD"}</span>
            </div>
          </button>

          <nav className="sq-nav" aria-label="Sections">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={currentStop.id === item.id ? "on" : ""}
                onClick={() => goTo(STOP_INDEX[item.id])}
              >
                <small>{item.num}</small>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="sq-head-right">
            <div className="sq-world-switch" role="group" aria-label="3D World">
              <button type="button" className={world === "prague" ? "on" : ""} onClick={() => setWorld("prague")} aria-pressed={world === "prague"}>
                Prague
              </button>
              <button type="button" className={world === "sa" ? "on" : ""} onClick={() => setWorld("sa")} aria-pressed={world === "sa"}>
                GTA SA
              </button>
            </div>

            <button
              type="button"
              className={`sq-ctrl sq-ctrl-auto ${autoPlay ? "on" : ""}`}
              onClick={toggleAutoTour}
              title={lang === "cs" ? "Automatický průlet světem (Mezerník)" : "Auto-pilot tour through the world (Space)"}
            >
              <span className={`auto-ico ${autoPlay ? "playing" : ""}`} aria-hidden="true" />
              <span>{autoPlay ? (lang === "cs" ? "Pozastavit" : "Pause Auto") : lang === "cs" ? "Auto prohlídka" : "Auto Tour"}</span>
            </button>

            <button
              type="button"
              className={`sq-ctrl ${explore ? "on" : ""}`}
              onClick={() => setExplore((v) => !v)}
              title={lang === "cs" ? "Čistý 3D výhled (H)" : "Pure 3D view (H)"}
            >
              <span>{explore ? (lang === "cs" ? "Zobrazit UI" : "Show UI") : lang === "cs" ? "3D Výhled" : "Pure 3D"}</span>
            </button>

            <a href={lang === "en" ? "/en" : "/"} className="sq-ctrl sq-ctrl-classic">
              <span>← {lang === "cs" ? "Klasický web" : "Classic"}</span>
            </a>

            <div className="sq-lang" role="group" aria-label="Language">
              <button type="button" className={lang === "cs" ? "on" : ""} onClick={() => setLang("cs")} aria-pressed={lang === "cs"}>
                CS
              </button>
              <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>
                EN
              </button>
            </div>

            <button
              type="button"
              className={`sq-burger ${menu ? "open" : ""}`}
              onClick={() => setMenu((m) => !m)}
              aria-label="Menu"
              aria-expanded={menu}
            >
              <i />
              <i />
            </button>
          </div>
        </div>
      </header>

      {/* Square Mobile Drawer */}
      <div className={`sq-mobile-menu ${menu ? "open" : ""}`} aria-hidden={!menu}>
        <button type="button" onClick={() => goTo(0)}>
          <small>00</small>
          <span>{lang === "cs" ? "Úvod" : "Intro"}</span>
        </button>
        {navItems.map((item) => (
          <button key={item.id} type="button" onClick={() => goTo(STOP_INDEX[item.id])}>
            <small>{item.num}</small>
            <span>{item.label}</span>
          </button>
        ))}
        <button type="button" className="sq-mobile-auto" onClick={() => { setMenu(false); toggleAutoTour(); }}>
          {autoPlay ? (lang === "cs" ? "⏸ Pozastavit Auto prohlídku" : "⏸ Pause Auto Tour") : lang === "cs" ? "▶ Spustit Auto prohlídku" : "▶ Start Auto Tour"}
        </button>
        <a href={lang === "en" ? "/en" : "/"} className="sq-mobile-classic">
          ← {lang === "cs" ? "Zpět na klasický web" : "Back to classic site"}
        </a>
      </div>

      {/* Fixed Square Section Panel Overlay */}
      <div className={`hud-layer ${explore ? "is-hidden" : ""}`}>
        <SectionPanel
          stopId={currentStop.id}
          world={world}
          lang={lang}
          focus={focus}
          setFocus={setFocus}
          goTo={goTo}
          onInspect={setInspect}
          onStartAuto={toggleAutoTour}
          autoPlay={autoPlay}
        />
      </div>

      {/* Crisp Square Right-Edge Section Rail (00–05 matching main sidebar rhythm) */}
      <aside className="sq-rail" aria-label="Sections">
        {STOPS.map((s, i) => {
          const z = world === "sa" ? s.saZone[lang] : s.zone[lang];
          return (
            <button
              key={s.id}
              type="button"
              className={`sq-rail-item ${i === stopIdx ? "on" : i < stopIdx ? "passed" : ""}`}
              onClick={() => goTo(i)}
              aria-label={z}
              title={`${s.num} · ${z}`}
            >
              <span className="sq-rail-tip">{z}</span>
              <small>{s.num}</small>
              <i />
            </button>
          );
        })}
      </aside>

      {/* Square Architectural Bottom Telemetry & Controls */}
      <footer className="sq-bar">
        <div className="sq-telemetry">
          <span className="sq-t-city">{world === "sa" ? "LOS SANTOS // SAN ANDREAS" : "NEO-PRAGUE // VLTAVA"}</span>
          <i className="sq-sep" />
          <span className="sq-t-zone">{zoneLabel}</span>
          <i className="sq-sep hide-sm" />
          <span className="sq-t-stat hide-sm">
            {currentStop.distance}m · ALT +{currentStop.altitude}m
          </span>
          {autoPlay && (
            <>
              <i className="sq-sep" />
              <span className="sq-t-auto">AUTO</span>
            </>
          )}
        </div>

        <div className="sq-stepper">
          <button
            type="button"
            className={`sq-step-auto ${autoPlay ? "on" : ""}`}
            onClick={toggleAutoTour}
            aria-label={autoPlay ? "Pause Auto Tour" : "Start Auto Tour"}
          >
            {autoPlay ? "⏸" : "▶"} {lang === "cs" ? "AUTO" : "AUTO"}
          </button>
          <span className="sq-step-count">
            {currentStop.num} / 05
          </span>
          <button
            type="button"
            className="sq-step-btn"
            disabled={stopIdx === 0}
            onClick={() => goTo(stopIdx - 1)}
            aria-label={lang === "cs" ? "Předchozí sekce" : "Previous section"}
          >
            ↑
          </button>
          <button
            type="button"
            className="sq-step-btn"
            disabled={stopIdx === LAST_STOP}
            onClick={() => goTo(stopIdx + 1)}
            aria-label={lang === "cs" ? "Další sekce" : "Next section"}
          >
            ↓
          </button>
        </div>
      </footer>

      {/* Square Full-Page Client Site Inspector Modal */}
      <SiteInspectorModal site={inspect} lang={lang} onClose={() => setInspect(null)} />

      {/* Virtual Scroll Track — 6 full sections with rich generous travel distance between districts (220vh per leg) */}
      <div className="scroll-track" style={{ height: `${LAST_STOP * 220 + 100}vh` }} aria-hidden="true" />
    </>
  );
}
