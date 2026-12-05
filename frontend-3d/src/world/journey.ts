import * as THREE from "three";
import { LAST_STOP, STOPS, STOP_INDEX, type FocusId, type StopId } from "../stops";
import { clamp01, lerp, smootherstep } from "./util";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/**
 * Master Urban Plan of Neo-Prague (Astral Vltava) — 6 Full-Section Districts.
 */
export const LAYOUT = {
  // Zone 0: Riverfront Gateway
  mark: v(0, 3.3, 0),
  bridgeZ: -17.5,

  // Zone 1: Riverfront Boulevard Services (4 waterfront plazas along the canal)
  web: v(-7.6, 3.6, -38),
  apps: v(7.6, 3.6, -56),
  ai: v(-7.6, 3.9, -74),
  sec: v(7.6, 3.6, -92),

  // Zone 2: Vltava Exhibition Lagoon
  lagoonStart: -102,
  lagoonEnd: -202,
  kate: v(-7.8, 3.55, -124),
  jana: v(7.8, 3.55, -145),
  voice: v(-6.8, 3.4, -165),
  beyond: v(6.8, 3.4, -182),
  open: v(0, 3.2, -198),

  // Zone 3: Helical Craft Spire
  spire: v(0, 0, -226),

  // Zone 4: Elevated Hilltop Acropolis & Observatory (terrace floor at y = 18)
  acropolisY: 18,
  acropolis: v(0, 18, -270),
  aboutCenter: v(0, 20.6, -270),
  certsCenter: v(-9.0, 20.6, -272),
  brandCenter: v(9.0, 20.8, -272),

  // Zone 5: Dawn Sky-Pier & Horizon Beacon
  pierStartZ: -284,
  finale: v(0, 22.8, -324),
};

type WP = { p: THREE.Vector3; l: THREE.Vector3; stop?: StopId };
const L = LAYOUT;

/**
 * Continuous 3D world flight path connecting all 6 section stops with scenic architectural transitions:
 *   Hero -> glide through Twin-Tower Neo-Charles Bridge -> Services Boulevard ->
 *   cruise past all 4 waterfront plazas -> Lagoon Reveal & Kateřina Pavilion (Projects) ->
 *   glide past Jana's Atelier Island & Campus -> spiral UP the 29m Helical Craft Spire (Process) ->
 *   glide across skybridge to Hilltop Observatory (About) ->
 *   step onto cantilevered Dawn Sky-Pier into golden sunrise (Contact)!
 */
const WAYPOINTS: WP[] = [
  // 00 HERO — Riverfront Gateway & AW Monument framed by Neo-Charles Bridge & city skyline
  { stop: "hero", p: v(0.2, 3.85, 13.0), l: v(0, 3.6, 0) },
  // Scenic pass right through the glowing Neo-Charles Bridge arch portal!
  { p: v(3.6, 4.4, -4.0), l: v(0, 4.1, -24) },
  { p: v(0.4, 4.3, -17.5), l: v(-2.4, 3.8, -38) },

  // 01 SERVICES — Waterfront Design Atelier & illuminated Neo-Prague City Boulevard
  { stop: "services", p: v(0.8, 4.1, -29.8), l: L.web },
  // Scenic cruise down the full river boulevard passing Apps, AI Conservatory, and Cyber Bastion
  { p: v(-0.4, 4.4, -52.0), l: v(1.5, 4.0, -76) },
  { p: v(0.4, 4.8, -82.0), l: v(0, 3.9, -112) },
  // Sweeping Lagoon Reveal overlooking both floating client pavilions over the water
  { p: v(0.2, 5.8, -104.5), l: v(-2.0, 3.6, -126) },

  // 02 PROJECTS — Arriving cleanly at Kateřina's Terracotta Pavilion (with instant in-section switch to Jana, Campus, Lagoon!)
  { stop: "projects", p: v(-1.6, 4.0, -115.6), l: v(-7.8, 3.65, -124) },
  // Scenic glide across the lagoon past Jana's Atelier Island, Water Amphitheatre & Open Island
  { p: v(1.6, 4.2, -136.5), l: v(7.2, 3.65, -145) },
  { p: v(-1.2, 4.6, -162.0), l: v(0, 3.6, -196) },
  // Spiral ascent up the 29-meter Helical Craft Spire!
  { p: v(-10.5, 7.2, -212.0), l: v(0, 6.0, -226) },
  { p: v(-14.0, 14.5, -226.0), l: v(0, 13.5, -226) },
  { p: v(-6.0, 19.8, -238.5), l: v(0, 17.5, -226) },

  // 03 PROCESS — Helical Craft Spire Summit overlooking the entire glowing Neo-Prague skyline below!
  { stop: "process", p: v(9.8, 21.6, -236.2), l: v(0, 19.4, -226) },
  // Sweeping aerial skybridge glide toward the Hilltop Observatory
  { p: v(10.8, 22.6, -252.0), l: v(0, 20.8, -270) },

  // 04 ABOUT — Hilltop Observatory Astrolabe, Credentials & Brand Identity overlooking Neo-Prague
  { stop: "about", p: v(4.2, 21.8, -258.5), l: L.aboutCenter },
  // Dramatic step onto the cantilevered Dawn Sky-Pier overlooking the rising golden sun!
  { p: v(0.0, 22.8, -286.0), l: L.finale },

  // 05 CONTACT — Dawn Sky-Pier & radiant AW Horizon Beacon in golden morning sunlight
  { stop: "contact", p: v(0, 22.6, -308.5), l: L.finale },
];

/**
 * Interactive in-section focus camera views!
 * Clicking any service card, client website tab, process tier, or about tab smoothly flies the camera
 * right up to that specific 3D landmark without changing scroll sections.
 */
export const FOCUS_VIEWS: Record<FocusId, { p: THREE.Vector3; l: THREE.Vector3; frameX: number }> = {
  // Services sub-views
  "svc-web": { p: v(0.8, 4.1, -29.8), l: L.web, frameX: -1 },
  "svc-apps": { p: v(-0.8, 4.1, -47.8), l: L.apps, frameX: -1 },
  "svc-ai": { p: v(0.8, 4.3, -65.8), l: L.ai, frameX: -1 },
  "svc-sec": { p: v(-0.8, 4.0, -83.8), l: L.sec, frameX: -1 },

  // Projects sub-views (panel stays cleanly on the right -> 3D showcases sit unobstructed on the left!)
  "proj-kate": { p: v(-1.6, 4.0, -115.6), l: v(-7.8, 3.65, -124), frameX: -1 },
  "proj-jana": { p: v(1.6, 4.0, -136.6), l: v(7.8, 3.65, -145), frameX: -1 },
  "proj-voice": { p: v(0.6, 4.0, -156.8), l: v(-6.8, 3.3, -165), frameX: -1 },
  "proj-beyond": { p: v(-0.6, 3.9, -173.8), l: v(6.8, 3.4, -182), frameX: -1 },
  "proj-lagoon": { p: v(0, 6.2, -104), l: v(0, 3.5, -135), frameX: -0.75 },

  // Process Spire tier views (panel on left -> Spire sits cleanly on right!)
  "proc-1": { p: v(-11.2, 6.6, -214.2), l: v(0, 4.0, -226), frameX: 1 },
  "proc-2": { p: v(-14.2, 11.4, -225.2), l: v(0, 9.5, -226), frameX: 1 },
  "proc-3": { p: v(-8.4, 16.4, -237.8), l: v(0, 14.8, -226), frameX: 1 },
  "proc-4": { p: v(9.8, 21.6, -236.2), l: v(0, 19.4, -226), frameX: 1 },

  // About Observatory views (panel on right -> exhibit sits cleanly on left!)
  "about-obs": { p: v(4.2, 21.8, -258.5), l: L.aboutCenter, frameX: -1 },
  "about-certs": { p: v(-2.4, 21.3, -261.2), l: L.certsCenter, frameX: -1 },
  "about-brand": { p: v(2.4, 21.5, -261.6), l: L.brandCenter, frameX: -1 },
};

export type Atmosphere = {
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyHor: THREE.Color;
  fog: THREE.Color;
  fogDensity: number;
  sunColor: THREE.Color;
  sunElev: number;
  sunAzim: number;
  dawn: number;
  aurora: number;
  stars: number;
  clouds: number;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  dirIntensity: number;
};

type AtmoKey = {
  u: number;
  skyTop: string;
  skyMid: string;
  skyHor: string;
  fog: string;
  fogDensity: number;
  sunColor: string;
  sunElev: number;
  dawn: number;
  aurora: number;
  stars: number;
  clouds: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  dirIntensity: number;
};

// Smooth 6-chapter time-of-day arc: Blue Hour Gateway -> City Evening -> Lagoon Twilight -> Starlit Spire -> Pre-Dawn Observatory -> Golden Sunrise Sky-Pier!
const ATMO_KEYS: AtmoKey[] = [
  {
    u: 0, // Hero
    skyTop: "#050b1b",
    skyMid: "#102145",
    skyHor: "#263c68",
    fog: "#132240",
    fogDensity: 0.0044,
    sunColor: "#93c5fd",
    sunElev: 0.14,
    dawn: 0.14,
    aurora: 0.52,
    stars: 0.95,
    clouds: 0.55,
    hemiSky: "#4d74b0",
    hemiGround: "#161e30",
    hemiIntensity: 0.62,
    dirIntensity: 1.15,
  },
  {
    u: 1, // Services Boulevard
    skyTop: "#060c1e",
    skyMid: "#12244a",
    skyHor: "#2d3b63",
    fog: "#152340",
    fogDensity: 0.0042,
    sunColor: "#bae6fd",
    sunElev: 0.12,
    dawn: 0.18,
    aurora: 0.44,
    stars: 0.85,
    clouds: 0.52,
    hemiSky: "#5278b2",
    hemiGround: "#1a2033",
    hemiIntensity: 0.66,
    dirIntensity: 1.18,
  },
  {
    u: 2, // Projects Lagoon
    skyTop: "#080e22",
    skyMid: "#18294e",
    skyHor: "#403c5c",
    fog: "#1a2440",
    fogDensity: 0.0036,
    sunColor: "#fed7aa",
    sunElev: 0.1,
    dawn: 0.28,
    aurora: 0.34,
    stars: 0.78,
    clouds: 0.62,
    hemiSky: "#647eb0",
    hemiGround: "#241f2a",
    hemiIntensity: 0.72,
    dirIntensity: 1.22,
  },
  {
    u: 3, // Process Spire Summit
    skyTop: "#040a1c",
    skyMid: "#11244d",
    skyHor: "#3b4772",
    fog: "#142244",
    fogDensity: 0.0026,
    sunColor: "#c7d2fe",
    sunElev: 0.08,
    dawn: 0.38,
    aurora: 0.62,
    stars: 0.9,
    clouds: 0.58,
    hemiSky: "#5d82c2",
    hemiGround: "#18213a",
    hemiIntensity: 0.74,
    dirIntensity: 1.25,
  },
  {
    u: 4, // About Observatory (pre-dawn rose gold)
    skyTop: "#0c1836",
    skyMid: "#293f6e",
    skyHor: "#8e6678",
    fog: "#2c3558",
    fogDensity: 0.0024,
    sunColor: "#fdba74",
    sunElev: 0.075,
    dawn: 0.68,
    aurora: 0.24,
    stars: 0.4,
    clouds: 0.72,
    hemiSky: "#7d96c8",
    hemiGround: "#332836",
    hemiIntensity: 0.85,
    dirIntensity: 1.4,
  },
  {
    u: 5, // Contact Dawn Sky-Pier (luminous sunrise)
    skyTop: "#0e224a",
    skyMid: "#304f86",
    skyHor: "#d4855c",
    fog: "#383b5c",
    fogDensity: 0.0021,
    sunColor: "#f7c77a",
    sunElev: 0.115,
    dawn: 0.88,
    aurora: 0.08,
    stars: 0.18,
    clouds: 0.78,
    hemiSky: "#8fb3e2",
    hemiGround: "#473738",
    hemiIntensity: 1.0,
    dirIntensity: 1.65,
  },
];

const ATMO_PARSED = ATMO_KEYS.map((k) => ({
  ...k,
  skyTopC: new THREE.Color(k.skyTop),
  skyMidC: new THREE.Color(k.skyMid),
  skyHorC: new THREE.Color(k.skyHor),
  fogC: new THREE.Color(k.fog),
  sunC: new THREE.Color(k.sunColor),
  hemiSkyC: new THREE.Color(k.hemiSky),
  hemiGroundC: new THREE.Color(k.hemiGround),
}));

const FRAME_X = STOPS.map((s) => (s.side === "left" ? 1 : -1));

export class Journey {
  readonly pos: THREE.CatmullRomCurve3;
  readonly look: THREE.CatmullRomCurve3;
  private stopWp: number[];
  private n: number;
  private accents: THREE.Color[];

  constructor() {
    this.pos = new THREE.CatmullRomCurve3(
      WAYPOINTS.map((w) => w.p),
      false,
      "centripetal"
    );
    this.look = new THREE.CatmullRomCurve3(
      WAYPOINTS.map((w) => w.l),
      false,
      "centripetal"
    );
    this.n = WAYPOINTS.length;
    this.stopWp = STOPS.map((s) => WAYPOINTS.findIndex((w) => w.stop === s.id));
    this.accents = STOPS.map((s) => new THREE.Color(s.accent));
  }

  /** raw scroll progress (0..5) -> eased camera parameter with a crisp dwell at each section stop */
  uFromP(p: number) {
    const c = Math.min(Math.max(p, 0), LAST_STOP);
    const i = Math.min(Math.floor(c), LAST_STOP - 1);
    const f = c - i;
    return i + smootherstep((f - 0.1) / 0.8);
  }

  tFromU(u: number) {
    const c = Math.min(Math.max(u, 0), LAST_STOP);
    const i = Math.min(Math.floor(c), LAST_STOP - 1);
    const f = c - i;
    const w = this.stopWp[i] + (this.stopWp[i + 1] - this.stopWp[i]) * f;
    return w / (this.n - 1);
  }

  sample(u: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
    const t = this.tFromU(u);
    this.pos.getPoint(t, outPos);
    this.look.getPoint(t, outLook);
  }

  frameX(u: number) {
    const c = Math.min(Math.max(u, 0), LAST_STOP);
    const i = Math.min(Math.floor(c), LAST_STOP - 1);
    const f = clamp01(c - i);
    const sf = f * f * (3 - 2 * f);
    return FRAME_X[i] + (FRAME_X[i + 1] - FRAME_X[i]) * sf;
  }

  accent(u: number, out: THREE.Color) {
    const c = Math.min(Math.max(u, 0), LAST_STOP);
    const i = Math.min(Math.floor(c), LAST_STOP - 1);
    return out.copy(this.accents[i]).lerp(this.accents[i + 1], clamp01(c - i));
  }

  atmosphere(u: number, out: Atmosphere) {
    const c = Math.min(Math.max(u, 0), LAST_STOP);
    let idx = 0;
    for (let i = 0; i < ATMO_PARSED.length - 1; i++) {
      if (c >= ATMO_PARSED[i].u) idx = i;
    }
    const a = ATMO_PARSED[idx];
    const b = ATMO_PARSED[Math.min(idx + 1, ATMO_PARSED.length - 1)];
    const span = Math.max(0.001, b.u - a.u);
    const f = a === b ? 0 : smootherstep((c - a.u) / span);

    out.skyTop.copy(a.skyTopC).lerp(b.skyTopC, f);
    out.skyMid.copy(a.skyMidC).lerp(b.skyMidC, f);
    out.skyHor.copy(a.skyHorC).lerp(b.skyHorC, f);
    out.fog.copy(a.fogC).lerp(b.fogC, f);
    out.fogDensity = lerp(a.fogDensity, b.fogDensity, f);
    out.sunColor.copy(a.sunC).lerp(b.sunC, f);
    out.sunElev = lerp(a.sunElev, b.sunElev, f);
    out.sunAzim = Math.PI + 0.18;
    out.dawn = lerp(a.dawn, b.dawn, f);
    out.aurora = lerp(a.aurora, b.aurora, f);
    out.stars = lerp(a.stars, b.stars, f);
    out.clouds = lerp(a.clouds, b.clouds, f);
    out.hemiSky.copy(a.hemiSkyC).lerp(b.hemiSkyC, f);
    out.hemiGround.copy(a.hemiGroundC).lerp(b.hemiGroundC, f);
    out.hemiIntensity = lerp(a.hemiIntensity, b.hemiIntensity, f);
    out.dirIntensity = lerp(a.dirIntensity, b.dirIntensity, f);
    return out;
  }

  camAt(id: StopId) {
    return WAYPOINTS[this.stopWp[STOP_INDEX[id]]].p.clone();
  }

  camForFocus(id: FocusId) {
    return FOCUS_VIEWS[id].p.clone();
  }
}
