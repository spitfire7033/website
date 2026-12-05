import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import markSvg from "../../assets/mark.svg?raw";
import { LAYOUT } from "../journey";
import type { BuildCtx, Landmark } from "../types";
import { additive, easeOut3, faceToward, TAU } from "../util";

/**
 * Reusable sculpted 3D Alfons Walker Monogram from the true brand SVG.
 * Returns separated A and W sub-groups + fine wireframe edges so it can assemble cleanly.
 */
export function buildAWMarkGeometry() {
  const data = new SVGLoader().parse(markSvg);
  const rawShapes: THREE.Shape[] = [];
  data.paths.forEach((p) => rawShapes.push(...p.toShapes()));

  const flipped = rawShapes.map((s) => {
    const pts = s.extractPoints(18);
    const shape = new THREE.Shape(pts.shape.map((v) => new THREE.Vector2(v.x, -v.y)));
    pts.holes.forEach((h) => shape.holes.push(new THREE.Path(h.map((v) => new THREE.Vector2(v.x, -v.y)))));
    return shape;
  });

  const DEPTH = 110;
  const geos = flipped.map((shape) =>
    new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 15,
      bevelSize: 10,
      bevelSegments: 5,
      curveSegments: 22,
    })
  );

  const box = new THREE.Box3();
  geos.forEach((g) => {
    g.computeBoundingBox();
    box.union(g.boundingBox!);
  });
  const c = box.getCenter(new THREE.Vector3());
  const unit = 3.2 / Math.max(0.001, box.max.y - box.min.y);
  geos.forEach((g) => {
    g.translate(-c.x, -c.y, -DEPTH / 2);
    g.scale(unit, unit, unit);
  });

  // Sort left = A, right = W
  geos.sort((a, b) => {
    a.computeBoundingBox();
    b.computeBoundingBox();
    return a.boundingBox!.min.x - b.boundingBox!.min.x;
  });

  return geos;
}

export function createAWMarkSculpture(opts: { warm?: boolean; scale?: number } = {}) {
  const geos = buildAWMarkGeometry();
  const warm = Boolean(opts.warm);

  const matA = new THREE.MeshPhysicalMaterial({
    color: warm ? 0xfff6e5 : 0xeaf2ff,
    metalness: 0.92,
    roughness: 0.14,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.5,
  });

  const matW = new THREE.MeshPhysicalMaterial({
    color: warm ? 0x3b82f6 : 0x2558d9,
    metalness: 0.88,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.65,
  });

  const meshA = new THREE.Mesh(geos[0], matA);
  const meshW = new THREE.Mesh(geos[1] ?? geos[0].clone(), matW);

  const edgeA = new THREE.LineSegments(
    new THREE.EdgesGeometry(geos[0], 34),
    new THREE.LineBasicMaterial({
      color: warm ? 0xfde68a : 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const edgeW = new THREE.LineSegments(
    new THREE.EdgesGeometry(geos[1] ?? geos[0], 34),
    new THREE.LineBasicMaterial({
      color: warm ? 0x7dd3fc : 0x818cf8,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  edgeA.scale.setScalar(1.015);
  edgeW.scale.setScalar(1.015);

  const gA = new THREE.Group();
  gA.add(meshA, edgeA);
  const gW = new THREE.Group();
  gW.add(meshW, edgeW);

  const mark = new THREE.Group();
  mark.add(gA, gW);
  if (opts.scale) mark.scale.setScalar(opts.scale);

  return { mark, gA, gW, edgeA, edgeW };
}

/**
 * Zone 0 — Hero Riverfront Gateway Monument rising from a circular stone-and-water plaza.
 */
export function createHeroMonument(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.mark.x, 0, LAYOUT.mark.z);

  const stoneDark = new THREE.MeshStandardMaterial({ color: "#111a2c", roughness: 0.62, metalness: 0.25 });
  const travertine = new THREE.MeshStandardMaterial({ color: "#687080", roughness: 0.6, metalness: 0.14 });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.65, 1.5, 1.95) });
  const warmGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.4, 0.9) });

  // Crisp square architectural water-plaza pedestal matching Alfons's square architectural aesthetic
  const baseTier = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.58, 8.2), stoneDark);
  baseTier.position.y = 0.29;
  const upperTier = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.34, 6.6), travertine);
  upperTier.position.y = 0.72;
  const buildSquareTrim = (size: number, y: number, mat: THREE.Material, thick = 0.06) => {
    const g = new THREE.Group();
    const h = size / 2;
    const barX = new THREE.BoxGeometry(size + thick, thick, thick);
    const barZ = new THREE.BoxGeometry(thick, thick, size + thick);
    const b1 = new THREE.Mesh(barX, mat); b1.position.set(0, y, h);
    const b2 = new THREE.Mesh(barX, mat); b2.position.set(0, y, -h);
    const b3 = new THREE.Mesh(barZ, mat); b3.position.set(h, y, 0);
    const b4 = new THREE.Mesh(barZ, mat); b4.position.set(-h, y, 0);
    g.add(b1, b2, b3, b4);
    return g;
  };
  const waterHalo = buildSquareTrim(8.3, 0.14, cyanGlow, 0.07);
  const plinthHalo = buildSquareTrim(6.66, 0.9, warmGlow, 0.055);
  root.add(baseTier, upperTier, waterHalo, plinthHalo);

  // Sculptural floating AW Monogram
  const { mark, gA, gW, edgeA, edgeW } = createAWMarkSculpture({ scale: 0.98 });
  mark.position.y = LAYOUT.mark.y;
  faceToward(mark, ctx.camAt("hero"), 0, LAYOUT.mark);
  root.add(mark);

  // Delicate architectural celestial rings orbiting the monogram
  const rings = new THREE.Group();
  rings.position.y = LAYOUT.mark.y;
  const ringSpecs = [
    { r: 2.55, t: 0.014, c: 0x38bdf8, tilt: [1.18, 0.25], spd: 0.16 },
    { r: 3.05, t: 0.011, c: 0x818cf8, tilt: [0.58, 1.05], spd: -0.12 },
    { r: 3.55, t: 0.008, c: 0xffe4b5, tilt: [1.55, -0.55], spd: 0.09 },
  ];
  const ringMats: THREE.MeshBasicMaterial[] = [];
  ringSpecs.forEach((d) => {
    const m = additive({ color: d.c, opacity: 0.42 });
    ringMats.push(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(d.r, d.t, 8, 160), m);
    ring.rotation.set(d.tilt[0], d.tilt[1], 0);
    ring.userData.spd = d.spd;
    const sat = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshBasicMaterial({ color: d.c }));
    sat.position.set(d.r, 0, 0);
    ring.add(sat);
    rings.add(ring);
  });
  root.add(rings);

  // Four subtle architectural uplight bollards placed around the perimeter of the circular stone plaza
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + Math.PI / 4;
    const bx = Math.cos(a) * 3.85;
    const bz = Math.sin(a) * 3.85;
    const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.65, 8), stoneDark);
    bollard.position.set(bx, 0.85, bz);
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.14, 8), warmGlow);
    bulb.position.set(bx, 1.15, bz);
    root.add(bollard, bulb);
  }

  return {
    object: root,
    anchor: LAYOUT.mark.clone(),
    radius: 6,
    update(f) {
      const introE = easeOut3(f.intro);
      const near = f.near("hero", 1.8);

      // Smooth sculptural assembly during opening intro
      const split = (1 - introE) * 2.2;
      gA.position.set(-split * 0.5, 0, Math.sin(f.time * 0.6) * 0.04 * (1 - introE));
      gW.position.set(split * 0.5, 0, -Math.sin(f.time * 0.6) * 0.04 * (1 - introE));

      mark.position.y = LAYOUT.mark.y + Math.sin(f.time * 1.1) * 0.11;
      mark.rotation.y = (1 - introE) * Math.PI * 1.35 + f.px * 0.18 * near + Math.sin(f.time * 0.45) * 0.08;
      mark.rotation.x = f.py * 0.08 * near;
      mark.scale.setScalar(0.98 * (0.72 + 0.28 * introE));

      (edgeA.material as THREE.LineBasicMaterial).opacity = 0.2 + (1 - introE) * 0.55;
      (edgeW.material as THREE.LineBasicMaterial).opacity = 0.2 + (1 - introE) * 0.55;

      rings.children.forEach((r, idx) => {
        r.rotation.z += f.dt * (r.userData.spd as number) * (1 + Math.min(2, Math.abs(f.vel) * 0.4));
        ringMats[idx].opacity = (0.36 - idx * 0.07) * introE * (0.35 + 0.65 * near);
      });
    },
  };
}
