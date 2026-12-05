import { useState, type FormEvent } from "react";
import { copy, type Lang } from "./content";
import { STOPS, STOP_INDEX, type FocusId, type StopId, type WorldId } from "./stops";

import kateDesktopUrl from "./assets/clients/kate-desktop.jpg";
import kateMobileUrl from "./assets/clients/kate-mobile.jpg";
import janaDesktopUrl from "./assets/clients/jana-desktop.jpg";
import janaMobileUrl from "./assets/clients/jana-mobile.jpg";

export type InspectSite = "kate" | "jana" | null;

const Arrow = ({ dir = "ur" }: { dir?: "ur" | "r" | "d" | "l" }) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true">
    {dir === "ur" && <path d="M7 17 17 7M8 7h9v9" />}
    {dir === "r" && <path d="M5 12h14M13 6l6 6-6 6" />}
    {dir === "l" && <path d="M19 12H5M11 18l-6-6 6-6" />}
    {dir === "d" && <path d="M12 5v14M6 13l6 6 6-6" />}
  </svg>
);

const Check = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true">
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

const ExpandIcon = () => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
    <path d="M6 4l14 8-14 8V4z" />
  </svg>
);

function ContactForm({ lang }: { lang: Lang }) {
  const c = copy[lang].contact;
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err" | "net">("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch("https://formspree.io/f/mdkqdadj", {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        setStatus("ok");
        form.reset();
      } else {
        setStatus("err");
      }
    } catch {
      setStatus("net");
    }
  };

  return (
    <form onSubmit={onSubmit} className="sq-form">
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} />
      <div className="sq-form-row">
        <label className="sq-field">
          <span>{c.name}</span>
          <input name="name" type="text" required autoComplete="name" placeholder={c.namePh} />
        </label>
        <label className="sq-field">
          <span>{c.email}</span>
          <input name="email" type="email" required autoComplete="email" inputMode="email" placeholder={c.emailPh} />
        </label>
      </div>
      <label className="sq-field">
        <span>{c.message}</span>
        <textarea name="message" rows={3} required placeholder={c.messagePh} />
      </label>
      <div className="sq-form-foot">
        <button type="submit" className="sq-btn sq-btn-solid" disabled={status === "sending"}>
          <span>{status === "sending" ? c.sending : c.send}</span>
          <Arrow dir="r" />
        </button>
        {status !== "idle" && status !== "sending" && (
          <p className={`sq-form-msg ${status}`} role="status" aria-live="polite">
            {status === "ok" && c.ok}
            {status === "err" && c.err}
            {status === "net" && c.net}
          </p>
        )}
      </div>
    </form>
  );
}

export function SiteInspectorModal({
  site,
  lang,
  onClose,
}: {
  site: InspectSite;
  lang: Lang;
  onClose: () => void;
}) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  if (!site) return null;

  const isKate = site === "kate";
  const domain = isKate ? "katerinafrydryskova.cz" : "janastach.cz";
  const url = isKate ? "https://katerinafrydryskova.cz" : "https://janastach.cz";
  const imgSrc = isKate
    ? device === "desktop"
      ? kateDesktopUrl
      : kateMobileUrl
    : device === "desktop"
      ? janaDesktopUrl
      : janaMobileUrl;

  return (
    <div className="insp-backdrop" role="dialog" aria-modal="true" aria-label={domain} onClick={onClose}>
      <div className={`insp-shell ${device}`} onClick={(e) => e.stopPropagation()}>
        <div className="insp-bar">
          <div className="insp-url">
            <span className="live-dot" />
            <span>{domain}</span>
          </div>
          <div className="insp-controls">
            <div className="insp-toggle" role="group" aria-label="Viewport">
              <button type="button" className={device === "desktop" ? "on" : ""} onClick={() => setDevice("desktop")}>
                Desktop
              </button>
              <button type="button" className={device === "mobile" ? "on" : ""} onClick={() => setDevice("mobile")}>
                Mobile
              </button>
            </div>
            <a className="insp-live" href={url} target="_blank" rel="noopener noreferrer">
              <span>{copy[lang].projects.visit}</span>
              <Arrow />
            </a>
            <button type="button" className="insp-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        </div>
        <div className="insp-scroll" data-lenis-prevent>
          <img src={imgSrc} alt={domain} />
        </div>
      </div>
    </div>
  );
}

export function SectionPanel({
  stopId,
  world,
  lang,
  focus,
  setFocus,
  goTo,
  onInspect,
  onStartAuto,
  autoPlay,
}: {
  stopId: StopId;
  world: WorldId;
  lang: Lang;
  focus: FocusId | null;
  setFocus: (f: FocusId | null) => void;
  goTo: (index: number) => void;
  onInspect: (site: InspectSite) => void;
  onStartAuto: () => void;
  autoPlay: boolean;
}) {
  const t = copy[lang];
  const meta = STOPS[STOP_INDEX[stopId]];
  const accent = world === "sa" ? meta.saAccent : meta.accent;

  // Active sub-focus helpers per section
  const activeSvc: FocusId =
    focus === "svc-web" || focus === "svc-apps" || focus === "svc-ai" || focus === "svc-sec" ? focus : "svc-web";

  const activeProj: "kate" | "jana" | "beyond" | "lagoon" =
    focus === "proj-jana"
      ? "jana"
      : focus === "proj-beyond" || focus === "proj-voice"
        ? "beyond"
        : focus === "proj-lagoon"
          ? "lagoon"
          : "kate";

  const activeProc: FocusId =
    focus === "proc-1" || focus === "proc-2" || focus === "proc-3" || focus === "proc-4" ? focus : "proc-4";

  const activeAbout: FocusId =
    focus === "about-obs" || focus === "about-certs" || focus === "about-brand" ? focus : "about-obs";

  const svcFocusIds: FocusId[] = ["svc-web", "svc-apps", "svc-ai", "svc-sec"];
  const procFocusIds: FocusId[] = ["proc-1", "proc-2", "proc-3", "proc-4"];

  return (
    <div
      key={stopId}
      className={`sec-panel ${meta.side} ${stopId === "hero" ? "is-hero" : ""} ${stopId === "projects" || stopId === "services" ? "is-wide" : ""}`}
      style={{ "--accent": accent } as React.CSSProperties}
    >
      {/* ============================ 00 · HERO ============================ */}
      {stopId === "hero" && (
        <div className="sq-section">
          <div className="sq-status-tag">
            <span className="live-dot" />
            <span>{t.hero.status}</span>
          </div>

          <h1 className="sq-hero-title">
            {lang === "en" ? (
              <>
                Modern custom websites.
                <span>
                  IT, AI &amp; <em>security</em> built in.
                </span>
              </>
            ) : (
              <>
                Moderní weby na míru.
                <span>
                  IT, AI &amp; <em>bezpečnost</em> v základu.
                </span>
              </>
            )}
          </h1>

          <p className="sq-lead">{t.hero.lead}</p>

          <div className="sq-actions">
            <button type="button" className="sq-btn sq-btn-solid" onClick={() => goTo(STOP_INDEX.contact)}>
              <span>{t.hero.cta1}</span>
              <Arrow dir="r" />
            </button>
            <button type="button" className="sq-btn sq-btn-ghost" onClick={() => goTo(STOP_INDEX.projects)}>
              <span>{t.hero.cta2}</span>
              <Arrow dir="d" />
            </button>
            <button type="button" className={`sq-btn sq-btn-accent ${autoPlay ? "on" : ""}`} onClick={onStartAuto}>
              <PlayIcon />
              <span>{lang === "cs" ? "Auto prohlídka" : "Auto Tour"}</span>
            </button>
          </div>

          <div className="sq-pillars">
            {t.pillars.map((p) => (
              <div key={p.label} className="sq-pillar">
                <b>{p.label}</b>
                <span>{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================ 01 · SERVICES (ALL 4 IN ONE STOP) ============================ */}
      {stopId === "services" && (
        <div className="sq-section">
          <div className="sq-head">
            <div>
              <span className="sq-kicker">01 // {t.services.kicker}</span>
              <h2 className="sq-title">
                {t.services.title[0]} <em>{t.services.title[1]}</em>
              </h2>
            </div>
            <span className="sq-hint-mono">{lang === "cs" ? "Klikněte pro 3D pohled" : "Click to inspect in 3D"}</span>
          </div>

          <div className="sq-grid-2">
            {t.services.items.map((item, i) => {
              const fid = svcFocusIds[i];
              const isOn = activeSvc === fid;
              return (
                <button
                  key={i}
                  type="button"
                  className={`sq-card sq-card-btn ${isOn ? "active" : ""}`}
                  onClick={() => setFocus(fid)}
                >
                  <div className="sq-card-top">
                    <span className="sq-num">0{i + 1}</span>
                    <h3>{item.title}</h3>
                  </div>
                  <p>{item.desc}</p>
                  <div className="sq-tag-row">
                    {item.points.slice(0, 2).map((pt, j) => (
                      <span key={j}>{pt}</span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================ 02 · PROJECTS (ALL CLIENT WORK IN ONE STOP) ============================ */}
      {stopId === "projects" && (
        <div className="sq-section">
          <div className="sq-head">
            <div>
              <span className="sq-kicker">02 // {t.projects.kicker}</span>
              <h2 className="sq-title">
                {t.projects.title[0]} <em>{t.projects.title[1]}</em>
              </h2>
            </div>
          </div>

          {/* Crisp square tab switcher — flies 3D camera smoothly between pavilions over the lagoon */}
          <div className="sq-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeProj === "kate"}
              className={activeProj === "kate" ? "on" : ""}
              onClick={() => setFocus("proj-kate")}
            >
              <span className="live-dot" />
              katerinafrydryskova.cz
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeProj === "jana"}
              className={activeProj === "jana" ? "on" : ""}
              onClick={() => setFocus("proj-jana")}
            >
              <span className="live-dot" />
              janastach.cz
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeProj === "beyond"}
              className={activeProj === "beyond" ? "on" : ""}
              onClick={() => setFocus("proj-beyond")}
            >
              {lang === "cs" ? "Reference & Akce" : "Reviews & More"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeProj === "lagoon"}
              className={activeProj === "lagoon" ? "on" : ""}
              onClick={() => setFocus("proj-lagoon")}
            >
              {lang === "cs" ? "Laguna" : "Overview"}
            </button>
          </div>

          {/* Kateřina OR Jana Client Case Study */}
          {(activeProj === "kate" || activeProj === "jana" || activeProj === "lagoon") && (() => {
            const isJana = activeProj === "jana";
            const proj = isJana ? t.projects.jana : t.projects.kate;
            const url = isJana ? "https://janastach.cz" : "https://katerinafrydryskova.cz";
            const swatches = isJana
              ? ["#F6F2EC", "#1E1D1B", "#9A846E", "#6E675F"]
              : ["#C17B5C", "#F6EFE9", "#8A5A44", "#3B3735"];
            return (
              <div className="sq-card">
                <div className="sq-proj-meta">
                  <span className="sq-accent-mono">{proj.tag}</span>
                  <div className="sq-swatches" aria-label={t.projects.palette}>
                    {swatches.map((c) => (
                      <i key={c} style={{ background: c }} title={c} />
                    ))}
                  </div>
                </div>
                <h3 className="sq-card-h">{proj.title}</h3>
                <p className="sq-text">{proj.text}</p>
                <ul className="sq-list">
                  {proj.points.map((pt, i) => (
                    <li key={i}>
                      <Check />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="sq-actions">
                  <button
                    type="button"
                    className="sq-btn sq-btn-solid sq-btn-sm"
                    onClick={() => onInspect(isJana ? "jana" : "kate")}
                  >
                    <ExpandIcon />
                    <span>{lang === "cs" ? "Prohlédnout celý web" : "Inspect full site"}</span>
                  </button>
                  <a className="sq-btn sq-btn-ghost sq-btn-sm" href={url} target="_blank" rel="noopener noreferrer">
                    <span>{t.projects.visit}</span>
                    <Arrow />
                  </a>
                </div>
              </div>
            );
          })()}

          {/* Verified Testimonial + Workshops when on Reviews/Workshops tab */}
          {activeProj === "beyond" && (() => {
            const rev = t.projects.testimonials[0];
            return (
              <div className="sq-stack">
                <div className="sq-card">
                  <div className="sq-proj-meta">
                    <span className="sq-accent-mono">★ {t.projects.verifiedLabel} · {rev.date}</span>
                    <a href={rev.projectUrl} target="_blank" rel="noopener noreferrer" className="sq-inline-link">
                      {rev.projectDomain} <Arrow />
                    </a>
                  </div>
                  <p className="sq-quote-text">
                    {lang === "en" ? "“" : "„"}
                    {rev.paragraphs[0]} <strong>{rev.closing}</strong>
                    {lang === "en" ? "”" : "“"}
                  </p>
                  <div className="sq-quote-by">
                    <strong>{rev.author}</strong> · <span>{rev.role}</span>
                  </div>
                </div>
                <div className="sq-grid-2">
                  {t.projects.others.map((o, i) => (
                    <div key={i} className="sq-card compact">
                      <span className="sq-accent-mono">{o.tag}</span>
                      <h4>{o.title}</h4>
                      <p>{o.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Compact Open Slot + Testimonial Strip always visible at bottom of Projects */}
          <div className="sq-open-band">
            <div>
              <strong>{t.projects.open.title}</strong>
              <span>{t.projects.testimonials[0].author}: “{t.projects.testimonials[0].closing}”</span>
            </div>
            <button type="button" className="sq-btn sq-btn-ghost sq-btn-sm" onClick={() => goTo(STOP_INDEX.contact)}>
              <span>{t.projects.open.cta}</span>
              <Arrow dir="r" />
            </button>
          </div>
        </div>
      )}

      {/* ============================ 03 · PROCESS (ALL 4 STEPS IN ONE STOP) ============================ */}
      {stopId === "process" && (
        <div className="sq-section">
          <div className="sq-head">
            <div>
              <span className="sq-kicker">03 // {t.process.kicker}</span>
              <h2 className="sq-title">
                {t.process.title[0]} <em>{t.process.title[1]}</em>
              </h2>
            </div>
            <span className="sq-hint-mono">{lang === "cs" ? "Zvolte patro věže" : "Select spire tier"}</span>
          </div>

          <div className="sq-grid-2">
            {t.process.steps.map((step, i) => {
              const fid = procFocusIds[i];
              const isOn = activeProc === fid;
              return (
                <button
                  key={i}
                  type="button"
                  className={`sq-card sq-card-btn ${isOn ? "active" : ""}`}
                  onClick={() => setFocus(fid)}
                >
                  <div className="sq-card-top">
                    <span className="sq-num">0{i + 1}</span>
                    <h3>{step.title}</h3>
                  </div>
                  <p>{step.text}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================ 04 · ABOUT (BIO + CREDENTIALS + BRAND IN ONE STOP) ============================ */}
      {stopId === "about" && (
        <div className="sq-section">
          <div className="sq-head">
            <div>
              <span className="sq-kicker">04 // {t.about.kicker}</span>
              <h2 className="sq-title">
                {t.about.title[0]} <em>{t.about.title[1]}</em>
              </h2>
            </div>
          </div>

          <div className="sq-tabs" role="tablist">
            <button type="button" className={activeAbout === "about-obs" ? "on" : ""} onClick={() => setFocus("about-obs")}>
              {lang === "cs" ? "Observatoř" : "Observatory"}
            </button>
            <button type="button" className={activeAbout === "about-certs" ? "on" : ""} onClick={() => setFocus("about-certs")}>
              {lang === "cs" ? "Certifikáty" : "Credentials"}
            </button>
            <button type="button" className={activeAbout === "about-brand" ? "on" : ""} onClick={() => setFocus("about-brand")}>
              {lang === "cs" ? "Vizuální identita" : "Brand Identity"}
            </button>
          </div>

          <div className="sq-card">
            <p className="sq-text">{t.about.bio}</p>
          </div>

          <div className="sq-certs-row">
            {t.about.certs.map((c, i) => (
              <button
                key={i}
                type="button"
                className={`sq-card sq-card-btn compact ${activeAbout === "about-certs" ? "active" : ""}`}
                onClick={() => setFocus("about-certs")}
              >
                <span className="sq-num">0{i + 1}</span>
                <h4>{c.title}</h4>
                <p>{c.text}</p>
              </button>
            ))}
          </div>

          <div className="sq-open-band">
            <div>
              <strong>{t.about.brandTitle}</strong>
              <span>{t.about.logos.join(" · ")}</span>
            </div>
            <button type="button" className="sq-btn sq-btn-ghost sq-btn-sm" onClick={() => setFocus("about-brand")}>
              <span>{lang === "cs" ? "Zobrazit loga" : "View plaques"}</span>
              <Arrow dir="r" />
            </button>
          </div>
        </div>
      )}

      {/* ============================ 05 · CONTACT ============================ */}
      {stopId === "contact" && (
        <div className="sq-section">
          <div className="sq-head">
            <div>
              <span className="sq-kicker">05 // {t.contact.kicker}</span>
              <h2 className="sq-title">
                {t.contact.title[0]} <em>{t.contact.title[1]}</em>
              </h2>
            </div>
          </div>

          <p className="sq-text">{t.contact.lead}</p>
          <ContactForm lang={lang} />

          <div className="sq-socials">
            <a href="https://www.linkedin.com/in/alfonswalker/" target="_blank" rel="noopener noreferrer">
              <span>LinkedIn</span>
              <Arrow />
            </a>
            <a href="https://github.com/spitfire7033" target="_blank" rel="noopener noreferrer">
              <span>GitHub</span>
              <Arrow />
            </a>
            <a href="https://www.instagram.com/alfons_walk/" target="_blank" rel="noopener noreferrer">
              <span>Instagram</span>
              <Arrow />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
