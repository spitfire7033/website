import * as THREE from "three";
import { LAYOUT } from "../journey";
import type { FocusId } from "../../stops";
import type { Landmark } from "../types";
import { additive, TAU } from "../util";

/**
 * Zone 3 — The Helical Craft Spire ("Věž řemesla")
 * A 29m Neo-Prague architectural spire rising from the Vltava Lagoon.
 * As you scroll through Process steps 01–04, the camera spirals upward around
 * its 4 glowing cantilevered tiers, revealing the illuminated city far below.
 */
export function createCraftSpire(): Landmark {
  const root = new THREE.Group();
  root.position.copy(LAYOUT.spire);

  const stoneDark = new THREE.MeshStandardMaterial({ color: "#111a2c", roughness: 0.62, metalness: 0.26 });
  const travertine = new THREE.MeshStandardMaterial({ color: "#6c7484", roughness: 0.58, metalness: 0.14 });
  const titanium = new THREE.MeshPhysicalMaterial({ color: "#a5b8d0", metalness: 0.88, roughness: 0.22, clearcoat: 1 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#1b3659",
    roughness: 0.12,
    metalness: 0.15,
    transmission: 0.52,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1,
  });
  const warmLight = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.4, 0.92) });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.65, 1.48, 1.95) });

  // Grand circular stone island plaza rising cleanly out of water
  const plazaBase = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.4, 0.9, 64), stoneDark);
  plazaBase.position.y = 0.45;
  const plazaTop = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 9.1, 0.28, 64), travertine);
  plazaTop.position.y = 1.02;
  const waterHalo = new THREE.Mesh(new THREE.TorusGeometry(9.9, 0.08, 8, 96), cyanGlow);
  waterHalo.rotation.x = Math.PI / 2;
  waterHalo.position.y = 0.2;
  root.add(plazaBase, plazaTop, waterHalo);

  // Central translucent crystalline elevator core rising 23 meters
  const coreShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 22.8, 24), glass);
  coreShaft.position.y = 12.2;
  const innerBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 22.2, 16),
    additive({ color: "#38bdf8", opacity: 0.48 })
  );
  innerBeam.position.y = 12.2;
  root.add(coreShaft, innerBeam);

  // 3 graceful exterior helical architectural ribs spiraling smoothly from base to summit
  for (let s = 0; s < 3; s++) {
    const startAngle = (s / 3) * TAU;
    const pts: THREE.Vector3[] = [];
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const y = 1.1 + t * 21.5;
      const r = 6.2 * (1 - t * 0.56);
      const a = startAngle + t * TAU * 0.85;
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, 0.24, 10, false), travertine);
    const lightRibbon = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 72, 0.06, 6, false),
      additive({ color: s === 0 ? "#38bdf8" : s === 1 ? "#818cf8" : "#ffe4b5", opacity: 0.65 })
    );
    root.add(rib, lightRibbon);
  }

  // 4 Cantilevered Architectural Observation Tiers matching Process Steps 01–04
  const tierSpecs: { focusId: FocusId; y: number; r: number; color: string }[] = [
    { focusId: "proc-1", y: 4.0, r: 6.2, color: "#38bdf8" },
    { focusId: "proc-2", y: 9.5, r: 5.3, color: "#60a5fa" },
    { focusId: "proc-3", y: 14.8, r: 4.4, color: "#818cf8" },
    { focusId: "proc-4", y: 19.6, r: 3.7, color: "#67e8f9" },
  ];

  const tierRings: { ring: THREE.Mesh; haloMat: THREE.MeshBasicMaterial; orbit: THREE.Group; focusId: FocusId }[] = [];

  tierSpecs.forEach((ts, idx) => {
    const tg = new THREE.Group();
    tg.position.y = ts.y;

    const slab = new THREE.Mesh(new THREE.CylinderGeometry(ts.r, ts.r * 0.94, 0.42, 48), stoneDark);
    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(ts.r * 0.96, ts.r * 0.98, 0.14, 48), travertine);
    topCap.position.y = 0.24;
    const glassBalustrade = new THREE.Mesh(new THREE.CylinderGeometry(ts.r * 0.95, ts.r * 0.95, 0.85, 48, 1, true), glass);
    glassBalustrade.position.y = 0.72;

    const haloMat = new THREE.MeshBasicMaterial({ color: ts.color, transparent: true, opacity: 0.5 });
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(ts.r + 0.08, 0.075, 10, 80), haloMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.y = 0.05;

    // Subtle orbiting architectural markers around each tier
    const orbit = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + idx * 0.5;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.95, 0.55), titanium);
      fin.position.set(Math.cos(a) * (ts.r + 0.35), 0.3, Math.sin(a) * (ts.r + 0.35));
      fin.rotation.y = -a;
      orbit.add(fin);
    }

    tg.add(slab, topCap, glassBalustrade, haloRing, orbit);
    root.add(tg);
    tierRings.push({ ring: haloRing, haloMat, orbit, focusId: ts.focusId });
  });

  // Soaring Gothic-Modernist Prague Spire Finial Crown (y = 22 -> 29.5)
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 2.4, 8), titanium);
  crownBase.position.y = 23.6;
  const spireNeedle = new THREE.Mesh(new THREE.ConeGeometry(1.25, 5.8, 8), titanium);
  spireNeedle.position.y = 27.6;
  const beaconOrb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), warmLight);
  beaconOrb.position.y = 30.6;
  const beaconRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 8, 48), cyanGlow);
  beaconRing.rotation.x = Math.PI / 2;
  beaconRing.position.y = 30.6;
  root.add(crownBase, spireNeedle, beaconOrb, beaconRing);

  // Ascending luminous light capsules gliding up the elevator core
  const capsules: THREE.Mesh[] = [];
  const capGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.85, 16);
  for (let i = 0; i < 3; i++) {
    const cap = new THREE.Mesh(capGeo, i % 2 === 0 ? cyanGlow : warmLight);
    root.add(cap);
    capsules.push(cap);
  }

  // Sweeping elevated aerial skybridge connecting Tier IV cleanly toward the Hilltop Acropolis (z = -270)
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 19.4, -3.5),
    new THREE.Vector3(0, 18.8, -14.0),
    new THREE.Vector3(0, 18.0, -27.0),
  ]);
  const bridgeDeck = new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 28, 0.65, 8, false), stoneDark);
  bridgeDeck.scale.set(2.4, 0.35, 1);
  const bridgeLightL = new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 28, 0.06, 6, false), warmLight);
  bridgeLightL.position.x = -1.4;
  bridgeLightL.position.y = 0.25;
  const bridgeLightR = bridgeLightL.clone();
  bridgeLightR.position.x = 1.4;
  root.add(bridgeDeck, bridgeLightL, bridgeLightR);

  return {
    object: root,
    anchor: new THREE.Vector3(LAYOUT.spire.x, 12, LAYOUT.spire.z),
    radius: 24,
    update(f) {
      const atProcess = f.near("process", 1.1);
      tierRings.forEach((tr, i) => {
        const focus = f.focus === tr.focusId ? 1 : f.focus === null && i === 3 ? atProcess : atProcess * 0.45;
        tr.haloMat.opacity = 0.34 + focus * 0.66;
        tr.ring.scale.setScalar(1 + focus * 0.035);
        tr.orbit.rotation.y = f.time * (0.12 + i * 0.03) * (i % 2 ? -1 : 1);
      });
      beaconRing.rotation.z = f.time * 0.5;
      beaconRing.rotation.x = Math.PI / 2 + Math.sin(f.time * 0.7) * 0.25;

      capsules.forEach((c, i) => {
        const phase = (f.time * 0.14 + i / 3) % 1;
        c.position.y = 1.8 + phase * 20.5;
      });
    },
  };
}
