import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { FocusId } from "../../stops";
import { createClientLandmarks } from "../landmarks/clients";
import { createAWMarkSculpture } from "../landmarks/monument";
import { createServiceLandmarks } from "../landmarks/services";
import type { BuildCtx, Landmark } from "../types";
import { additive, canvasTexture, easeOut3, faceToward, rr, TAU } from "../util";
import { SA_LAYOUT } from "./journey";

/* ================================================================== 1. GROVE STREET AW MONUMENT (HERO) */

function createGroveMonument(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(SA_LAYOUT.mark.x, 0, SA_LAYOUT.mark.z);

  const concrete = new THREE.MeshStandardMaterial({ color: "#78726a", roughness: 0.65, metalness: 0.1 });
  const darkAsphalt = new THREE.MeshStandardMaterial({ color: "#1a1d26", roughness: 0.68, metalness: 0.18 });
  const groveGreenGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.8, 0.72) });
  const goldGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.38, 0.55) });

  // Crisp square Grove Street cul-de-sac centerpiece plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.36, 7.2), concrete);
  base.position.y = 0.18;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.18, 6.0), darkAsphalt);
  pad.position.y = 0.44;
  // Glowing square Grove-emerald & sunset-gold GTA mission marker rim
  const barX = new THREE.BoxGeometry(6.16, 0.06, 0.06);
  const barZ = new THREE.BoxGeometry(0.06, 0.06, 6.16);
  const b1 = new THREE.Mesh(barX, goldGlow); b1.position.set(0, 0.54, 3.05);
  const b2 = new THREE.Mesh(barX, goldGlow); b2.position.set(0, 0.54, -3.05);
  const b3 = new THREE.Mesh(barZ, goldGlow); b3.position.set(3.05, 0.54, 0);
  const b4 = new THREE.Mesh(barZ, goldGlow); b4.position.set(-3.05, 0.54, 0);
  root.add(base, pad, b1, b2, b3, b4);

  // Subtle GTA-style translucent vertical glowing mission beacon column inside the square pad
  const markerBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 2.2, 1.8, 24, 1, true),
    additive({ color: "#4ade80", opacity: 0.12, side: THREE.DoubleSide })
  );
  markerBeam.position.y = 1.4;
  root.add(markerBeam);

  // Gleaming Chrome & Gold-Cobalt AW Monogram Sculpture
  const { mark, gA, gW, edgeA, edgeW } = createAWMarkSculpture({ warm: true, scale: 0.98 });
  mark.position.y = SA_LAYOUT.mark.y;
  faceToward(mark, ctx.camAt("hero"), 0, SA_LAYOUT.mark);
  root.add(mark);

  // Clean spinning pickup halo ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.025, 8, 96), groveGreenGlow);
  ring.position.y = SA_LAYOUT.mark.y;
  ring.rotation.x = 1.28;
  root.add(ring);

  return {
    object: root,
    anchor: SA_LAYOUT.mark.clone(),
    radius: 6,
    update(f) {
      const introE = easeOut3(f.intro);
      const near = f.near("hero", 1.2);
      const split = (1 - introE) * 2.1;
      gA.position.set(-split * 0.5, 0, 0);
      gW.position.set(split * 0.5, 0, 0);

      mark.position.y = SA_LAYOUT.mark.y + Math.sin(f.time * 1.1) * 0.1;
      mark.rotation.y = (1 - introE) * Math.PI * 1.2 + f.px * 0.18 * near + Math.sin(f.time * 0.45) * 0.08;
      mark.scale.setScalar(0.98 * (0.72 + 0.28 * introE));
      (edgeA.material as THREE.LineBasicMaterial).opacity = 0.22 + (1 - introE) * 0.5;
      (edgeW.material as THREE.LineBasicMaterial).opacity = 0.22 + (1 - introE) * 0.5;

      ring.rotation.z = f.time * 0.32;
      ring.rotation.y = Math.sin(f.time * 0.5) * 0.25;
    },
  };
}

/* ================================================================== 2. DOWNTOWN CYLINDRICAL MAZE TOWER & HELIPAD (PROCESS) */

function createMazeTower(): Landmark {
  const root = new THREE.Group();
  root.position.copy(SA_LAYOUT.tower);

  const sandstone = new THREE.MeshStandardMaterial({ color: "#9c9184", roughness: 0.52, metalness: 0.16 });
  const glassDark = new THREE.MeshPhysicalMaterial({
    color: "#1e2a42",
    roughness: 0.16,
    metalness: 0.55,
    clearcoat: 1,
  });
  const warmGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.38, 0.72) });

  // Ground plaza base
  const plaza = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.8, 18.5), new THREE.MeshStandardMaterial({ color: "#1c202c", roughness: 0.6 }));
  plaza.position.y = 0.4;
  root.add(plaza);

  // Iconic Stepped Fluted Cylindrical Los Santos Skyscraper (Maze Bank / US Bank Tower homage!)
  const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 11.5, 24), glassDark);
  shaft1.position.y = 6.2;
  const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(4.7, 5.2, 8.8, 24), glassDark);
  shaft2.position.y = 15.6;
  const shaft3 = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 5.2, 24), glassDark);
  shaft3.position.y = 21.8;
  root.add(shaft1, shaft2, shaft3);

  // Vertical Art-Deco travertine architectural fins rising cleanly up the cylindrical tower
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 21.5, 0.72), sandstone);
    fin.position.set(Math.cos(a) * 5.05, 11.2, Math.sin(a) * 5.05);
    fin.rotation.y = -a;
    root.add(fin);
  }

  // Stepped Iconic White Illuminated Crown Ring + Rooftop Helipad ("H")!
  const crownRim = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.25, 1.2, 24), sandstone);
  crownRim.position.y = 24.4;
  const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(4.52, 0.09, 10, 64), warmGlow);
  crownHalo.rotation.x = Math.PI / 2;
  crownHalo.position.y = 25.05;

  // Authentic Painted Helipad Texture ("H" inside yellow-gold circle!)
  const heliTex = canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = "#181d28";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#f59e0b";
    c.lineWidth = 22;
    c.beginPath();
    c.arc(w / 2, h / 2, 198, 0, TAU);
    c.stroke();
    c.fillStyle = "#f8fafc";
    c.font = "800 240px 'Outfit', sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("H", w / 2, h / 2 + 12);
  });
  const helipad = new THREE.Mesh(
    new THREE.CircleGeometry(4.1, 32),
    new THREE.MeshBasicMaterial({ map: heliTex, color: new THREE.Color(0.88, 0.88, 0.88) })
  );
  helipad.rotation.x = -Math.PI / 2;
  helipad.position.y = 25.05;
  root.add(crownRim, crownHalo, helipad);

  // 4 Interactive Illuminated Setback Observation Rings corresponding to Process Steps 01–04
  const tierSpecs: { focusId: FocusId; y: number; r: number; col: string }[] = [
    { focusId: "proc-1", y: 4.2, r: 6.35, col: "#f59e0b" },
    { focusId: "proc-2", y: 10.0, r: 5.85, col: "#fb923c" },
    { focusId: "proc-3", y: 15.4, r: 5.15, col: "#fbbf24" },
    { focusId: "proc-4", y: 20.6, r: 4.45, col: "#fde68a" },
  ];

  const rings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; focusId: FocusId }[] = [];
  tierSpecs.forEach((ts) => {
    const mat = new THREE.MeshBasicMaterial({ color: ts.col, transparent: true, opacity: 0.45 });
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(ts.r, 0.1, 10, 72), mat);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.y = ts.y;
    root.add(mesh);
    rings.push({ mesh, mat, focusId: ts.focusId });
  });

  return {
    object: root,
    anchor: new THREE.Vector3(SA_LAYOUT.tower.x, 14, SA_LAYOUT.tower.z),
    radius: 22,
    update(f) {
      const atProc = f.near("process", 1.1);
      rings.forEach((r, i) => {
        const focus = f.focus === r.focusId ? 1 : f.focus === null && i === 3 ? atProc : atProc * 0.4;
        r.mat.opacity = 0.35 + focus * 0.65;
        r.mesh.scale.setScalar(1 + focus * 0.03);
      });
    },
  };
}

/* ================================================================== 3. VINEWOOD OBSERVATORY, CREDENTIALS & BRAND (ABOUT) */

function makeCertTex(code: string, title: string, sub: string, accent: string) {
  return canvasTexture(512, 768, (c, w, h) => {
    c.fillStyle = "#121622";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(255,255,255,0.16)";
    c.lineWidth = 4;
    c.strokeRect(20, 20, w - 40, h - 40);
    c.fillStyle = accent;
    c.fillRect(20, 20, w - 40, 12);
    c.font = "700 28px 'JetBrains Mono', monospace";
    c.textAlign = "center";
    c.fillText(code, w / 2, 118);
    c.fillStyle = "#f8fafc";
    c.font = "800 44px 'Outfit', sans-serif";
    c.fillText(title, w / 2, 360);
    c.fillStyle = "#cbd5e1";
    c.font = "500 26px 'Manrope', sans-serif";
    c.fillText(sub, w / 2, 424);
    c.fillStyle = accent;
    rr(c, w / 2 - 54, 580, 108, 8, 0);
    c.fill();
  });
}

function createVinewoodLandmarks(ctx: BuildCtx): Landmark[] {
  const ay = SA_LAYOUT.vinewoodY;

  // 1) Griffith / Vinewood Observatory Brass Astrolabe standing cleanly before the giant ALFONS sign!
  const obsRoot = new THREE.Group();
  obsRoot.position.set(SA_LAYOUT.vinewood.x, ay, SA_LAYOUT.vinewood.z);
  const brass = new THREE.MeshPhysicalMaterial({ color: "#e5c17b", metalness: 0.9, roughness: 0.2, clearcoat: 1 });
  const stone = new THREE.MeshStandardMaterial({ color: "#1c202c", roughness: 0.55 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, 4.4), stone);
  base.position.y = 0.28;
  obsRoot.add(base);

  const astro = new THREE.Group();
  astro.position.y = 2.65;
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.055, 10, 84), brass);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.045, 10, 72), new THREE.MeshPhysicalMaterial({ color: "#e2e8f0", metalness: 0.9, roughness: 0.18 }));
  r2.rotation.set(0.7, 0.4, 0);
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 24, 24),
    new THREE.MeshPhysicalMaterial({ color: "#fde68a", emissive: "#f59e0b", emissiveIntensity: 0.6, roughness: 0.18 })
  );
  astro.add(r1, r2, orb);
  obsRoot.add(astro);

  const obsLandmark: Landmark = {
    object: obsRoot,
    anchor: SA_LAYOUT.aboutCenter.clone(),
    radius: 6,
    update(f) {
      r1.rotation.y = f.time * 0.22;
      r2.rotation.x = f.time * 0.3;
      r2.rotation.z = f.time * 0.14;
      astro.position.y = 2.65 + Math.sin(f.time * 1.0) * 0.09;
    },
  };

  // 2) 3 Crisp Square Credential Stelae on left wing
  const certsRoot = new THREE.Group();
  certsRoot.position.set(SA_LAYOUT.certsCenter.x, ay, SA_LAYOUT.certsCenter.z);
  faceToward(certsRoot, ctx.camForFocus("about-certs"), 0, SA_LAYOUT.certsCenter);
  const frameMat = new THREE.MeshPhysicalMaterial({ color: "#cbd5e1", metalness: 0.85, roughness: 0.22 });
  const certList = [
    { code: "01 // B2", title: "Cambridge", sub: "English Proficiency", accent: "#f59e0b", x: -2.2, z: 0.35, ry: 0.2 },
    { code: "02 // AI", title: "Elements of AI", sub: "ML & AI Principles", accent: "#fb923c", x: 0, z: 0, ry: 0 },
    { code: "03 // SEC", title: "Cybersecurity", sub: "SSPŠ · Prague", accent: "#38bdf8", x: 2.2, z: 0.35, ry: -0.2 },
  ];
  certList.forEach((c) => {
    const g = new THREE.Group();
    g.position.set(c.x, 2.55, c.z);
    g.rotation.y = c.ry;
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.66, 0.12), frameMat);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.66, 2.52),
      new THREE.MeshBasicMaterial({ map: makeCertTex(c.code, c.title, c.sub, c.accent), color: new THREE.Color(0.88, 0.88, 0.88) })
    );
    face.position.z = 0.065;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.1, 0.34), stone);
    ped.position.y = -1.95;
    g.add(body, face, ped);
    certsRoot.add(g);
  });

  // 3) 3 Brand Logo Plaques on right wing
  const brandRoot = new THREE.Group();
  brandRoot.position.set(SA_LAYOUT.brandCenter.x, ay, SA_LAYOUT.brandCenter.z);
  faceToward(brandRoot, ctx.camForFocus("about-brand"), 0, SA_LAYOUT.brandCenter);
  [
    { tex: ctx.assets.logoH, bg: new THREE.Color(0.88, 0.88, 0.9), x: -2.2, z: 0.35, ry: 0.2, w: 1.56, h: 0.58 },
    { tex: ctx.assets.logoS, bg: new THREE.Color(0.08, 0.11, 0.18), x: 0, z: 0, ry: 0, w: 1.24, h: 1.33 },
    { tex: ctx.assets.logoM, bg: new THREE.Color(0.24, 0.19, 0.12), x: 2.2, z: 0.35, ry: -0.2, w: 1.16, h: 1.3 },
  ].forEach((b) => {
    const g = new THREE.Group();
    g.position.set(b.x, 2.65, b.z);
    g.rotation.y = b.ry;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.25, 0.12), frameMat);
    const backing = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 2.1), new THREE.MeshBasicMaterial({ color: b.bg }));
    backing.position.z = 0.064;
    const logo = new THREE.Mesh(
      new THREE.PlaneGeometry(b.w, b.h),
      new THREE.MeshBasicMaterial({ map: b.tex, transparent: true, color: new THREE.Color(0.9, 0.9, 0.9) })
    );
    logo.position.z = 0.072;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.35, 0.32), stone);
    ped.position.y = -1.85;
    g.add(frame, backing, logo, ped);
    brandRoot.add(g);
  });

  // 4) Santa Maria Ocean Pier Sunset AW Beacon (Contact!)
  const pierRoot = new THREE.Group();
  pierRoot.position.set(SA_LAYOUT.finale.x, SA_LAYOUT.pierY, SA_LAYOUT.finale.z);
  const { mark } = createAWMarkSculpture({ warm: true, scale: 1.15 });
  mark.position.y = 4.3;
  faceToward(mark, ctx.camAt("contact"), 0, SA_LAYOUT.finale);
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(4.1, 0.08, 12, 120),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.28, 0.55) })
  );
  arch.position.y = 4.3;
  const inner = new THREE.Mesh(
    new THREE.TorusGeometry(3.2, 0.032, 10, 96),
    additive({ color: "#fb923c", opacity: 0.6 })
  );
  inner.position.y = 4.3;
  const pierLight = new THREE.PointLight("#ffcb77", 8.5, 22, 1.8);
  pierLight.position.set(0, 5.2, 4.5);
  pierRoot.add(mark, arch, inner, pierLight);

  return [
    obsLandmark,
    { object: certsRoot, anchor: SA_LAYOUT.certsCenter.clone(), radius: 6 },
    { object: brandRoot, anchor: SA_LAYOUT.brandCenter.clone(), radius: 6 },
    {
      object: pierRoot,
      anchor: SA_LAYOUT.finale.clone(),
      radius: 10,
      update(f) {
        const near = f.near("contact", 1.2);
        mark.position.y = 4.3 + Math.sin(f.time * 0.95) * 0.14;
        mark.rotation.y = Math.sin(f.time * 0.45) * 0.15 + f.px * 0.2 * near;
        inner.rotation.z = f.time * 0.22;
      },
    },
  ];
}

export function createSanAndreasLandmarks(ctx: BuildCtx): Landmark[] {
  // Reuse our crisp architectural Service Plazas & Razor-Sharp Client Website Showcases cleanly in Los Santos!
  const svc = createServiceLandmarks(ctx);
  const clients = createClientLandmarks(ctx);
  // Subtle rounded box check not needed — all client displays sit on crisp square platforms!
  void RoundedBoxGeometry;

  return [
    createGroveMonument(ctx),
    ...svc,
    ...clients,
    createMazeTower(),
    ...createVinewoodLandmarks(ctx),
  ];
}
