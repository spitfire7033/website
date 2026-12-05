import * as THREE from "three";
import { canvasTexture, rng, TAU } from "../util";
import { SA_LAYOUT } from "./journey";

/* ================================================================== CALIFORNIA SUNSET OFFICE FACADE MATERIAL */

function createSAFacadeMaterial(baseHex: string) {
  const mat = new THREE.MeshStandardMaterial({
    color: baseHex,
    roughness: 0.42,
    metalness: 0.32,
  });

  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;\nvarying vec3 vWorldNorm;")
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vec4 wp_sa = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp_sa = instanceMatrix * wp_sa;
        #endif
        wp_sa = modelMatrix * wp_sa;
        vWorldPos = wp_sa.xyz;
        vec3 wn_sa = objectNormal;
        #ifdef USE_INSTANCING
          wn_sa = mat3(instanceMatrix) * wn_sa;
        #endif
        vWorldNorm = normalize(mat3(modelMatrix) * wn_sa);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;\nvarying vec3 vWorldNorm;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float isWall = 1.0 - smoothstep(0.45, 0.72, abs(vWorldNorm.y));
        if (isWall > 0.01 && vWorldPos.y > 2.0) {
          float uCoord = abs(vWorldNorm.x) > 0.5 ? vWorldPos.z : vWorldPos.x;
          vec2 cell = vec2(uCoord / 1.35, vWorldPos.y / 2.85);
          vec2 id = floor(cell);
          vec2 f = fract(cell);
          float paneX = smoothstep(0.12, 0.18, f.x) * (1.0 - smoothstep(0.82, 0.88, f.x));
          float paneY = smoothstep(0.24, 0.30, f.y) * (1.0 - smoothstep(0.76, 0.82, f.y));
          float pane = paneX * paneY;
          vec2 suite = vec2(floor(id.x * 0.35), id.y);
          float h1 = fract(sin(dot(suite, vec2(127.1, 311.7))) * 43758.5453);
          float h2 = fract(sin(dot(id + vec2(11.7, 5.3), vec2(269.5, 183.3))) * 43758.5453);
          float lit = smoothstep(0.56, 0.63, h1);
          vec3 warmAmber = vec3(1.0, 0.78, 0.44);
          vec3 peachWhite = vec3(1.0, 0.88, 0.7);
          vec3 winCol = mix(warmAmber, peachWhite, h2);
          float heightMask = smoothstep(2.0, 4.0, vWorldPos.y);
          totalEmissiveRadiance += winCol * pane * lit * isWall * heightMask * (0.45 + 0.42 * h2);
        }`
      );
  };
  mat.customProgramCacheKey = () => `sa-facade-${baseHex}`;
  return mat;
}

/* ================================================================== ICONIC CURVED CALIFORNIA PALM TREES */

function buildCurvedPalmGeometries() {
  // Gently arching California palm trunk (11m tall base geometry)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.35, 3.6, 0.12),
    new THREE.Vector3(0.75, 7.4, 0.2),
    new THREE.Vector3(0.55, 10.6, 0.15),
  ]);
  const trunkGeo = new THREE.TubeGeometry(curve, 12, 0.22, 7, false);
  // Taper trunk slightly upward
  const pos = trunkGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.min(1, Math.max(0, y / 10.6));
    const center = curve.getPoint(t);
    const s = 1.15 - t * 0.45;
    pos.setX(i, center.x + (pos.getX(i) - center.x) * s);
    pos.setZ(i, center.z + (pos.getZ(i) - center.z) * s);
  }
  trunkGeo.computeVertexNormals();

  // Lush starburst of 9 drooping California palm fronds merged into one clean BufferGeometry
  const frondPositions: number[] = [];
  const frondNormals: number[] = [];
  const top = new THREE.Vector3(0.55, 10.55, 0.15);
  const fronds = 9;
  for (let f = 0; f < fronds; f++) {
    const a = (f / fronds) * TAU + (f % 2) * 0.18;
    const len = 3.1 + (f % 3) * 0.45;
    const droop = 1.35 + (f % 2) * 0.45;
    const dirX = Math.cos(a);
    const dirZ = Math.sin(a);
    const sideX = -dirZ;
    const sideZ = dirX;
    const segs = 5;
    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      const w0 = Math.sin(Math.max(0.08, t0) * Math.PI) * 0.52;
      const w1 = Math.sin(Math.min(0.98, t1) * Math.PI) * 0.52;
      const p0x = top.x + dirX * len * t0;
      const p0y = top.y + Math.sin(t0 * Math.PI * 0.8) * 0.85 - t0 * t0 * droop;
      const p0z = top.z + dirZ * len * t0;
      const p1x = top.x + dirX * len * t1;
      const p1y = top.y + Math.sin(t1 * Math.PI * 0.8) * 0.85 - t1 * t1 * droop;
      const p1z = top.z + dirZ * len * t1;

      const ax = p0x - sideX * w0, ay = p0y, az = p0z - sideZ * w0;
      const bx = p0x + sideX * w0, by = p0y, bz = p0z + sideZ * w0;
      const cx = p1x + sideX * w1, cy = p1y, cz = p1z + sideZ * w1;
      const dx = p1x - sideX * w1, dy = p1y, dz = p1z - sideZ * w1;

      frondPositions.push(ax, ay, az, bx, by, bz, cx, cy, cz, ax, ay, az, cx, cy, cz, dx, dy, dz);
      for (let k = 0; k < 6; k++) frondNormals.push(0, 1, 0);
    }
  }
  const crownGeo = new THREE.BufferGeometry();
  crownGeo.setAttribute("position", new THREE.Float32BufferAttribute(frondPositions, 3));
  crownGeo.setAttribute("normal", new THREE.Float32BufferAttribute(frondNormals, 3));
  crownGeo.computeVertexNormals();

  return { trunkGeo, crownGeo };
}

/* ================================================================== GROVE STREET CUL-DE-SAC & LOWRIDER COUPE */

function buildGroveStreetNeighborhood(
  stuccoMat: THREE.Material,
  roofMat: THREE.Material,
  woodMat: THREE.Material,
  warmWinMat: THREE.Material,
  chromeMat: THREE.Material
) {
  const group = new THREE.Group();

  // Iconic suburban California Craftsman houses framing the Grove Street cul-de-sac (|x| >= 14.5)
  const houseSpots = [
    { x: -16.5, z: 4.5, ry: 1.25, w: 7.2, d: 6.2 },
    { x: -16.8, z: -6.5, ry: 1.75, w: 6.8, d: 6.0 },
    { x: 16.5, z: 4.0, ry: -1.25, w: 7.4, d: 6.4 },
    { x: 16.8, z: -6.5, ry: -1.75, w: 7.0, d: 6.2 },
    { x: -13.5, z: 14.2, ry: 0.65, w: 6.6, d: 5.8 },
    { x: 13.5, z: 14.2, ry: -0.65, w: 6.6, d: 5.8 },
  ];

  houseSpots.forEach((h) => {
    const hg = new THREE.Group();
    hg.position.set(h.x, 0, h.z);
    hg.rotation.y = h.ry;

    const body = new THREE.Mesh(new THREE.BoxGeometry(h.w, 3.6, h.d), stuccoMat);
    body.position.y = 1.8;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(h.w, h.d) * 0.78, 2.2, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 4.65;
    // Porch roof overhang + 2 porch columns + glowing warm home windows
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(h.w * 0.76, 0.22, 1.8), woodMat);
    porchRoof.position.set(0, 2.75, h.d / 2 + 0.8);
    [-h.w * 0.3, h.w * 0.3].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 0.16), woodMat);
      post.position.set(px, 1.35, h.d / 2 + 1.5);
      hg.add(post);
    });
    [-1.6, 1.6].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.15), warmWinMat);
      win.position.set(wx, 1.9, h.d / 2 + 0.04);
      hg.add(win);
    });
    const porchLight = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), warmWinMat);
    porchLight.position.set(0, 2.45, h.d / 2 + 0.22);

    hg.add(body, roof, porchRoof, porchLight);
    group.add(hg);
  });

  // Stylized Grove-Green Classic Lowrider Coupe parked cleanly on the curb edge of Grove Street!
  const car = new THREE.Group();
  car.position.set(7.4, 0.02, 5.2);
  car.rotation.y = -0.68;

  const groveGreen = new THREE.MeshPhysicalMaterial({
    color: "#15803d",
    metalness: 0.78,
    roughness: 0.2,
    clearcoat: 1,
  });
  const darkGlass = new THREE.MeshStandardMaterial({ color: "#0b1120", roughness: 0.16, metalness: 0.65 });
  const tireMat = new THREE.MeshStandardMaterial({ color: "#111318", roughness: 0.85 });
  const headGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.75, 1.35) });
  const tailGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.25, 0.2) });

  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.62, 4.75), groveGreen);
  lower.position.y = 0.54;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.52, 2.15), darkGlass);
  cabin.position.set(0, 1.08, -0.22);
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.08, 1.95), groveGreen);
  roofCap.position.set(0, 1.36, -0.24);
  const bumperF = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.18, 0.22), chromeMat);
  bumperF.position.set(0, 0.34, 2.38);
  const bumperR = bumperF.clone();
  bumperR.position.z = -2.38;
  const hl = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.08), headGlow);
  hl.position.set(0, 0.58, 2.39);
  const tl = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.08), tailGlow);
  tl.position.set(0, 0.58, -2.39);
  car.add(lower, cabin, roofCap, bumperF, bumperR, hl, tl);

  // 4 chrome-rimmed lowrider wheels
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12);
  rimGeo.rotateZ(Math.PI / 2);
  [
    [-1.0, 1.45],
    [1.0, 1.45],
    [-1.0, -1.45],
    [1.0, -1.45],
  ].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, 0.36, wz);
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    rim.position.set(wx, 0.36, wz);
    car.add(w, rim);
  });
  group.add(car);

  return group;
}

/* ================================================================== ELEVATED LOS SANTOS FREEWAY OVERPASS & GANTRY SIGN */

function buildFreewayOverpass(concreteMat: THREE.Material, darkMat: THREE.Material, sodiumMat: THREE.Material) {
  const group = new THREE.Group();
  group.position.set(0, 0, SA_LAYOUT.overpassZ);

  const deckY = 8.95;
  const span = 148;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(span, 0.9, 8.2), concreteMat);
  deck.position.y = deckY;
  const roadTop = new THREE.Mesh(new THREE.BoxGeometry(span, 0.1, 7.2), darkMat);
  roadTop.position.y = deckY + 0.48;
  group.add(deck, roadTop);

  // Concrete highway barriers + warm orange sodium overpass streetlamps
  [-3.85, 3.85].forEach((bz) => {
    const barrier = new THREE.Mesh(new THREE.BoxGeometry(span, 0.9, 0.42), concreteMat);
    barrier.position.set(0, deckY + 0.85, bz);
    group.add(barrier);
  });

  // Heavy cylindrical concrete highway support columns well clear of the boulevard (|x| = 13.5, 32, 52)
  [-52, -32, -13.5, 13.5, 32, 52].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.25, deckY, 16), concreteMat);
    col.position.set(px, deckY / 2, 0);
    group.add(col);
  });

  // Authentic California Reflective Green Highway Gantry Sign mounted prominently on the overpass facing Grove St!
  const signTex = canvasTexture(1024, 256, (c, w, h) => {
    c.fillStyle = "#065f46";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#f8fafc";
    c.lineWidth = 10;
    c.strokeRect(12, 12, w - 24, h - 24);

    // Interstate shield accent on left
    c.fillStyle = "#047857";
    c.fillRect(36, 36, 150, 184);
    c.strokeStyle = "#ffffff";
    c.lineWidth = 5;
    c.strokeRect(36, 36, 150, 184);
    c.fillStyle = "#ffffff";
    c.font = "800 54px 'Outfit', sans-serif";
    c.textAlign = "center";
    c.fillText("LS-1", 111, 126);
    c.font = "600 24px 'JetBrains Mono', monospace";
    c.fillText("NORTH", 111, 174);

    // Destination text cleanly padded inside white California highway border
    c.textAlign = "left";
    c.font = "800 49px 'Outfit', sans-serif";
    c.fillText("DOWNTOWN LOS SANTOS", 216, 108);
    c.fillStyle = "#fde68a";
    c.font = "600 31px 'JetBrains Mono', monospace";
    c.fillText("VINEWOOD  ·  SUNSET BLVD  ·  SANTA MARIA", 216, 178);
  });

  const signBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 2.9),
    new THREE.MeshBasicMaterial({ map: signTex, color: new THREE.Color(0.92, 0.92, 0.92) })
  );
  signBoard.position.set(0, deckY + 2.5, 4.18);
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(11.8, 3.05, 0.16), darkMat);
  signBack.position.set(0, deckY + 2.5, 4.08);
  group.add(signBack, signBoard);

  // Warm orange sodium highway lamps
  for (let x = -48; x <= 48; x += 16) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 8), darkMat);
    pole.position.set(x, deckY + 2.6, -3.5);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.25), sodiumMat);
    bulb.position.set(x, deckY + 4.7, -2.8);
    group.add(pole, bulb);
  }

  return group;
}

/* ================================================================== VINEWOOD HILLS & GIANT 3D "A L F O N S" HILLSIDE SIGN! */

function buildVinewoodSignAndTerrace(concreteMat: THREE.Material, darkMat: THREE.Material, warmGlow: THREE.Material) {
  const group = new THREE.Group();
  const ay = SA_LAYOUT.vinewoodY;
  const az = SA_LAYOUT.vinewood.z;

  // Crisp White Griffith / Verdant Bluffs inspired Observatory Square Terrace perched at y = 18
  const terrace = new THREE.Mesh(new THREE.BoxGeometry(34, 1.4, 28), concreteMat);
  terrace.position.set(0, ay - 0.7, az);
  const innerPad = new THREE.Mesh(new THREE.BoxGeometry(30, 0.16, 24), darkMat);
  innerPad.position.set(0, ay + 0.04, az);
  // Hilltop foundation cliff descending into the Vinewood slope
  const hill = new THREE.Mesh(new THREE.CylinderGeometry(20, 38, ay - 0.8, 12), new THREE.MeshStandardMaterial({ color: "#27222b", roughness: 0.92 }));
  hill.position.set(0, (ay - 0.8) / 2, az - 4);
  group.add(terrace, innerPad, hill);

  // ---- GIANT ILLUMINATED 3D "A L F O N S" HILLSIDE SIGN perched high & 100% unobstructed on the left Vinewood crest!
  const signGroup = new THREE.Group();
  signGroup.position.set(-7.6, ay + 8.6, az - 25.0);
  signGroup.scale.setScalar(0.78);

  // Dark hillside crest cleanly BELOW the letter feet so every giant letter stands out crisply against the twilight sky!
  const ridge = new THREE.Mesh(
    new THREE.BoxGeometry(58, 7.5, 11),
    new THREE.MeshStandardMaterial({ color: "#1f1924", roughness: 0.95 })
  );
  ridge.position.set(0, -6.2, -1.6);
  signGroup.add(ridge);

  const letterMat = new THREE.MeshStandardMaterial({
    color: "#f8fafc",
    roughness: 0.35,
    metalness: 0.1,
    emissive: "#fff1d6",
    emissiveIntensity: 0.45,
  });
  const trussMat = new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.6, metalness: 0.7 });

  // Clean architectural block strokes for each letter: A L F O N S
  type Bar = [number, number, number, number, number?]; // x, y, w, h, rotZ
  const glyphs: Record<string, Bar[]> = {
    A: [
      [-0.85, 0, 0.58, 4.3, -0.2],
      [0.85, 0, 0.58, 4.3, 0.2],
      [0, -0.35, 1.55, 0.55, 0],
    ],
    L: [
      [-0.85, 0, 0.6, 4.2, 0],
      [0.15, -1.8, 2.15, 0.6, 0],
    ],
    F: [
      [-0.85, 0, 0.6, 4.2, 0],
      [0.15, 1.8, 2.2, 0.6, 0],
      [0.0, 0.1, 1.85, 0.56, 0],
    ],
    O: [
      [-0.95, 0, 0.6, 4.2, 0],
      [0.95, 0, 0.6, 4.2, 0],
      [0, 1.8, 2.4, 0.6, 0],
      [0, -1.8, 2.4, 0.6, 0],
    ],
    N: [
      [-0.95, 0, 0.6, 4.2, 0],
      [0.95, 0, 0.6, 4.2, 0],
      [0, 0, 0.58, 4.45, 0.44],
    ],
    S: [
      [0, 1.8, 2.35, 0.58, 0],
      [0, 0.02, 2.35, 0.58, 0],
      [0, -1.8, 2.35, 0.58, 0],
      [-0.9, 0.92, 0.58, 1.9, 0],
      [0.9, -0.9, 0.58, 1.9, 0],
    ],
  };

  const word = ["A", "L", "F", "O", "N", "S"];
  const spacing = 3.9;
  const startX = -((word.length - 1) * spacing) / 2;

  word.forEach((ch, idx) => {
    const lg = new THREE.Group();
    const lx = startX + idx * spacing;
    lg.position.set(lx, 0, Math.abs(idx - 2.5) * 0.55); // slight natural hillside curve!

    glyphs[ch].forEach(([bx, by, bw, bh, rz = 0]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.45), letterMat);
      m.position.set(bx, by, 0);
      m.rotation.z = rz;
      lg.add(m);
    });

    // Steel truss legs & warm uplight spotlight right in front of each giant letter!
    [-0.75, 0.75].forEach((tx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.6, 0.14), trussMat);
      strut.position.set(tx, -2.5, -0.5);
      strut.rotation.x = 0.25;
      lg.add(strut);
    });
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.2), warmGlow);
    lamp.position.set(0, -2.4, 0.75);
    lg.add(lamp);

    signGroup.add(lg);
  });

  group.add(signGroup);
  return group;
}

/* ================================================================== SANTA MARIA OCEAN PIER & ROTATING FERRIS WHEEL! */

function buildSantaMariaPier(woodMat: THREE.Material, darkMat: THREE.Material, warmGlow: THREE.Material) {
  const group = new THREE.Group();
  const py = SA_LAYOUT.pierY;
  const pierLen = 52;
  const midZ = SA_LAYOUT.pierStartZ - pierLen / 2;

  // Main wooden-and-architectural boardwalk ocean pier jutting straight out over the Pacific surf
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.5, pierLen), woodMat);
  deck.position.set(0, py, midZ);
  const centerWalk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.08, pierLen - 2), darkMat);
  centerWalk.position.set(0, py + 0.28, midZ);
  group.add(deck, centerWalk);

  // Square Ocean-Tip Pier Plaza at z = -328
  const tipDeck = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.56, 13.2), woodMat);
  tipDeck.position.set(0, py, SA_LAYOUT.finale.z);
  const tipPad = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.1, 11.2), darkMat);
  tipPad.position.set(0, py + 0.3, SA_LAYOUT.finale.z);
  group.add(tipDeck, tipPad);

  // Timber pier pilings standing in the Pacific water + warm pier lamp posts lining both railings
  const pilingMat = new THREE.MeshStandardMaterial({ color: "#3d2c22", roughness: 0.9 });
  for (let z = SA_LAYOUT.pierStartZ; z >= SA_LAYOUT.finale.z - 5; z -= 7.5) {
    [-3.8, 3.8].forEach((px) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, py + 1.4, 8), pilingMat);
      piling.position.set(px, (py - 0.6) / 2, z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 8), darkMat);
      post.position.set(px * 1.04, py + 1.4, z);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), warmGlow);
      bulb.position.set(px * 1.04, py + 2.68, z);
      group.add(piling, post, bulb);
    });
  }

  // ---- ICONIC SANTA MARIA BEACH ILLUMINATED ROTATING FERRIS WHEEL clearly visible beside the Pier!
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(12.8, py, -338);
  wheelGroup.rotation.y = -0.45;

  const steelMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.78, roughness: 0.28 });
  const neonGold = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.38, 0.65) });
  const neonPink = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 0.65, 0.95) });

  // Pier side extension supporting the Ferris Wheel
  const sidePier = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 10), woodMat);
  sidePier.position.set(-4, 0, 0);
  wheelGroup.add(sidePier);

  // A-frame support legs
  [-1, 1].forEach((s) => {
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 12.6, 8), steelMat);
    leg1.position.set(s * 3.4, 5.8, 1.1);
    leg1.rotation.z = s * 0.26;
    const leg2 = leg1.clone();
    leg2.position.z = -1.1;
    wheelGroup.add(leg1, leg2);
  });

  // Rotating Wheel Rim + Spokes + Illuminated Gondolas
  const rotor = new THREE.Group();
  rotor.position.set(0, 11.4, 0);
  const wheelR = 9.2;
  const rim1 = new THREE.Mesh(new THREE.TorusGeometry(wheelR, 0.18, 10, 64), neonGold);
  rim1.position.z = 0.7;
  const rim2 = rim1.clone();
  rim2.position.z = -0.7;
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.64, 0.1, 8, 48), neonPink);
  rotor.add(rim1, rim2, innerRim);

  const gondolas: THREE.Group[] = [];
  const spokeCount = 12;
  for (let i = 0; i < spokeCount; i++) {
    const a = (i / spokeCount) * TAU;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, wheelR * 2, 6), steelMat);
    spoke.rotation.z = a;
    rotor.add(spoke);

    const g = new THREE.Group();
    g.position.set(Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 1.1), i % 2 === 0 ? neonGold : neonPink);
    cab.position.y = -0.55;
    g.add(cab);
    rotor.add(g);
    gondolas.push(g);
  }
  wheelGroup.add(rotor);
  group.add(wheelGroup);

  const update = (time: number) => {
    const ang = time * 0.16;
    rotor.rotation.z = ang;
    // Keep Ferris wheel gondolas hanging vertically upright as the wheel turns!
    gondolas.forEach((g) => {
      g.rotation.z = -ang;
    });
  };

  return { group, update };
}

/* ================================================================== MASTER LOS SANTOS CITY BUILDER */

export function createSanAndreasCity() {
  const group = new THREE.Group();

  const stuccoMat = new THREE.MeshStandardMaterial({ color: "#b59d84", roughness: 0.72, metalness: 0.06 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#5c3426", roughness: 0.8 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#6d523d", roughness: 0.78 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: "#8c857b", roughness: 0.68, metalness: 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#191c26", roughness: 0.62, metalness: 0.25 });
  const chromeMat = new THREE.MeshPhysicalMaterial({ color: "#e6effa", metalness: 0.94, roughness: 0.14, clearcoat: 1 });
  const warmGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.42, 0.82) });
  const sodiumGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.95, 1.25, 0.52) });
  const redBeacon = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.22, 0.18) });

  // 1) Grove Street Cul-de-Sac + Parked Classic Coupe
  group.add(buildGroveStreetNeighborhood(stuccoMat, roofMat, woodMat, warmGlow, chromeMat));

  // 2) Elevated Los Santos Freeway Overpass & Green Highway Gantry Sign
  group.add(buildFreewayOverpass(concreteMat, darkMat, sodiumGlow));

  // 3) Vinewood Hills Observatory Terrace + Giant Illuminated 3D "ALFONS" Sign
  group.add(buildVinewoodSignAndTerrace(concreteMat, darkMat, warmGlow));

  // 4) Santa Maria Beach Ocean Pier & Rotating Ferris Wheel
  const pier = buildSantaMariaPier(woodMat, darkMat, warmGlow);
  group.add(pier.group);

  // 5) Instanced Curved California Palm Trees lining Grove Street, Downtown, Sunset Blvd & Santa Maria Beach!
  const { trunkGeo, crownGeo } = buildCurvedPalmGeometries();
  const trunkMat = new THREE.MeshStandardMaterial({ color: "#4a382b", roughness: 0.88 });
  const frondMat = new THREE.MeshStandardMaterial({ color: "#1d4232", roughness: 0.76, side: THREE.DoubleSide });

  const palmSpots: { x: number; y: number; z: number; s: number; ry: number }[] = [];
  const r = rng(92);

  // Grove Street signature tall silhouettes around the cul-de-sac
  [
    [-12.2, 0, 8.5],
    [12.2, 0, 8.5],
    [-13.0, 0, -2.0],
    [13.0, 0, -2.0],
    [-11.8, 0, -10.5],
    [11.8, 0, -10.5],
  ].forEach(([x, y, z], i) => {
    palmSpots.push({ x, y, z, s: 1.05 + (i % 3) * 0.15, ry: i * 1.1 });
  });

  // Palm-lined Downtown & Sunset Boulevard avenues (both sides from z = -26 down to z = -215!)
  for (let z = -26; z >= -212; z -= 13.5) {
    [-1, 1].forEach((side) => {
      palmSpots.push({
        x: side * (13.4 + (r() - 0.5) * 1.2),
        y: 0,
        z: z + (r() - 0.5) * 2.4,
        s: 0.92 + r() * 0.42,
        ry: r() * TAU,
      });
    });
  }

  // Santa Maria Beach sandy shoreline palm grove (z = -278 .. -286)
  for (let x = -46; x <= 46; x += 8.5) {
    if (Math.abs(x) < 7.5) continue;
    palmSpots.push({
      x: x + (r() - 0.5) * 2.5,
      y: 0,
      z: -280 - r() * 6,
      s: 0.95 + r() * 0.45,
      ry: r() * TAU,
    });
  }

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, palmSpots.length);
  const crowns = new THREE.InstancedMesh(crownGeo, frondMat, palmSpots.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();

  palmSpots.forEach((pl, i) => {
    euler.set(0, pl.ry, 0);
    q.setFromEuler(euler);
    p.set(pl.x, pl.y, pl.z);
    sc.setScalar(pl.s);
    m.compose(p, q, sc);
    trunks.setMatrixAt(i, m);
    crowns.setMatrixAt(i, m);
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  group.add(trunks, crowns);

  // 6) Downtown Los Santos & Sunset Blvd California Skyline (Instanced warm sandstone, slate & bronze towers!)
  type B = { x: number; y: number; z: number; w: number; h: number; d: number; kind: 0 | 1 | 2; tall?: boolean };
  const bSpecs: B[] = [];
  const pushB = (x: number, z: number, w: number, h: number, d: number, kind: 0 | 1 | 2) => {
    bSpecs.push({ x, y: h / 2, z, w, h, d, kind, tall: h > 24 });
    if (h > 14 && r() > 0.35) {
      const sh = h * (0.2 + r() * 0.25);
      bSpecs.push({ x, y: h + sh / 2, z, w: w * 0.65, h: sh, d: d * 0.65, kind: ((kind + 1) % 3) as 0 | 1 | 2 });
    }
  };

  for (let row = 0; row < 3; row++) {
    const stepZ = row === 0 ? 14 : 18;
    for (let z = -26; z >= -248; z -= stepZ) {
      [-1, 1].forEach((side) => {
        const minX = row === 0 ? 22 : row === 1 ? 37 : 56;
        const x = side * (minX + (r() - 0.5) * 4.5);
        const zz = z + (r() - 0.5) * 3.5;
        const w = (row === 0 ? 7.5 : 10) + r() * 5;
        const d = (row === 0 ? 8 : 10) + r() * 5;
        // Taller Art-Deco Downtown cluster around z = -30..-110 & -190..-240
        const downtownBoost = z > -115 || z < -185 ? 1.35 : 0.85;
        const h = (row === 0 ? 10 + r() * 14 : row === 1 ? 16 + r() * 22 : 24 + r() * 32) * downtownBoost;
        pushB(x, zz, w, h, d, (Math.floor(r() * 3) % 3) as 0 | 1 | 2);
      });
    }
  }

  const saFacadeMats = [
    createSAFacadeMaterial("#292536"), // bronze-indigo twilight glass
    createSAFacadeMaterial("#4b3e3d"), // warm California sandstone-limestone
    createSAFacadeMaterial("#1e2438"), // deep Downtown obsidian glass
  ];
  const buckets: B[][] = [[], [], []];
  const beacons: THREE.Vector3[] = [];
  bSpecs.forEach((b) => {
    buckets[b.kind].push(b);
    if (b.tall) beacons.push(new THREE.Vector3(b.x, b.y + b.h / 2 + 0.5, b.z));
  });

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  q.identity();
  buckets.forEach((list, k) => {
    const inst = new THREE.InstancedMesh(boxGeo, saFacadeMats[k], list.length);
    list.forEach((b, i) => {
      p.set(b.x, b.y, b.z);
      sc.set(b.w, b.h, b.d);
      m.compose(p, q, sc);
      inst.setMatrixAt(i, m);
    });
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  // Blinking red aviation beacons atop tallest Downtown Los Santos towers
  const beaconInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.32, 8, 8), redBeacon, beacons.length);
  beacons.forEach((bp, i) => {
    m.makeTranslation(bp.x, bp.y, bp.z);
    beaconInst.setMatrixAt(i, m);
  });
  beaconInst.instanceMatrix.needsUpdate = true;
  group.add(beaconInst);

  // Warm orange California sodium streetlamps along Downtown & Sunset Boulevard
  const lampPts: THREE.Vector3[] = [];
  for (let z = -28; z >= -208; z -= 14) {
    lampPts.push(new THREE.Vector3(-12.2, 0, z), new THREE.Vector3(12.2, 0, z));
  }
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.1, 5.2, 8), darkMat, lampPts.length);
  const bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.15, 0.24), sodiumGlow, lampPts.length);
  lampPts.forEach((lp, i) => {
    m.makeTranslation(lp.x, 2.6, lp.z);
    poles.setMatrixAt(i, m);
    m.makeTranslation(lp.x + (lp.x < 0 ? 0.5 : -0.5), 5.2, lp.z);
    bulbs.setMatrixAt(i, m);
  });
  poles.instanceMatrix.needsUpdate = true;
  bulbs.instanceMatrix.needsUpdate = true;
  group.add(poles, bulbs);

  return {
    group,
    update(time: number) {
      pier.update(time);
    },
  };
}
