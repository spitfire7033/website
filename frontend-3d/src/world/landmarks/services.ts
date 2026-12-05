import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LAYOUT } from "../journey";
import type { BuildCtx, Landmark } from "../types";
import { additive, canvasTexture, faceToward, rr, TAU } from "../util";

/**
 * Helper: builds a clean cantilevered SQUARE architectural waterfront terrace projecting
 * from the nearest Neo-Prague embankment out into the river, matching the main site's square aesthetic.
 */
function buildWaterfrontDeck(side: -1 | 1, accentHex: string) {
  const deck = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: "#111a2c", roughness: 0.62, metalness: 0.22 });
  const travertine = new THREE.MeshStandardMaterial({ color: "#5e6778", roughness: 0.6, metalness: 0.14 });
  const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });

  // Crisp square waterfront terrace slab resting cleanly on piers in water
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.35, 7.2), stone);
  plinth.position.y = 0.67;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.22, 6.7), travertine);
  cap.position.y = 1.44;
  const barX = new THREE.BoxGeometry(6.82, 0.055, 0.055);
  const barZ = new THREE.BoxGeometry(0.055, 0.055, 6.82);
  const t1 = new THREE.Mesh(barX, accentMat); t1.position.set(0, 1.56, 3.4);
  const t2 = new THREE.Mesh(barX, accentMat); t2.position.set(0, 1.56, -3.4);
  const t3 = new THREE.Mesh(barZ, accentMat); t3.position.set(3.4, 1.56, 0);
  const t4 = new THREE.Mesh(barZ, accentMat); t4.position.set(-3.4, 1.56, 0);

  // Walkway bridge arm connecting cleanly back to the x = ±14.5 river embankment
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.65, 2.8), stone);
  bridge.position.set(side * 4.8, 1.22, 0);
  const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.14, 2.4), travertine);
  bridgeTop.position.set(side * 4.8, 1.58, 0);

  deck.add(plinth, cap, t1, t2, t3, t4, bridge, bridgeTop);
  return deck;
}

/* ================================================================== 1. DESIGN ATELIER PLAZA (svc-web) */

function createWebAtelier(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.web.x, 0, LAYOUT.web.z);
  root.add(buildWaterfrontDeck(-1, "#38bdf8"));

  const sculpture = new THREE.Group();
  sculpture.position.y = LAYOUT.web.y;
  faceToward(sculpture, ctx.camForFocus("svc-web"), 0, LAYOUT.web);
  root.add(sculpture);

  // Crisp architectural wireframe UI texture (editorial design blueprint feel)
  const uiTex = canvasTexture(1024, 640, (c, w, h) => {
    c.fillStyle = "#0b1324";
    c.fillRect(0, 0, w, h);
    // subtle grid
    c.strokeStyle = "rgba(56,189,248,0.09)";
    c.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(w, y);
      c.stroke();
    }
    // top nav bar
    c.fillStyle = "rgba(255,255,255,0.06)";
    c.fillRect(0, 0, w, 58);
    ["#f87171", "#fbbf24", "#34d399"].forEach((col, i) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(28 + i * 20, 29, 6, 0, TAU);
      c.fill();
    });
    // sleek layout hero wireframe
    const grad = c.createLinearGradient(64, 110, 480, 260);
    grad.addColorStop(0, "#38bdf8");
    grad.addColorStop(1, "#818cf8");
    c.fillStyle = grad;
    rr(c, 64, 110, 390, 24, 12);
    c.fill();
    c.fillStyle = "rgba(226,232,240,0.85)";
    rr(c, 64, 152, 290, 16, 8);
    c.fill();
    c.fillStyle = "rgba(148,163,184,0.35)";
    rr(c, 64, 194, 340, 11, 5);
    c.fill();
    rr(c, 64, 218, 280, 11, 5);
    c.fill();
    // CTA pill
    c.fillStyle = "#38bdf8";
    rr(c, 64, 260, 145, 38, 19);
    c.fill();
    // Right hero visual block
    const cardGrad = c.createLinearGradient(530, 100, 950, 380);
    cardGrad.addColorStop(0, "rgba(56,189,248,0.28)");
    cardGrad.addColorStop(1, "rgba(129,140,248,0.22)");
    c.fillStyle = cardGrad;
    rr(c, 530, 102, 424, 270, 20);
    c.fill();
    c.strokeStyle = "rgba(125,211,252,0.45)";
    c.lineWidth = 2;
    c.stroke();
    // 3 bento cards below
    [0, 1, 2].forEach((i) => {
      c.fillStyle = "rgba(255,255,255,0.055)";
      rr(c, 64 + i * 308, 412, 280, 172, 16);
      c.fill();
      c.strokeStyle = "rgba(148,163,184,0.22)";
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = i === 0 ? "#38bdf8" : i === 1 ? "#818cf8" : "#67e8f9";
      rr(c, 88 + i * 308, 438, 44, 10, 5);
      c.fill();
      c.fillStyle = "rgba(226,232,240,0.45)";
      rr(c, 88 + i * 308, 470, 190, 10, 5);
      c.fill();
      rr(c, 88 + i * 308, 496, 150, 10, 5);
      c.fill();
    });
  });

  const frameMat = new THREE.MeshPhysicalMaterial({
    color: "#dce7f7",
    metalness: 0.85,
    roughness: 0.2,
    clearcoat: 1,
  });

  // Main floating architectural browser frame
  const desktop = new THREE.Group();
  const body = new THREE.Mesh(new RoundedBoxGeometry(3.7, 2.35, 0.14, 4, 0.05), frameMat);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.48, 2.15),
    new THREE.MeshBasicMaterial({ map: uiTex, toneMapped: false })
  );
  screen.position.z = 0.075;
  desktop.add(body, screen);
  sculpture.add(desktop);

  // Floating translucent responsive glass mobile layer & accent cards parallaxed in front/behind
  const glassCardMat = new THREE.MeshPhysicalMaterial({
    color: "#38bdf8",
    metalness: 0.15,
    roughness: 0.12,
    transmission: 0.65,
    transparent: true,
    opacity: 0.55,
  });
  const backFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(4.2, 2.8, 0.08)),
    new THREE.LineBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.45 })
  );
  backFrame.position.z = -0.55;
  sculpture.add(backFrame);

  const phone = new THREE.Group();
  phone.position.set(1.82, -0.42, 0.52);
  phone.rotation.y = -0.22;
  const pBody = new THREE.Mesh(new RoundedBoxGeometry(0.92, 1.82, 0.09, 4, 0.05), frameMat);
  const pScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.66), glassCardMat);
  pScreen.position.z = 0.05;
  phone.add(pBody, pScreen);
  sculpture.add(phone);

  const floatBadge = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.42, 0.06, 3, 0.03), glassCardMat);
  floatBadge.position.set(-1.68, 0.96, 0.48);
  sculpture.add(floatBadge);

  return {
    object: root,
    anchor: LAYOUT.web.clone(),
    radius: 6,
    update(f) {
      const near = Math.max(f.near("services", 1.2), f.focus === "svc-web" ? 1 : 0);
      sculpture.position.y = LAYOUT.web.y + Math.sin(f.time * 1.15) * 0.1;
      desktop.rotation.y = Math.sin(f.time * 0.5) * 0.08 + f.px * 0.12 * near;
      desktop.rotation.x = f.py * 0.06 * near;
      phone.position.y = -0.42 + Math.sin(f.time * 1.3 + 1.2) * 0.12;
      floatBadge.position.y = 0.96 + Math.cos(f.time * 1.2) * 0.09;
      backFrame.rotation.z = Math.sin(f.time * 0.35) * 0.03;
    },
  };
}

/* ================================================================== 2. KINETIC COURTYARD (svc-apps) */

function createAppsCourtyard(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.apps.x, 0, LAYOUT.apps.z);
  root.add(buildWaterfrontDeck(1, "#60a5fa"));

  const sculpture = new THREE.Group();
  sculpture.position.y = LAYOUT.apps.y + 0.1;
  faceToward(sculpture, ctx.camForFocus("svc-apps"), 0, LAYOUT.apps);
  root.add(sculpture);

  const titanium = new THREE.MeshPhysicalMaterial({
    color: "#d4e4f7",
    metalness: 0.9,
    roughness: 0.18,
    clearcoat: 1,
  });
  const cobalt = new THREE.MeshPhysicalMaterial({
    color: "#2563eb",
    metalness: 0.85,
    roughness: 0.2,
    clearcoat: 1,
  });
  const glow = new THREE.MeshBasicMaterial({ color: "#7dd3fc" });

  // Interlocking precision kinetic rings (symbolizing custom interactive apps & workflow automation)
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.085, 16, 96), titanium);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.075, 16, 80), cobalt);
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.055, 16, 64), titanium);
  r2.rotation.set(0.8, 0.5, 0);
  r3.rotation.set(-0.6, 1.1, 0.4);
  sculpture.add(r1, r2, r3);

  // Central machined core + 8 orbiting modular automation blocks
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), cobalt);
  const coreWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.54, 0)),
    new THREE.LineBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.75 })
  );
  sculpture.add(core, coreWire);

  const modules = new THREE.Group();
  const modGeo = new RoundedBoxGeometry(0.32, 0.32, 0.32, 3, 0.04);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const m = new THREE.Mesh(modGeo, i % 2 === 0 ? titanium : cobalt);
    m.position.set(Math.cos(a) * 2.15, Math.sin(a * 2) * 0.42, Math.sin(a) * 2.15);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), glow);
    dot.position.y = 0.24;
    m.add(dot);
    modules.add(m);
  }
  sculpture.add(modules);

  return {
    object: root,
    anchor: LAYOUT.apps.clone(),
    radius: 6,
    update(f) {
      const near = Math.max(f.near("services", 1.2), f.focus === "svc-apps" ? 1 : 0);
      const boost = 1 + near * 0.5;
      r1.rotation.y += f.dt * 0.25 * boost;
      r1.rotation.x = Math.sin(f.time * 0.4) * 0.25;
      r2.rotation.x += f.dt * 0.38 * boost;
      r2.rotation.z += f.dt * 0.22 * boost;
      r3.rotation.y -= f.dt * 0.48 * boost;
      core.rotation.y = f.time * 0.7;
      coreWire.rotation.y = -f.time * 0.5;
      modules.rotation.y = f.time * 0.24;
      modules.children.forEach((m, i) => {
        m.rotation.x = f.time * 0.6 + i;
        m.rotation.y = f.time * 0.8 + i;
      });
      sculpture.position.y = LAYOUT.apps.y + 0.1 + Math.sin(f.time * 1.1) * 0.1;
    },
  };
}

/* ================================================================== 3. NEURAL CONSERVATORY (svc-ai) */

function createAiConservatory(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.ai.x, 0, LAYOUT.ai.z);
  root.add(buildWaterfrontDeck(-1, "#a78bfa"));

  // Architectural open glass-rib geodesic conservatory arches rising cleanly from the deck
  const ribMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.82, roughness: 0.26 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(3.25, 0.045, 8, 48, Math.PI), ribMat);
    arch.position.y = 1.55;
    arch.rotation.y = a;
    root.add(arch);
  }

  // Luminous Neural Constellation suspended cleanly at the heart of the conservatory
  const brain = new THREE.Group();
  brain.position.y = LAYOUT.ai.y + 0.15;
  faceToward(brain, ctx.camForFocus("svc-ai"), 0, LAYOUT.ai);
  root.add(brain);

  const ico = new THREE.IcosahedronGeometry(1.55, 1);
  const posAttr = ico.attributes.position;
  // Deduplicate icosahedron vertices into clean neural nodes
  const nodes: THREE.Vector3[] = [];
  for (let i = 0; i < posAttr.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(posAttr, i);
    if (!nodes.some((n) => n.distanceTo(v) < 0.05)) nodes.push(v);
  }

  const nodeGeo = new THREE.SphereGeometry(0.085, 12, 12);
  const nodeMat1 = new THREE.MeshBasicMaterial({ color: "#a78bfa" });
  const nodeMat2 = new THREE.MeshBasicMaterial({ color: "#7dd3fc" });
  nodes.forEach((n, i) => {
    const s = new THREE.Mesh(nodeGeo, i % 3 === 0 ? nodeMat2 : nodeMat1);
    s.position.copy(n);
    brain.add(s);
  });

  // Connect neighbouring nodes with fine glowing synaptic filaments
  const linePts: number[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = nodes[i].distanceTo(nodes[j]);
      if (d < 1.15) {
        linePts.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
      }
    }
  }
  const netGeo = new THREE.BufferGeometry();
  netGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
  const netLines = new THREE.LineSegments(
    netGeo,
    new THREE.LineBasicMaterial({
      color: "#818cf8",
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  brain.add(netLines);

  // Translucent iridescent AI prism core
  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.76, 0),
    new THREE.MeshPhysicalMaterial({
      color: "#a78bfa",
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.78,
      transparent: true,
      opacity: 0.85,
      clearcoat: 1,
      emissive: "#6366f1",
      emissiveIntensity: 0.35,
    })
  );
  brain.add(innerCore);

  return {
    object: root,
    anchor: LAYOUT.ai.clone(),
    radius: 6,
    update(f) {
      const near = Math.max(f.near("services", 1.2), f.focus === "svc-ai" ? 1 : 0);
      brain.rotation.y = f.time * 0.24 + f.px * 0.16 * near;
      brain.rotation.x = Math.sin(f.time * 0.35) * 0.12 + f.py * 0.08 * near;
      brain.position.y = LAYOUT.ai.y + 0.15 + Math.sin(f.time * 1.05) * 0.1;
      innerCore.rotation.y = -f.time * 0.55;
      innerCore.scale.setScalar(1 + Math.sin(f.time * 2.2) * 0.05);
    },
  };
}

/* ================================================================== 4. CYBER BASTION (svc-sec) */

function createCyberBastion(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.sec.x, 0, LAYOUT.sec.z);
  root.add(buildWaterfrontDeck(1, "#22d3ee"));

  const sculpture = new THREE.Group();
  sculpture.position.y = LAYOUT.sec.y + 0.15;
  faceToward(sculpture, ctx.camForFocus("svc-sec"), 0, LAYOUT.sec);
  root.add(sculpture);

  const basalt = new THREE.MeshStandardMaterial({ color: "#151f33", metalness: 0.65, roughness: 0.28 });
  const titanium = new THREE.MeshPhysicalMaterial({ color: "#e2effc", metalness: 0.92, roughness: 0.16, clearcoat: 1 });
  const cyanEdge = additive({ color: "#22d3ee", opacity: 0.65 });

  // Concentric hexagonal cryptographic bastion rings guarding an inner sapphire diamond vault
  const hex1 = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.095, 6, 6), basalt);
  const hex2 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.07, 6, 6), titanium);
  const hex3 = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.045, 6, 6), cyanEdge);
  sculpture.add(hex1, hex2, hex3);

  // Protected translucent sapphire vault crystal at center
  const vault = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.62, 0),
    new THREE.MeshPhysicalMaterial({
      color: "#06b6d4",
      metalness: 0.2,
      roughness: 0.06,
      transmission: 0.72,
      transparent: true,
      opacity: 0.9,
      clearcoat: 1,
      emissive: "#0891b2",
      emissiveIntensity: 0.45,
    })
  );
  sculpture.add(vault);

  // Subtle holographic shield arc shell around the bastion
  const shieldArc = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 24, 16, 0, Math.PI * 0.75, 0.45, Math.PI - 0.9),
    new THREE.MeshBasicMaterial({
      color: "#22d3ee",
      wireframe: true,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sculpture.add(shieldArc);

  return {
    object: root,
    anchor: LAYOUT.sec.clone(),
    radius: 6,
    update(f) {
      const near = Math.max(f.near("services", 1.2), f.focus === "svc-sec" ? 1 : 0);
      hex1.rotation.z = f.time * 0.16;
      hex2.rotation.z = -f.time * 0.28;
      hex2.rotation.y = Math.sin(f.time * 0.5) * 0.25;
      hex3.rotation.z = f.time * 0.42;
      vault.rotation.y = f.time * 0.55;
      shieldArc.rotation.y = f.time * 0.35 + f.px * 0.2 * near;
      sculpture.position.y = LAYOUT.sec.y + 0.15 + Math.sin(f.time * 1.1) * 0.08;
    },
  };
}

export function createServiceLandmarks(ctx: BuildCtx): Landmark[] {
  return [
    createWebAtelier(ctx),
    createAppsCourtyard(ctx),
    createAiConservatory(ctx),
    createCyberBastion(ctx),
  ];
}
