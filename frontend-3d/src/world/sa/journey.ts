import * as THREE from "three";
import { LAST_STOP, STOPS, STOP_INDEX, type FocusId, type StopId } from "../../stops";
import type { Atmosphere } from "../journey";
import { clamp01, lerp, smootherstep } from "../util";

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/**
 * Master Urban Plan of GTA San Andreas — Los Santos (Golden Hour -> Sunset -> Pacific Pier).
 *   z = +18 .. -12   : Grove Street Cul-de-Sac (Hero)
 *   z = -18.5        : Elevated Los Santos Freeway Overpass & Green Highway Gantry
 *   z = -30 .. -96   : Downtown Los Santos Boulevard & 4 Service Showcases
 *   z = -110 .. -196 : Sunset / Rodeo Boulevard Client Website Showrooms
 *   z = -222         : Soaring Cylindrical Downtown Maze Tower (Process Summit)
 *   z = -268, y = 18 : Vinewood Hills Observatory & Giant "ALFONS" Hillside Sign (About)
 *   z = -292 .. -334 : Santa Maria Beach, Illuminated Ocean Pier & Ferris Wheel (Contact)
 */
export const SA_LAYOUT = {
  mark: v(0, 3.2, 0),
  overpassZ: -18.5,

  // 4 Downtown Los Santos Service Showcases
  web: v(-7.6, 3.6, -38),
  apps: v(7.6, 3.6, -56),
  ai: v(-7.6, 3.9, -74),
  sec: v(7.6, 3.6, -92),

  // Sunset / Rodeo Boulevard Client Showrooms
  kate: v(-7.8, 3.55, -124),
  jana: v(7.8, 3.55, -145),
  voice: v(-6.8, 3.4, -165),
  beyond: v(6.8, 3.4, -182),
  open: v(0, 3.2, -198),

  // Downtown Cylindrical Maze Tower
  tower: v(0, 0, -222),

  // Vinewood Hills Observatory & Giant ALFONS Sign
  vinewoodY: 18,
  vinewood: v(0, 18, -266),
  aboutCenter: v(0, 20.6, -266),
  certsCenter: v(-9.0, 20.6, -268),
  brandCenter: v(9.0, 20.8, -268),

  // Santa Maria Beach & Ocean Pier (deck y = 3.2 over Pacific y = 0)
  pierY: 3.2,
  pierStartZ: -288,
  finale: v(0, 7.6, -328),
};

type WP = { p: THREE.Vector3; l: THREE.Vector3; stop?: StopId };
const L = SA_LAYOUT;

const SA_WAYPOINTS: WP[] = [
  // 00 HERO — Grove Street Cul-de-Sac looking past Chrome AW Monument & Parked Coupe toward Freeway & Downtown LS
  { stop: "hero", p: v(0.2, 3.7, 13.4), l: v(0, 3.5, 0) },
  // Cruise out of Grove Street & glide cleanly underneath the Los Santos Freeway Overpass!
  { p: v(3.2, 4.3, -4.5), l: v(0, 4.0, -25) },
  { p: v(0.3, 4.2, -18.5), l: v(-2.4, 3.8, -38) },

  // 01 SERVICES — Downtown Los Santos Avenue & Design Atelier Plaza
  { stop: "services", p: v(0.8, 4.1, -29.8), l: L.web },
  // Cruise down palm-lined Downtown Boulevard passing all 4 service installations
  { p: v(-0.4, 4.5, -54.0), l: v(1.2, 4.0, -78) },
  { p: v(0.4, 4.8, -84.0), l: v(0, 3.8, -112) },
  // Sunset Strip grand reveal
  { p: v(0.2, 5.4, -106.0), l: v(-2.2, 3.6, -126) },

  // 02 PROJECTS — Sunset / Rodeo Boulevard Client Website Showrooms
  { stop: "projects", p: v(-1.6, 4.0, -115.6), l: v(-7.8, 3.65, -124) },
  // Glide past Jana's Rodeo Art Gallery & Campus totems
  { p: v(1.6, 4.2, -136.5), l: v(7.2, 3.65, -145) },
  { p: v(-1.0, 4.6, -165.0), l: v(0, 4.0, -196) },
  // Dramatic spiral ascent up the Cylindrical Downtown Maze Tower!
  { p: v(-10.8, 7.6, -208.0), l: v(0, 6.5, -222) },
  { p: v(-14.2, 15.2, -222.0), l: v(0, 14.0, -222) },
  { p: v(-6.0, 21.0, -234.5), l: v(0, 19.0, -222) },

  // 03 PROCESS — Elevated aerial shot of Downtown Maze Tower Rooftop Helipad ("H") + Los Santos skyline below!
  { stop: "process", p: v(13.8, 30.8, -236.8), l: v(0, 23.2, -222) },
  // Glide across canyon to Vinewood Hills Observatory!
  { p: v(11.0, 25.0, -248.0), l: v(0, 21.6, -266) },

  // 04 ABOUT — Vinewood Hills Observatory framing Astrolabe + Giant Illuminated ALFONS Sign cleanly behind!
  { stop: "about", p: v(3.8, 22.0, -251.5), l: v(-1.2, 22.0, -266) },
  // Sweeping scenic descent from Vinewood Hills down toward the Pacific Coast & Santa Maria Pier!
  { p: v(2.4, 15.0, -284.0), l: v(0, 7.2, -326) },
  { p: v(0.4, 8.6, -298.0), l: L.finale },

  // 05 CONTACT — Santa Maria Ocean Pier facing the Golden Pacific Sunset, Ferris Wheel & AW Beacon!
  { stop: "contact", p: v(0, 7.6, -311.5), l: L.finale },
];

export const SA_FOCUS_VIEWS: Record<FocusId, { p: THREE.Vector3; l: THREE.Vector3; frameX: number }> = {
  "svc-web": { p: v(0.8, 4.1, -29.8), l: L.web, frameX: -1 },
  "svc-apps": { p: v(-0.8, 4.1, -47.8), l: L.apps, frameX: -1 },
  "svc-ai": { p: v(0.8, 4.3, -65.8), l: L.ai, frameX: -1 },
  "svc-sec": { p: v(-0.8, 4.0, -83.8), l: L.sec, frameX: -1 },

  "proj-kate": { p: v(-1.6, 4.0, -115.6), l: v(-7.8, 3.65, -124), frameX: -1 },
  "proj-jana": { p: v(1.6, 4.0, -136.6), l: v(7.8, 3.65, -145), frameX: -1 },
  "proj-voice": { p: v(0.6, 4.0, -156.8), l: v(-6.8, 3.3, -165), frameX: -1 },
  "proj-beyond": { p: v(-0.6, 3.9, -173.8), l: v(6.8, 3.4, -182), frameX: -1 },
  "proj-lagoon": { p: v(0, 6.2, -104), l: v(0, 3.5, -135), frameX: -0.75 },

  "proc-1": { p: v(-11.2, 6.8, -210.2), l: v(0, 4.2, -222), frameX: 1 },
  "proc-2": { p: v(-14.2, 11.8, -221.2), l: v(0, 9.8, -222), frameX: 1 },
  "proc-3": { p: v(-8.4, 17.2, -233.8), l: v(0, 15.2, -222), frameX: 1 },
  "proc-4": { p: v(13.8, 30.8, -236.8), l: v(0, 23.2, -222), frameX: 1 },

  "about-obs": { p: v(3.8, 22.0, -251.5), l: v(-1.2, 22.0, -266), frameX: -1 },
  "about-certs": { p: v(-2.4, 21.3, -257.2), l: L.certsCenter, frameX: -1 },
  "about-brand": { p: v(2.4, 21.5, -257.6), l: L.brandCenter, frameX: -1 },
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

/**
 * Iconic GTA San Andreas Golden-Hour Atmosphere:
 *   0 Hero (Grove St)       -> Iconic blazing orange-amber Los Santos afternoon/golden-hour haze!
 *   1 Services (Downtown)   -> Warm golden sunset glow reflecting off Los Santos skyscrapers
 *   2 Projects (Sunset Blv) -> Rich rose-gold & California twilight dusk so client screens POP!
 *   3 Process (Maze Tower)  -> Deep purple-amber California twilight over sparkling city & freeway traffic
 *   4 About (Vinewood)      -> Velvet Hollywood dusk behind the giant glowing white ALFONS sign
 *   5 Contact (Santa Maria) -> Legendary Pacific Ocean tangerine & magenta sunset over Santa Maria Pier!
 */
const SA_ATMO_KEYS: AtmoKey[] = [
  {
    u: 0,
    skyTop: "#1f1d45",
    skyMid: "#7d4558",
    skyHor: "#e89248",
    fog: "#8b5349",
    fogDensity: 0.0042,
    sunColor: "#ffcb77",
    sunElev: 0.145,
    dawn: 0.85,
    aurora: 0.0,
    stars: 0.15,
    clouds: 0.78,
    hemiSky: "#e6a57a",
    hemiGround: "#3b2c2a",
    hemiIntensity: 0.88,
    dirIntensity: 1.55,
  },
  {
    u: 1,
    skyTop: "#1a183c",
    skyMid: "#693b55",
    skyHor: "#dc8245",
    fog: "#6f4448",
    fogDensity: 0.004,
    sunColor: "#ffc26b",
    sunElev: 0.12,
    dawn: 0.78,
    aurora: 0.0,
    stars: 0.25,
    clouds: 0.72,
    hemiSky: "#d49876",
    hemiGround: "#30262a",
    hemiIntensity: 0.8,
    dirIntensity: 1.4,
  },
  {
    u: 2,
    skyTop: "#131330",
    skyMid: "#472c50",
    skyHor: "#b3624c",
    fog: "#432d45",
    fogDensity: 0.0036,
    sunColor: "#ffb870",
    sunElev: 0.09,
    dawn: 0.62,
    aurora: 0.0,
    stars: 0.52,
    clouds: 0.68,
    hemiSky: "#a87e88",
    hemiGround: "#28202c",
    hemiIntensity: 0.74,
    dirIntensity: 1.25,
  },
  {
    u: 3,
    skyTop: "#0e102a",
    skyMid: "#36244c",
    skyHor: "#9e554e",
    fog: "#332442",
    fogDensity: 0.0026,
    sunColor: "#f7a968",
    sunElev: 0.08,
    dawn: 0.58,
    aurora: 0.0,
    stars: 0.72,
    clouds: 0.65,
    hemiSky: "#9478a0",
    hemiGround: "#241d2c",
    hemiIntensity: 0.76,
    dirIntensity: 1.3,
  },
  {
    u: 4,
    skyTop: "#10122e",
    skyMid: "#442b54",
    skyHor: "#c46c52",
    fog: "#452e4a",
    fogDensity: 0.0025,
    sunColor: "#ffc278",
    sunElev: 0.085,
    dawn: 0.7,
    aurora: 0.0,
    stars: 0.55,
    clouds: 0.72,
    hemiSky: "#b68894",
    hemiGround: "#2c222e",
    hemiIntensity: 0.82,
    dirIntensity: 1.4,
  },
  {
    u: 5,
    skyTop: "#1a1842",
    skyMid: "#7d3d5c",
    skyHor: "#ee914a",
    fog: "#7e494d",
    fogDensity: 0.0022,
    sunColor: "#ffd17c",
    sunElev: 0.11,
    dawn: 0.94,
    aurora: 0.0,
    stars: 0.16,
    clouds: 0.82,
    hemiSky: "#e6a47e",
    hemiGround: "#472f2c",
    hemiIntensity: 0.95,
    dirIntensity: 1.65,
  },
];

const SA_ATMO_PARSED = SA_ATMO_KEYS.map((k) => ({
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
const SA_ACCENTS = [
  new THREE.Color("#f59e0b"),
  new THREE.Color("#fb923c"),
  new THREE.Color("#fbbf24"),
  new THREE.Color("#f97316"),
  new THREE.Color("#fcd34d"),
  new THREE.Color("#fbbf24"),
];

export class SAJourney {
  readonly pos: THREE.CatmullRomCurve3;
  readonly look: THREE.CatmullRomCurve3;
  private stopWp: number[];
  private n: number;

  constructor() {
    this.pos = new THREE.CatmullRomCurve3(
      SA_WAYPOINTS.map((w) => w.p),
      false,
      "centripetal"
    );
    this.look = new THREE.CatmullRomCurve3(
      SA_WAYPOINTS.map((w) => w.l),
      false,
      "centripetal"
    );
    this.n = SA_WAYPOINTS.length;
    this.stopWp = STOPS.map((s) => SA_WAYPOINTS.findIndex((w) => w.stop === s.id));
  }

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
    return out.copy(SA_ACCENTS[i]).lerp(SA_ACCENTS[i + 1], clamp01(c - i));
  }

  atmosphere(u: number, out: Atmosphere) {
    const c = Math.min(Math.max(u, 0), LAST_STOP);
    let idx = 0;
    for (let i = 0; i < SA_ATMO_PARSED.length - 1; i++) {
      if (c >= SA_ATMO_PARSED[i].u) idx = i;
    }
    const a = SA_ATMO_PARSED[idx];
    const b = SA_ATMO_PARSED[Math.min(idx + 1, SA_ATMO_PARSED.length - 1)];
    const span = Math.max(0.001, b.u - a.u);
    const f = a === b ? 0 : smootherstep((c - a.u) / span);

    out.skyTop.copy(a.skyTopC).lerp(b.skyTopC, f);
    out.skyMid.copy(a.skyMidC).lerp(b.skyMidC, f);
    out.skyHor.copy(a.skyHorC).lerp(b.skyHorC, f);
    out.fog.copy(a.fogC).lerp(b.fogC, f);
    out.fogDensity = lerp(a.fogDensity, b.fogDensity, f);
    out.sunColor.copy(a.sunC).lerp(b.sunC, f);
    out.sunElev = lerp(a.sunElev, b.sunElev, f);
    out.sunAzim = Math.PI + 0.16;
    out.dawn = lerp(a.dawn, b.dawn, f);
    out.aurora = 0;
    out.stars = lerp(a.stars, b.stars, f);
    out.clouds = lerp(a.clouds, b.clouds, f);
    out.hemiSky.copy(a.hemiSkyC).lerp(b.hemiSkyC, f);
    out.hemiGround.copy(a.hemiGroundC).lerp(b.hemiGroundC, f);
    out.hemiIntensity = lerp(a.hemiIntensity, b.hemiIntensity, f);
    out.dirIntensity = lerp(a.dirIntensity, b.dirIntensity, f);
    return out;
  }

  camAt(id: StopId) {
    return SA_WAYPOINTS[this.stopWp[STOP_INDEX[id]]].p.clone();
  }

  camForFocus(id: FocusId) {
    return SA_FOCUS_VIEWS[id].p.clone();
  }
}
