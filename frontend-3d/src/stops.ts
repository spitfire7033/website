/**
 * 6 Section Stops matching the 6 sections of the main portfolio 1-to-1,
 * mapped seamlessly across BOTH 3D worlds (Neo-Prague and GTA San Andreas).
 */
export type WorldId = "prague" | "sa";
export type Side = "left" | "right";
export type StopId = "hero" | "services" | "projects" | "process" | "about" | "contact";

export type StopMeta = {
  id: StopId;
  num: string;
  side: Side;
  accent: string;
  saAccent: string;
  zone: { cs: string; en: string };
  saZone: { cs: string; en: string };
  altitude: number;
  distance: number;
};

export type FocusId =
  | "svc-web"
  | "svc-apps"
  | "svc-ai"
  | "svc-sec"
  | "proj-kate"
  | "proj-jana"
  | "proj-voice"
  | "proj-beyond"
  | "proj-lagoon"
  | "proc-1"
  | "proc-2"
  | "proc-3"
  | "proc-4"
  | "about-obs"
  | "about-certs"
  | "about-brand";

export const STOPS: readonly StopMeta[] = [
  {
    id: "hero",
    num: "00",
    side: "left",
    accent: "#38bdf8",
    saAccent: "#f59e0b",
    zone: { cs: "Nábřeží · Brána", en: "Riverfront Gateway" },
    saZone: { cs: "Grove Street", en: "Grove Street" },
    altitude: 4,
    distance: 0,
  },
  {
    id: "services",
    num: "01",
    side: "right",
    accent: "#38bdf8",
    saAccent: "#fb923c",
    zone: { cs: "Bulvár služeb", en: "Riverfront Boulevard" },
    saZone: { cs: "Downtown Los Santos", en: "Downtown Los Santos" },
    altitude: 5,
    distance: 65,
  },
  {
    id: "projects",
    num: "02",
    side: "right",
    accent: "#38bdf8",
    saAccent: "#fbbf24",
    zone: { cs: "Výstavní laguna", en: "Exhibition Lagoon" },
    saZone: { cs: "Sunset Boulevard", en: "Sunset Boulevard" },
    altitude: 5,
    distance: 155,
  },
  {
    id: "process",
    num: "03",
    side: "left",
    accent: "#38bdf8",
    saAccent: "#f97316",
    zone: { cs: "Věž řemesla", en: "Craft Spire Summit" },
    saZone: { cs: "Maze Tower · Helipad", en: "Maze Tower · Helipad" },
    altitude: 24,
    distance: 280,
  },
  {
    id: "about",
    num: "04",
    side: "right",
    accent: "#38bdf8",
    saAccent: "#fcd34d",
    zone: { cs: "Hradní observatoř", en: "Hilltop Observatory" },
    saZone: { cs: "Vinewood Hills · ALFONS", en: "Vinewood Hills · ALFONS" },
    altitude: 22,
    distance: 350,
  },
  {
    id: "contact",
    num: "05",
    side: "left",
    accent: "#fbbf24",
    saAccent: "#fbbf24",
    zone: { cs: "Vyhlídka úsvitu", en: "Dawn Sky-Pier" },
    saZone: { cs: "Santa Maria Pier", en: "Santa Maria Pier" },
    altitude: 24,
    distance: 410,
  },
];

export const STOP_INDEX = Object.fromEntries(STOPS.map((s, i) => [s.id, i])) as Record<StopId, number>;
export const LAST_STOP = STOPS.length - 1;
