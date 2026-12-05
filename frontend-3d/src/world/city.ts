import * as THREE from "three";
import { LAYOUT } from "./journey";
import { rng } from "./util";

/* ================================================================== ARCHITECTURAL WINDOW FACADE MATERIAL */

function createFacadeMaterial(baseHex: string, tintHex: string) {
  const mat = new THREE.MeshStandardMaterial({
    color: baseHex,
    roughness: 0.34,
    metalness: 0.45,
  });

  const tint = new THREE.Color(tintHex);

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uWinTint = { value: tint };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;\nvarying vec3 vWorldNorm;")
      .replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
        vec4 wp_arch = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp_arch = instanceMatrix * wp_arch;
        #endif
        wp_arch = modelMatrix * wp_arch;
        vWorldPos = wp_arch.xyz;
        vec3 wn_arch = objectNormal;
        #ifdef USE_INSTANCING
          wn_arch = mat3(instanceMatrix) * wn_arch;
        #endif
        vWorldNorm = normalize(mat3(modelMatrix) * wn_arch);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;\nvarying vec3 vWorldNorm;\nuniform vec3 uWinTint;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        // Crisp modernist European curtain-wall architecture: slender floor ribbons & fine mullion bays
        float isWall = 1.0 - smoothstep(0.45, 0.72, abs(vWorldNorm.y));
        if (isWall > 0.01 && vWorldPos.y > 1.8) {
          float uCoord = abs(vWorldNorm.x) > 0.5 ? vWorldPos.z : vWorldPos.x;
          float vCoord = vWorldPos.y;

          // Architectural story height (2.8m) & tall slender window bays (1.15m)
          vec2 cell = vec2(uCoord / 1.15, vCoord / 2.8);
          vec2 id = floor(cell);
          vec2 f = fract(cell);

          // Crisp architectural stone spandrel bands + fine dark vertical mullions
          float paneX = smoothstep(0.14, 0.21, f.x) * (1.0 - smoothstep(0.79, 0.86, f.x));
          float paneY = smoothstep(0.24, 0.30, f.y) * (1.0 - smoothstep(0.78, 0.84, f.y));
          float pane = paneX * paneY;

          // Group pairs of panes into realistic office / apartment suites
          vec2 suiteId = vec2(floor(id.x * 0.5), id.y);
          float h1 = fract(sin(dot(suiteId, vec2(127.1, 311.7))) * 43758.5453);
          float h2 = fract(sin(dot(id + vec2(19.3, 7.1), vec2(269.5, 183.3))) * 43758.5453);
          float lit = smoothstep(0.58, 0.65, h1) * (0.55 + 0.45 * step(0.22, h2));

          // Refined warm champagne / amber European interior glow + occasional cool glass office
          vec3 warmA = vec3(1.0, 0.82, 0.54);
          vec3 warmB = vec3(1.0, 0.72, 0.42);
          vec3 coolStudio = vec3(0.65, 0.86, 1.0);
          vec3 winCol = mix(mix(warmA, warmB, h2), coolStudio, step(0.84, h2));
          float interiorGrad = 0.55 + 0.45 * smoothstep(0.26, 0.80, f.y);
          float heightMask = smoothstep(1.8, 3.8, vWorldPos.y);

          // Subtle architectural floor cornice shadow line
          float cornice = smoothstep(0.92, 0.98, f.y) * 0.05;

          float intensity = (0.42 + 0.48 * pow(h2, 2.0)) * heightMask;
          totalEmissiveRadiance += winCol * uWinTint * pane * lit * isWall * intensity * interiorGrad;
          totalEmissiveRadiance += vec3(0.45, 0.65, 0.9) * cornice * isWall;
        }`
      );
  };
  mat.customProgramCacheKey = () => `neo-prague-facade-${baseHex}-${tintHex}`;
  return mat;
}

/* ================================================================== SHARED ARCHITECTURAL MATERIALS */

export function createCityMaterials() {
  const stoneDark = new THREE.MeshStandardMaterial({
    color: "#111a2c",
    roughness: 0.66,
    metalness: 0.2,
  });
  const travertine = new THREE.MeshStandardMaterial({
    color: "#6b7485",
    roughness: 0.62,
    metalness: 0.14,
  });
  const travertineWarm = new THREE.MeshStandardMaterial({
    color: "#8e887f",
    roughness: 0.64,
    metalness: 0.1,
  });
  const bronze = new THREE.MeshStandardMaterial({
    color: "#363f52",
    roughness: 0.34,
    metalness: 0.84,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#183354",
    roughness: 0.14,
    metalness: 0.18,
    transmission: 0.46,
    transparent: true,
    opacity: 0.68,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  // True HDR light materials (> 1.4 linear) so ONLY real light fixtures bloom!
  const warmLight = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.75, 1.42, 0.95) });
  const warmAmber = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.85, 1.35, 0.65) });
  const cyanLight = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 1.55, 1.95) });
  const foliage = new THREE.MeshStandardMaterial({
    color: "#153238",
    roughness: 0.84,
    metalness: 0.04,
  });

  return { stoneDark, travertine, travertineWarm, bronze, glass, warmLight, warmAmber, cyanLight, foliage };
}

/* ================================================================== NEO-CHARLES BRIDGE & GATEWAY TOWER */

function buildCharlesBridge(mats: ReturnType<typeof createCityMaterials>) {
  const group = new THREE.Group();
  const bz = LAYOUT.bridgeZ;
  group.position.set(0, 0, bz);

  const spanWidth = 112;
  const deckY = 8.9;
  const deckDepth = 6.2;

  // Main upper bridge roadway deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(spanWidth, 0.75, deckDepth), mats.stoneDark);
  deck.position.set(0, deckY, 0);
  group.add(deck);

  // Clean travertine cornice ledges along both faces of the bridge
  [-deckDepth / 2 - 0.12, deckDepth / 2 + 0.12].forEach((zOff) => {
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(spanWidth, 0.36, 0.32), mats.travertineWarm);
    ledge.position.set(0, deckY + 0.12, zOff);
    group.add(ledge);

    // Subtle glass balustrade + bronze handrail
    const railGlass = new THREE.Mesh(new THREE.BoxGeometry(spanWidth, 0.95, 0.08), mats.glass);
    railGlass.position.set(0, deckY + 0.82, zOff * 0.94);
    const handrail = new THREE.Mesh(new THREE.BoxGeometry(spanWidth, 0.08, 0.14), mats.bronze);
    handrail.position.set(0, deckY + 1.32, zOff * 0.94);
    // Warm architectural light line recessed under bridge cornice
    const strip = new THREE.Mesh(new THREE.BoxGeometry(spanWidth, 0.09, 0.12), mats.warmLight);
    strip.position.set(0, deckY - 0.32, zOff * 0.98);
    group.add(railGlass, handrail, strip);
  });

  // Sculpted stone piers planted in the water (central span x = -9.6 to +9.6 is WIDE OPEN for camera flight!)
  const pierXs = [-46, -28, -9.8, 9.8, 28, 46];
  pierXs.forEach((px, idx) => {
    const isCentral = Math.abs(px) < 12;
    const pw = isCentral ? 2.8 : 2.3;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(pw, deckY + 0.2, deckDepth + 1.4), mats.travertine);
    pier.position.set(px, (deckY + 0.2) / 2, 0);
    group.add(pier);

    // Traditional Prague pointed cutwaters (starlings) facing upstream & downstream
    [-1, 1].forEach((dir) => {
      const cutwater = new THREE.Mesh(new THREE.CylinderGeometry(pw * 0.52, pw * 0.65, 3.6, 4), mats.stoneDark);
      cutwater.rotation.y = Math.PI / 4;
      cutwater.position.set(px, 1.8, dir * (deckDepth / 2 + 0.7));
      group.add(cutwater);
    });

    // Bridge lamps perched above every outer pier
    if (!isCentral) {
      [-deckDepth / 2 + 0.2, deckDepth / 2 - 0.2].forEach((lz) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.7, 8), mats.bronze);
        post.position.set(px, deckY + 1.75, lz);
        const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 1), mats.warmLight);
        lantern.position.set(px, deckY + 3.2, lz);
        group.add(post, lantern);
      });
    }

    // Elliptical stone-and-light bridge arches spanning cleanly into the flanking stone piers
    if (idx < pierXs.length - 1) {
      const xA = pierXs[idx];
      const xB = pierXs[idx + 1];
      const cx = (xA + xB) / 2;
      const rx = (xB - xA) / 2 - 0.55;
      const ry = Math.abs(cx) < 1 ? 6.8 : 6.0;
      const baseY = deckY - ry - 0.4;

      // Extruded thin arch rib on front & back faces of the bridge
      const curve = new THREE.EllipseCurve(0, 0, rx, ry, 0, Math.PI, false, 0);
      const pts2d = curve.getPoints(32);
      const pts3d = pts2d.map((p) => new THREE.Vector3(p.x, p.y, 0));
      const archCurve = new THREE.CatmullRomCurve3(pts3d);

      // Thick architectural stone arch rib
      const archTube = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 32, 0.42, 8, false), mats.travertineWarm);
      archTube.position.set(cx, baseY, deckDepth / 2 - 0.3);
      const archTubeBack = archTube.clone();
      archTubeBack.position.z = -(deckDepth / 2 - 0.3);
      group.add(archTube, archTubeBack);

      // Subtle warm glowing arch soffit rib (reflects gorgeously on the water!)
      const glowTube = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 32, 0.085, 6, false), mats.warmLight);
      glowTube.position.set(cx, baseY - 0.38, deckDepth / 2 - 0.15);
      const glowTubeBack = glowTube.clone();
      glowTubeBack.position.z = -(deckDepth / 2 - 0.15);
      group.add(glowTube, glowTubeBack);

      // Spandrel wall infill slabs between arch and deck for solid European bridge weight
      [-0.78, -0.56, 0.56, 0.78].forEach((f) => {
        const sx = cx + rx * f;
        const archY = baseY + ry * Math.sqrt(Math.max(0.01, 1 - f * f));
        const h = Math.max(0.4, deckY - archY);
        const spandrel = new THREE.Mesh(new THREE.BoxGeometry(rx * 0.24, h, deckDepth - 0.4), mats.stoneDark);
        spandrel.position.set(sx, archY + h / 2, 0);
        group.add(spandrel);
      });
    }
  });

  // Iconic Twin Modernist Prague Bridge Towers framing the central canal gate (Old Town Bridge Tower homage!)
  [-9.8, 9.8].forEach((tx) => {
    const tower = new THREE.Group();
    tower.position.set(tx, deckY + 0.3, 0);

    const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 9.2, 4.4), mats.travertineWarm);
    body.position.y = 4.6;
    const darkCore = new THREE.Mesh(new THREE.BoxGeometry(3.55, 7.2, 2.2), mats.stoneDark);
    darkCore.position.y = 4.4;

    // Tall vertical illuminated Gothic-modern lancet light slits on tower faces
    [-0.65, 0.65].forEach((sx) => {
      const slit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 5.4, 4.52), mats.warmLight);
      slit.position.set(sx, 4.8, 0);
      tower.add(slit);
    });

    // Sleek steep pitched Prague tower roof + slender bronze spire finial
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 5.2, 4), mats.stoneDark);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 11.8;
    const collar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 4.8), mats.travertine);
    collar.position.y = 9.35;
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 2.4, 6), mats.bronze);
    finial.position.y = 15.2;
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), mats.warmLight);
    orb.position.y = 16.5;

    tower.add(body, darkCore, collar, roof, finial, orb);
    group.add(tower);
  });

  // Iconic Charles Bridge sculptural illuminated glass-and-bronze obelisk pedestals along the parapet!
  [-36, -19, 19, 36].forEach((ox) => {
    [-deckDepth / 2 + 0.22, deckDepth / 2 - 0.22].forEach((oz) => {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.35, 0.68), mats.travertineWarm);
      ped.position.set(ox, deckY + 1.05, oz);
      const stat = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.bronze);
      stat.scale.set(0.75, 1.9, 0.75);
      stat.position.set(ox, deckY + 2.35, oz);
      const halo = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), mats.warmLight);
      halo.position.set(ox, deckY + 1.75, oz);
      group.add(ped, stat, halo);
    });
  });

  // Slender overhead sky-beam linking the twin bridge towers high above the camera path
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(19.8, 0.55, 1.4), mats.travertineWarm);
  lintel.position.set(0, deckY + 7.8, 0);
  const lintelLight = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.12, 1.5), mats.cyanLight);
  lintelLight.position.set(0, deckY + 7.48, 0);
  group.add(lintel, lintelLight);

  // Live gliding modern Prague Tram crossing the upper deck of the Neo-Charles Bridge!
  const tram = new THREE.Group();
  tram.position.set(-40, deckY + 1.12, 0);
  const tramBodyMat = new THREE.MeshPhysicalMaterial({ color: "#b91c1c", metalness: 0.45, roughness: 0.22, clearcoat: 1 });
  const tramRoofMat = new THREE.MeshStandardMaterial({ color: "#d8dee9", metalness: 0.6, roughness: 0.28 });
  const tramWinMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.25, 0.88) });
  // 3 articulated Prague tram cars
  [-4.4, 0, 4.4].forEach((cx) => {
    const car = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.35, 1.55), tramBodyMat);
    car.position.x = cx;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.22, 1.58), tramRoofMat);
    roof.position.set(cx, 0.76, 0);
    const win = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.56, 1.6), tramWinMat);
    win.position.set(cx, 0.14, 0);
    tram.add(car, roof, win);
  });
  // Headlight glow at leading nose
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 1.1), mats.warmLight);
  headL.position.set(6.42, -0.25, 0);
  tram.add(headL);
  group.add(tram);

  return { group, tram };
}

/* ================================================================== RIVERFRONT EMBANKMENTS, LAMPS & TREES */

function buildEmbankmentsAndGreenery(mats: ReturnType<typeof createCityMaterials>) {
  const group = new THREE.Group();

  // Continuous left & right stone embankment quays running from Hero gateway through the City Boulevard
  const quayLen = 122; // z = +18 down to z = -104
  const quayCenterZ = -43;
  [-1, 1].forEach((side) => {
    const wallX = side * 14.5;
    // Lower stone quay wall rising cleanly out of water
    const wall = new THREE.Mesh(new THREE.BoxGeometry(26, 2.2, quayLen), mats.stoneDark);
    wall.position.set(wallX + side * 13, 1.1, quayCenterZ);
    // Warm pale travertine promenade coping edge
    const coping = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, quayLen), mats.travertineWarm);
    coping.position.set(wallX + side * 1.1, 2.28, quayCenterZ);
    // Glowing warm recessed quay edge strip (reflects in the river!)
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, quayLen), mats.warmLight);
    strip.position.set(wallX - side * 0.05, 1.85, quayCenterZ);
    group.add(wall, coping, strip);

    // Iconic Prague "Náplavka" glowing arched riverfront gallery vaults embedded along the quay wall!
    for (let z = 12; z >= -98; z -= 8.5) {
      if (Math.abs(z - LAYOUT.bridgeZ) < 5) continue;
      const archFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.35, 14, 1, false, 0, Math.PI), mats.travertineWarm);
      archFrame.rotation.z = Math.PI / 2;
      archFrame.rotation.y = side > 0 ? Math.PI : 0;
      archFrame.position.set(wallX - side * 0.02, 0.72, z);
      const vaultGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.45, 0.92),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 0.95, 0.62) })
      );
      vaultGlow.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      vaultGlow.position.set(wallX - side * 0.14, 0.78, z);
      group.add(archFrame, vaultGlow);
    }
  });

  // Instanced modern Prague embankment streetlamps along both banks
  const lampPositions: THREE.Vector3[] = [];
  for (let z = 14; z >= -100; z -= 11.5) {
    if (Math.abs(z - LAYOUT.bridgeZ) < 5) continue;
    lampPositions.push(new THREE.Vector3(-15.2, 2.4, z));
    lampPositions.push(new THREE.Vector3(15.2, 2.4, z));
  }
  // Also add promenade lamps framing the distant Exhibition Lagoon shorelines
  for (let z = -110; z >= -215; z -= 18) {
    lampPositions.push(new THREE.Vector3(-34.5, 2.0, z));
    lampPositions.push(new THREE.Vector3(34.5, 2.0, z));
  }

  const poleGeo = new THREE.CylinderGeometry(0.055, 0.09, 4.0, 8);
  const headGeo = new THREE.SphereGeometry(0.24, 10, 10);
  const poles = new THREE.InstancedMesh(poleGeo, mats.bronze, lampPositions.length);
  const heads = new THREE.InstancedMesh(headGeo, mats.warmLight, lampPositions.length);
  const m = new THREE.Matrix4();
  lampPositions.forEach((p, i) => {
    m.makeTranslation(p.x, p.y + 2.0, p.z);
    poles.setMatrixAt(i, m);
    m.makeTranslation(p.x, p.y + 4.15, p.z);
    heads.setMatrixAt(i, m);
  });
  poles.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;
  group.add(poles, heads);

  // Instanced sculptural minimalist architectural trees (layered cypress / linden silhouettes) along quays & hilltop
  const treeSpots: { x: number; y: number; z: number; s: number }[] = [];
  const r = rng(108);
  for (let z = 10; z >= -98; z -= 9.5) {
    if (Math.abs(z - LAYOUT.bridgeZ) < 6) continue;
    [-1, 1].forEach((side) => {
      treeSpots.push({ x: side * (16.8 + r() * 1.2), y: 2.35, z: z + (r() - 0.5) * 2.5, s: 0.85 + r() * 0.45 });
    });
  }
  // Hilltop Acropolis cypress garden arc around the Observatory rim
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    // Keep front camera approach (-0.4..0.4 rad toward +Z) and pier exit (-PI/2) clear!
    const x = Math.sin(a) * 16.2;
    const z = LAYOUT.acropolis.z + Math.cos(a) * 16.2;
    if (Math.abs(x) < 4.5 && z < LAYOUT.acropolis.z - 12) continue;
    if (Math.abs(x) < 6 && z > LAYOUT.acropolis.z + 11) continue;
    treeSpots.push({ x, y: LAYOUT.acropolisY + 0.2, z, s: 0.9 + (i % 3) * 0.18 });
  }

  // Sculpted modernist architectural trees (organic European linden spheres + travertine planter boxes)
  const planterGeo = new THREE.BoxGeometry(1.15, 0.55, 1.15);
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.12, 2.0, 8);
  const crownGeo1 = new THREE.IcosahedronGeometry(1.05, 2);
  const crownGeo2 = new THREE.IcosahedronGeometry(0.76, 2);
  const planters = new THREE.InstancedMesh(planterGeo, mats.travertineWarm, treeSpots.length);
  const trunks = new THREE.InstancedMesh(trunkGeo, mats.bronze, treeSpots.length);
  const crowns1 = new THREE.InstancedMesh(crownGeo1, mats.foliage, treeSpots.length);
  const crowns2 = new THREE.InstancedMesh(crownGeo2, mats.foliage, treeSpots.length);

  const q = new THREE.Quaternion();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3();
  treeSpots.forEach((t, i) => {
    pos.set(t.x, t.y + 0.25, t.z);
    scl.setScalar(1);
    m.compose(pos, q, scl);
    planters.setMatrixAt(i, m);

    pos.set(t.x, t.y + 1.25 * t.s, t.z);
    scl.setScalar(t.s);
    m.compose(pos, q, scl);
    trunks.setMatrixAt(i, m);

    pos.set(t.x, t.y + 2.8 * t.s, t.z);
    scl.set(t.s * 1.05, t.s * 1.15, t.s * 1.05);
    m.compose(pos, q, scl);
    crowns1.setMatrixAt(i, m);

    pos.set(t.x + 0.35 * t.s, t.y + 3.65 * t.s, t.z - 0.25 * t.s);
    scl.set(t.s * 0.95, t.s * 0.9, t.s * 0.95);
    m.compose(pos, q, scl);
    crowns2.setMatrixAt(i, m);
  });
  planters.instanceMatrix.needsUpdate = true;
  trunks.instanceMatrix.needsUpdate = true;
  crowns1.instanceMatrix.needsUpdate = true;
  crowns2.instanceMatrix.needsUpdate = true;
  group.add(planters, trunks, crowns1, crowns2);

  return group;
}

/* ================================================================== INSTANCED MODERNIST NEO-PRAGUE SKYLINE */

function buildSkyline(mats: ReturnType<typeof createCityMaterials>) {
  const group = new THREE.Group();
  const r = rng(42);

  type BoxSpec = { x: number; y: number; z: number; w: number; h: number; d: number; kind: 0 | 1 | 2; crown?: boolean };
  const specs: BoxSpec[] = [];

  const pushBuilding = (x: number, z: number, w: number, h: number, d: number, kind: 0 | 1 | 2, hasSetback: boolean) => {
    specs.push({ x, y: h / 2, z, w, h, d, kind, crown: h > 22 });
    if (hasSetback && h > 13) {
      const sh = h * (0.22 + r() * 0.24);
      const sw = w * (0.62 + r() * 0.16);
      const sd = d * (0.62 + r() * 0.16);
      specs.push({ x, y: h + sh / 2, z, w: sw, h: sh, d: sd, kind: kind === 0 ? 1 : kind });
    }
  };

  // 1) Riverfront Boulevard Buildings (z = +20 to -102, flanking both sides behind the quay at |x| >= 21)
  for (let row = 0; row < 3; row++) {
    const stepZ = row === 0 ? 11.5 : 15;
    for (let z = 18; z >= -104; z -= stepZ) {
      [-1, 1].forEach((side) => {
        // Keep bridge approach axis clean at row 0
        if (row === 0 && Math.abs(z - LAYOUT.bridgeZ) < 6.5) return;
        const baseX = row === 0 ? 22.5 : row === 1 ? 35.5 : 54;
        const x = side * (baseX + (r() - 0.5) * 4.2);
        const zz = z + (r() - 0.5) * 2.8;
        const w = (row === 0 ? 6.5 : 8.5) + r() * 4.5;
        const d = (row === 0 ? 7.5 : 9.5) + r() * 4.5;
        // Graceful urban crescendo: moderate European blocks on riverfront, taller modernist spires behind!
        const h = (row === 0 ? 9 + r() * 11 : row === 1 ? 15 + r() * 18 : 22 + r() * 28);
        const kind = (Math.floor(r() * 3) % 3) as 0 | 1 | 2;
        pushBuilding(x, zz, w, h, d, kind, r() > 0.35);
      });
    }
  }

  // 2) Distant Lagoon Framing Skyline & Valley City (visible across the Exhibition Lagoon and far below the Spire!)
  for (let z = -108; z >= -268; z -= 14) {
    [-1, 1].forEach((side) => {
      for (let tier = 0; tier < 2; tier++) {
        const minX = tier === 0 ? 39 : 58;
        const x = side * (minX + r() * 14);
        const zz = z + (r() - 0.5) * 6;
        const w = 7 + r() * 6;
        const d = 7 + r() * 6;
        const h = (tier === 0 ? 10 + r() * 14 : 18 + r() * 26);
        const kind = (Math.floor(r() * 3) % 3) as 0 | 1 | 2;
        pushBuilding(x, zz, w, h, d, kind, r() > 0.4);
      }
    });
  }

  // 3) Far Scenic Horizon City Clusters behind Hero (so even looking back from the Spire you see a whole lit capital!)
  for (let i = 0; i < 36; i++) {
    const x = (r() - 0.5) * 140;
    if (Math.abs(x) < 18) continue;
    const z = 28 + r() * 48;
    const w = 7 + r() * 7;
    const d = 7 + r() * 7;
    const h = 12 + r() * 26;
    pushBuilding(x, z, w, h, d, (i % 3) as 0 | 1 | 2, r() > 0.5);
  }

  // Split into 3 refined architectural materials (dark obsidian-glass, honed slate-blue, warm modernist limestone)
  const facadeMats = [
    createFacadeMaterial("#111a2e", "#ffe2b0"),
    createFacadeMaterial("#1a2640", "#ffdca3"),
    createFacadeMaterial("#2b364d", "#ffebd0"),
  ];

  const buckets: BoxSpec[][] = [[], [], []];
  const crowns: { x: number; y: number; z: number; w: number; d: number }[] = [];
  specs.forEach((s) => {
    buckets[s.kind].push(s);
    if (s.crown) crowns.push({ x: s.x, y: s.y + s.h / 2 + 0.14, z: s.z, w: s.w * 0.94, d: s.d * 0.94 });
  });

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const p = new THREE.Vector3();
  const sc = new THREE.Vector3();

  buckets.forEach((list, k) => {
    const inst = new THREE.InstancedMesh(boxGeo, facadeMats[k], list.length);
    list.forEach((b, i) => {
      p.set(b.x, b.y, b.z);
      sc.set(b.w, b.h, b.d);
      m.compose(p, q, sc);
      inst.setMatrixAt(i, m);
    });
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  });

  // Clean subtle glowing parapet trim on signature tall towers + Prague-signature copper domes & spire needles!
  const crownGeo = new THREE.BoxGeometry(1, 0.22, 1);
  const crownInst = new THREE.InstancedMesh(crownGeo, mats.cyanLight, crowns.length);
  crowns.forEach((c, i) => {
    p.set(c.x, c.y, c.z);
    sc.set(c.w, 1, c.d);
    m.compose(p, q, sc);
    crownInst.setMatrixAt(i, m);
  });
  crownInst.instanceMatrix.needsUpdate = true;
  group.add(crownInst);

  // Prague "City of a Hundred Spires" signature copper-patina domes & pitched roofs crowning select riverfront buildings
  const copperMat = new THREE.MeshStandardMaterial({ color: "#2d5d5c", roughness: 0.42, metalness: 0.62 });
  const roofSlateMat = new THREE.MeshStandardMaterial({ color: "#1d283d", roughness: 0.56, metalness: 0.35 });
  const domeSpecs = specs.filter((s) => s.h > 14 && s.h < 28 && Math.abs(s.x) > 19 && Math.abs(s.x) < 44);
  const domeGeo = new THREE.SphereGeometry(1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const spireGeo = new THREE.ConeGeometry(0.28, 3.8, 6);
  const pitchedGeo = new THREE.ConeGeometry(1, 1, 4);
  pitchedGeo.rotateY(Math.PI / 4);

  const domeList = domeSpecs.filter((_, i) => i % 4 === 0);
  const pitchList = domeSpecs.filter((_, i) => i % 4 === 2);

  if (domeList.length > 0) {
    const domes = new THREE.InstancedMesh(domeGeo, copperMat, domeList.length);
    const spires = new THREE.InstancedMesh(spireGeo, mats.bronze, domeList.length);
    domeList.forEach((b, i) => {
      const rDome = Math.min(b.w, b.d) * 0.36;
      const topY = b.y + b.h / 2;
      p.set(b.x, topY, b.z);
      sc.set(rDome, rDome * 1.15, rDome);
      m.compose(p, q, sc);
      domes.setMatrixAt(i, m);

      p.set(b.x, topY + rDome * 1.15 + 1.8, b.z);
      sc.set(1, 1, 1);
      m.compose(p, q, sc);
      spires.setMatrixAt(i, m);
    });
    domes.instanceMatrix.needsUpdate = true;
    spires.instanceMatrix.needsUpdate = true;
    group.add(domes, spires);
  }

  if (pitchList.length > 0) {
    const pitches = new THREE.InstancedMesh(pitchedGeo, roofSlateMat, pitchList.length);
    pitchList.forEach((b, i) => {
      const topY = b.y + b.h / 2;
      const rh = 3.2 + (i % 3) * 1.1;
      p.set(b.x, topY + rh / 2, b.z);
      sc.set(b.w * 0.72, rh, b.d * 0.72);
      m.compose(p, q, sc);
      pitches.setMatrixAt(i, m);
    });
    pitches.instanceMatrix.needsUpdate = true;
    group.add(pitches);
  }

  // Far Lagoon Shoreline Low Quays so distant buildings sit grounded on solid land, never floating on water
  [-1, 1].forEach((side) => {
    const shore = new THREE.Mesh(new THREE.BoxGeometry(46, 1.9, 175), mats.stoneDark);
    shore.position.set(side * 56, 0.95, -188);
    group.add(shore);
  });

  return group;
}

/* ================================================================== HILLTOP ACROPOLIS & CANTILEVERED DAWN SKY-PIER */

function buildAcropolisAndSkyPier(mats: ReturnType<typeof createCityMaterials>) {
  const group = new THREE.Group();
  const ay = LAYOUT.acropolisY;
  const az = LAYOUT.acropolis.z;

  // Grand Circular Hilltop Terrace Plateau (Prague Castle / Petřín hilltop homage)
  const terrace = new THREE.Mesh(new THREE.CylinderGeometry(18.5, 19.6, 1.4, 64), mats.travertineWarm);
  terrace.position.set(0, ay - 0.7, az);
  group.add(terrace);

  // Sleek dark slate recessed inner terrace ring + luminous perimeter floor ring
  const innerFloor = new THREE.Mesh(new THREE.CylinderGeometry(15.2, 15.2, 0.16, 64), mats.stoneDark);
  innerFloor.position.set(0, ay + 0.04, az);
  const floorHalo = new THREE.Mesh(new THREE.TorusGeometry(15.35, 0.07, 8, 96), mats.warmLight);
  floorHalo.rotation.x = Math.PI / 2;
  floorHalo.position.set(0, ay + 0.13, az);
  group.add(innerFloor, floorHalo);

  // Sculpted monumental support substructure rising gracefully out of the Vltava valley
  const hillBase = new THREE.Mesh(new THREE.CylinderGeometry(14.8, 28, ay - 1.2, 32), mats.stoneDark);
  hillBase.position.set(0, (ay - 1.2) / 2, az);
  group.add(hillBase);

  // 8 soaring modernist fluted architectural buttress ribs sweeping up to the terrace rim
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.1, ay + 0.2, 4.2), mats.travertine);
    rib.position.set(Math.sin(a) * 17.8, (ay - 0.4) / 2, az + Math.cos(a) * 17.8);
    rib.rotation.y = a;
    group.add(rib);
  }

  // Minimalist Modernist Colonnade framing the rear-left and rear-right sides of the terrace
  const colRadius = 17.2;
  const colAngles: number[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    // Leave wide front entrance (facing +Z, toward the Spire) and Dawn Sky-Pier exit (-Z) completely unobstructed!
    const zPos = Math.cos(a);
    const xPos = Math.sin(a);
    if (Math.abs(xPos) < 0.42) continue;
    if (zPos > 0.72) continue;
    colAngles.push(a);
  }
  colAngles.forEach((a) => {
    const cx = Math.sin(a) * colRadius;
    const cz = az + Math.cos(a) * colRadius;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.4, 14), mats.travertineWarm);
    col.position.set(cx, ay + 2.7, cz);
    const capLight = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 14), mats.warmLight);
    capLight.position.set(cx, ay + 5.42, cz);
    group.add(col, capLight);
  });

  // Curved colonnade crown beams on left & right wings
  [-1, 1].forEach((side) => {
    const arcGeo = new THREE.TorusGeometry(colRadius, 0.36, 8, 36, Math.PI * 0.42);
    const arc = new THREE.Mesh(arcGeo, mats.travertineWarm);
    arc.rotation.x = Math.PI / 2;
    arc.rotation.z = side > 0 ? -Math.PI * 0.21 : Math.PI - Math.PI * 0.21;
    arc.position.set(0, ay + 5.65, az);
    group.add(arc);
  });

  // ---- CANTILEVERED DAWN SKY-PIER (z = -284 to z = -330, extending dramatically toward sunrise!)
  const pierLen = 46;
  const pierMidZ = LAYOUT.pierStartZ - pierLen / 2;
  const pierW = 6.4;

  const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(pierW, 0.65, pierLen), mats.travertineWarm);
  pierDeck.position.set(0, ay - 0.22, pierMidZ);
  const pierRunway = new THREE.Mesh(new THREE.BoxGeometry(pierW - 1.4, 0.1, pierLen - 2), mats.stoneDark);
  pierRunway.position.set(0, ay + 0.12, pierMidZ);
  group.add(pierDeck, pierRunway);

  // Crisp Square Dawn Overlook Platform at the tip of the Sky-Pier (z = -324)
  const tipDisk = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.72, 12.6), mats.travertineWarm);
  tipDisk.position.set(0, ay - 0.22, LAYOUT.finale.z);
  const tipInlay = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.12, 10.6), mats.stoneDark);
  tipInlay.position.set(0, ay + 0.14, LAYOUT.finale.z);
  const tipBarX = new THREE.BoxGeometry(12.4, 0.09, 0.09);
  const tipBarZ = new THREE.BoxGeometry(0.09, 0.09, 12.4);
  const th1 = new THREE.Mesh(tipBarX, mats.warmAmber); th1.position.set(0, ay + 0.18, LAYOUT.finale.z + 6.15);
  const th2 = new THREE.Mesh(tipBarX, mats.warmAmber); th2.position.set(0, ay + 0.18, LAYOUT.finale.z - 6.15);
  const th3 = new THREE.Mesh(tipBarZ, mats.warmAmber); th3.position.set(6.15, ay + 0.18, LAYOUT.finale.z);
  const th4 = new THREE.Mesh(tipBarZ, mats.warmAmber); th4.position.set(-6.15, ay + 0.18, LAYOUT.finale.z);
  group.add(tipDisk, tipInlay, th1, th2, th3, th4);

  // Sleek glass guardrails & glowing golden runway step-markers down both sides of the Sky-Pier
  [-pierW / 2 + 0.15, pierW / 2 - 0.15].forEach((gx) => {
    const glassRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, pierLen - 4), mats.glass);
    glassRail.position.set(gx, ay + 0.65, pierMidZ + 1);
    const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, pierLen - 4), mats.bronze);
    railTop.position.set(gx, ay + 1.2, pierMidZ + 1);
    const lightLine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, pierLen - 4), mats.warmLight);
    lightLine.position.set(gx * 0.9, ay + 0.16, pierMidZ + 1);
    group.add(glassRail, railTop, lightLine);
  });

  // Dramatic angled cantilevered structural truss struts beneath the pier
  [-295, -310].forEach((sz) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.9, 14, 1.1), mats.stoneDark);
    strut.position.set(0, ay - 6.5, sz);
    strut.rotation.x = 0.42;
    group.add(strut);
  });

  return group;
}

/* ================================================================== MASTER CITY BUILDER */

export function createNeoPragueCity() {
  const group = new THREE.Group();
  const mats = createCityMaterials();

  const bridge = buildCharlesBridge(mats);
  group.add(bridge.group);
  group.add(buildEmbankmentsAndGreenery(mats));
  group.add(buildSkyline(mats));
  group.add(buildAcropolisAndSkyPier(mats));

  const update = (time: number) => {
    // Smoothly glide the illuminated Prague Tram across the Neo-Charles Bridge!
    const span = 104;
    const x = ((time * 5.2 + 24) % span) - span / 2;
    bridge.tram.position.x = x;
  };

  return { group, update };
}
