import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LAYOUT } from "../journey";
import type { BuildCtx, Landmark } from "../types";
import { additive, canvasTexture, faceToward, rr, TAU } from "../util";
import { createAWMarkSculpture } from "./monument";

/* ================================================================== 1. HILLTOP OBSERVATORY ASTROLABE (about) */

function createObservatoryAstrolabe(): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.acropolis.x, LAYOUT.acropolisY, LAYOUT.acropolis.z);

  const stone = new THREE.MeshStandardMaterial({ color: "#151f33", roughness: 0.5, metalness: 0.28 });
  const brass = new THREE.MeshPhysicalMaterial({ color: "#d6b889", metalness: 0.9, roughness: 0.2, clearcoat: 1 });
  const titanium = new THREE.MeshPhysicalMaterial({ color: "#dce7f7", metalness: 0.92, roughness: 0.16, clearcoat: 1 });
  const warmGlow = new THREE.MeshBasicMaterial({ color: "#fde68a" });

  // Sculpted Observatory Compass Pedestal (Prague Astronomical Clock / Orloj modern homage)
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.7, 0.55, 36), stone);
  base.position.y = 0.28;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.045, 8, 64), warmGlow);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.58;
  root.add(base, collar);

  // Turning Celestial Astrolabe Sphere above pedestal
  const astro = new THREE.Group();
  astro.position.y = 2.75;

  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.055, 12, 96), brass);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 12, 80), titanium);
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.036, 12, 64), brass);
  r2.rotation.set(0.65, 0.4, 0);
  r3.rotation.set(-0.5, 0.9, 0.3);

  const dial = new THREE.Mesh(
    new THREE.TorusGeometry(1.92, 0.018, 8, 96),
    additive({ color: "#a5b4fc", opacity: 0.55 })
  );
  dial.rotation.x = Math.PI / 2;

  const coreSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 24, 24),
    new THREE.MeshPhysicalMaterial({
      color: "#fde68a",
      emissive: "#f59e0b",
      emissiveIntensity: 0.6,
      metalness: 0.4,
      roughness: 0.15,
    })
  );

  // Meridian degree ticks around outer brass ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), warmGlow);
    tick.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0);
    tick.rotation.z = a + Math.PI / 2;
    r1.add(tick);
  }

  astro.add(r1, r2, r3, dial, coreSun);
  root.add(astro);

  return {
    object: root,
    anchor: LAYOUT.aboutCenter.clone(),
    radius: 6,
    update(f) {
      const near = f.near("about", 1.5);
      r1.rotation.y = f.time * 0.18 + f.px * 0.2 * near;
      r2.rotation.x = f.time * 0.26;
      r2.rotation.z = f.time * 0.14;
      r3.rotation.y = -f.time * 0.34;
      r3.rotation.x = Math.sin(f.time * 0.4) * 0.45;
      astro.position.y = 2.75 + Math.sin(f.time * 1.0) * 0.09;
    },
  };
}

/* ================================================================== 2. HALL OF CREDENTIALS (certs) */

function makeCertTexture(code: string, title: string, subtitle: string, accent: string, kind: 0 | 1 | 2) {
  return canvasTexture(512, 768, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#101a30");
    bg.addColorStop(1, "#090f1e");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    // Subtle crisp border frame
    c.strokeStyle = "rgba(255,255,255,0.14)";
    c.lineWidth = 3;
    rr(c, 22, 22, w - 44, h - 44, 24);
    c.stroke();

    // Top code pill
    c.fillStyle = accent;
    c.font = "600 26px 'JetBrains Mono', monospace";
    c.textAlign = "center";
    c.fillText(code, w / 2, 92);

    // Crisp vector emblem in upper center
    c.save();
    c.translate(w / 2, 285);
    c.strokeStyle = accent;
    c.lineWidth = 5;
    if (kind === 0) {
      // Cambridge Globe
      c.beginPath();
      c.arc(0, 0, 88, 0, TAU);
      c.stroke();
      c.beginPath();
      c.ellipse(0, 0, 44, 88, 0, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(-88, 0);
      c.lineTo(88, 0);
      c.moveTo(-76, -44);
      c.lineTo(76, -44);
      c.moveTo(-76, 44);
      c.lineTo(76, 44);
      c.stroke();
    } else if (kind === 1) {
      // Elements of AI Neural Chip
      rr(c, -66, -66, 132, 132, 20);
      c.stroke();
      rr(c, -30, -30, 60, 60, 10);
      c.stroke();
      for (let i = -36; i <= 36; i += 36) {
        c.beginPath();
        c.moveTo(i, -66);
        c.lineTo(i, -96);
        c.moveTo(i, 66);
        c.lineTo(i, 96);
        c.moveTo(-66, i);
        c.lineTo(-96, i);
        c.moveTo(66, i);
        c.lineTo(96, i);
        c.stroke();
      }
    } else {
      // SSPŠ Cybersecurity Shield
      c.beginPath();
      c.moveTo(0, -96);
      c.lineTo(80, -60);
      c.lineTo(80, 12);
      c.quadraticCurveTo(80, 74, 0, 104);
      c.quadraticCurveTo(-80, 74, -80, 12);
      c.lineTo(-80, -60);
      c.closePath();
      c.stroke();
      c.beginPath();
      c.moveTo(-30, 6);
      c.lineTo(-6, 30);
      c.lineTo(38, -22);
      c.stroke();
    }
    c.restore();

    // Title & subtitle
    c.fillStyle = "#f1f5f9";
    c.font = "700 40px 'Outfit', sans-serif";
    c.fillText(title, w / 2, 500);

    c.fillStyle = "#94a3b8";
    c.font = "500 24px 'Manrope', sans-serif";
    c.fillText(subtitle, w / 2, 558);

    // Accent bar at bottom
    c.fillStyle = accent;
    rr(c, w / 2 - 48, 636, 96, 8, 4);
    c.fill();
  });
}

function createCredentialStelae(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.certsCenter.x, LAYOUT.acropolisY, LAYOUT.certsCenter.z);
  faceToward(root, ctx.camForFocus("about-certs"), 0, LAYOUT.certsCenter);

  const frameMat = new THREE.MeshPhysicalMaterial({ color: "#cbd5e1", metalness: 0.88, roughness: 0.2, clearcoat: 1 });
  const specs: { code: string; title: string; sub: string; accent: string; kind: 0 | 1 | 2; x: number; z: number; ry: number }[] = [
    { code: "01 · B2", title: "Cambridge", sub: "English Proficiency", accent: "#7dd3fc", kind: 0, x: -2.2, z: 0.45, ry: 0.22 },
    { code: "02 · AI", title: "Elements of AI", sub: "ML & AI Principles", accent: "#a78bfa", kind: 1, x: 0, z: 0, ry: 0 },
    { code: "03 · SEC", title: "Cybersecurity", sub: "SSPŠ · Prague", accent: "#38bdf8", kind: 2, x: 2.2, z: 0.45, ry: -0.22 },
  ];

  const stelae: THREE.Group[] = [];
  specs.forEach((s) => {
    const g = new THREE.Group();
    g.position.set(s.x, 2.55, s.z);
    g.rotation.y = s.ry;

    const tex = makeCertTexture(s.code, s.title, s.sub, s.accent, s.kind);
    const body = new THREE.Mesh(new RoundedBoxGeometry(1.78, 2.66, 0.12, 4, 0.05), frameMat);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.66, 2.52),
      new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.84, 0.84, 0.84) })
    );
    face.position.z = 0.065;
    const base = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.95, 0.36, 3, 0.04), new THREE.MeshStandardMaterial({ color: "#151f33", roughness: 0.5 }));
    base.position.y = -2.0;

    g.add(body, face, base);
    root.add(g);
    stelae.push(g);
  });

  return {
    object: root,
    anchor: LAYOUT.certsCenter.clone(),
    radius: 6,
    update(f) {
      stelae.forEach((g, i) => {
        g.position.y = 2.55 + Math.sin(f.time * 1.1 + i * 1.1) * 0.07;
      });
    },
  };
}

/* ================================================================== 3. IDENTITY PAVILION (brand) */

function createBrandPavilion(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.brandCenter.x, LAYOUT.acropolisY, LAYOUT.brandCenter.z);
  faceToward(root, ctx.camForFocus("about-brand"), 0, LAYOUT.brandCenter);

  const frameMat = new THREE.MeshPhysicalMaterial({ color: "#dce7f7", metalness: 0.88, roughness: 0.2, clearcoat: 1 });
  const items = [
    { tex: ctx.assets.logoH, bg: new THREE.Color(0.84, 0.86, 0.9), x: -2.2, z: 0.42, ry: 0.2, imgW: 1.56, imgH: 0.58 },
    { tex: ctx.assets.logoS, bg: new THREE.Color(0.08, 0.12, 0.2), x: 0, z: 0, ry: 0, imgW: 1.24, imgH: 1.33 },
    { tex: ctx.assets.logoM, bg: new THREE.Color(0.16, 0.3, 0.58), x: 2.2, z: 0.42, ry: -0.2, imgW: 1.16, imgH: 1.3 },
  ];

  const plaques: THREE.Group[] = [];
  items.forEach((it) => {
    const g = new THREE.Group();
    g.position.set(it.x, 2.65, it.z);
    g.rotation.y = it.ry;

    const frame = new THREE.Mesh(new RoundedBoxGeometry(1.9, 2.25, 0.12, 4, 0.05), frameMat);
    const backing = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 2.1), new THREE.MeshBasicMaterial({ color: it.bg }));
    backing.position.z = 0.064;
    const logo = new THREE.Mesh(
      new THREE.PlaneGeometry(it.imgW, it.imgH),
      new THREE.MeshBasicMaterial({ map: it.tex, transparent: true, color: new THREE.Color(0.86, 0.86, 0.86) })
    );
    logo.position.z = 0.072;
    const stand = new THREE.Mesh(new RoundedBoxGeometry(0.9, 1.4, 0.32, 3, 0.04), new THREE.MeshStandardMaterial({ color: "#151f33", roughness: 0.5 }));
    stand.position.y = -1.9;

    g.add(frame, backing, logo, stand);
    root.add(g);
    plaques.push(g);
  });

  return {
    object: root,
    anchor: LAYOUT.brandCenter.clone(),
    radius: 6,
    update(f) {
      plaques.forEach((p, i) => {
        p.position.y = 2.65 + Math.sin(f.time * 1.05 + i * 1.2) * 0.07;
      });
    },
  };
}

/* ================================================================== 4. DAWN SKY-PIER BEACON (contact) */

function createDawnBeacon(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.finale.x, LAYOUT.acropolisY, LAYOUT.finale.z);

  const { mark } = createAWMarkSculpture({ warm: true, scale: 1.15 });
  mark.position.y = 4.5;
  faceToward(mark, ctx.camAt("contact"), 0, LAYOUT.finale);
  root.add(mark);

  // Radiant golden solar arch halo framing the Dawn Beacon against the rising sun!
  const solarArch = new THREE.Mesh(
    new THREE.TorusGeometry(4.2, 0.075, 12, 120),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 1.32, 0.72) })
  );
  solarArch.position.y = 4.5;

  const innerHalo = new THREE.Mesh(
    new THREE.TorusGeometry(3.3, 0.032, 10, 96),
    additive({ color: "#7dd3fc", opacity: 0.55 })
  );
  innerHalo.position.y = 4.5;

  const skyBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 1.2, 22, 24, 1, true),
    additive({ color: "#f7c77a", opacity: 0.08, side: THREE.DoubleSide })
  );
  skyBeam.position.y = 11.5;

  root.add(solarArch, innerHalo, skyBeam);

  // Dedicated warm golden sunlight accent illuminating the Dawn Beacon
  const dawnLight = new THREE.PointLight("#fde68a", 8.5, 22, 1.8);
  dawnLight.position.set(0, 5.5, 4.5);
  root.add(dawnLight);

  return {
    object: root,
    anchor: LAYOUT.finale.clone(),
    radius: 10,
    update(f) {
      const near = f.near("contact", 1.8);
      mark.position.y = 4.5 + Math.sin(f.time * 0.95) * 0.14;
      mark.rotation.y = Math.sin(f.time * 0.45) * 0.15 + f.px * 0.22 * near;
      innerHalo.rotation.z = f.time * 0.22;
      innerHalo.rotation.y = Math.sin(f.time * 0.35) * 0.25;
      solarArch.rotation.z = -f.time * 0.06;
    },
  };
}

export function createAcropolisLandmarks(ctx: BuildCtx): Landmark[] {
  return [
    createObservatoryAstrolabe(),
    createCredentialStelae(ctx),
    createBrandPavilion(ctx),
    createDawnBeacon(ctx),
  ];
}
