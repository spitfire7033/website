import * as THREE from "three";
import { FOG, NOISE } from "./shaders";
import type { Shared } from "./types";
import { LAYOUT } from "./journey";
import { rng, TAU } from "./util";

/* ================================================================== DYNAMIC TWILIGHT-TO-DAWN SKY */

export function createSky(shared: Shared) {
  const uniforms = {
    uTime: shared.uTime,
    uTop: { value: new THREE.Color("#050b1b") },
    uMid: { value: new THREE.Color("#102145") },
    uHor: { value: new THREE.Color("#263c68") },
    uSunCol: { value: new THREE.Color("#fde68a") },
    uSun: { value: new THREE.Vector3(0, 0.1, -1).normalize() },
    uDawn: { value: 0.14 },
    uAurora: { value: 0.52 },
    uStars: { value: 0.95 },
    uClouds: { value: 0.55 },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main(){
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSunCol; uniform vec3 uSun;
      uniform float uTime; uniform float uDawn; uniform float uAurora; uniform float uStars; uniform float uClouds;
      varying vec3 vDir;
      ${NOISE}

      vec3 stars(vec3 d, float scale, float thresh){
        vec3 p = d * scale;
        vec3 i = floor(p);
        vec3 f = fract(p) - 0.5;
        float h = hash13(i);
        if (h < thresh) return vec3(0.0);
        vec3 o = vec3(hash13(i + 3.1), hash13(i + 7.7), hash13(i + 11.3)) - 0.5;
        float dd = length(f - o * 0.48);
        float tw = 0.62 + 0.38 * sin(uTime * (0.9 + h * 2.4) + h * 80.0);
        float s = smoothstep(0.15, 0.0, dd) * tw;
        vec3 c = mix(vec3(0.75, 0.88, 1.0), vec3(1.0, 0.92, 0.8), hash13(i + 1.7));
        return c * s * (0.45 + 2.2 * (h - thresh) / (1.0 - thresh));
      }

      void main(){
        vec3 d = normalize(vDir);
        float h = d.y;

        // 3-stop architectural sky dome gradient
        vec3 col = mix(uHor, uMid, smoothstep(-0.02, 0.24, h));
        col = mix(col, uTop, smoothstep(0.18, 0.72, h));

        // Warm horizon atmospheric glow & rising sun (rich golden-rose, never clipped white)
        vec3 sunDir = normalize(uSun);
        float sd = max(dot(d, sunDir), 0.0);
        float horBand = exp(-abs(h - 0.02) * 8.5);
        col += uSunCol * (pow(sd, 6.0) * 0.28 + horBand * pow(sd, 2.0) * 0.48) * (0.18 + uDawn * 0.85);
        // crisp glowing solar disc at dawn
        float sunDisc = smoothstep(0.9986, 0.9996, sd);
        col += mix(uSunCol, vec3(1.0, 0.94, 0.82), 0.6) * (pow(sd, 120.0) * 0.75 + sunDisc * 2.1) * smoothstep(0.35, 1.0, uDawn);

        // Subtle warm city light dome glow right at the horizon
        col += vec3(0.95, 0.62, 0.34) * exp(-abs(h - 0.01) * 20.0) * (1.0 - uDawn * 0.5) * 0.14;

        // Soft drifting high-altitude clouds catching golden/cyan rim light
        if (h > 0.015) {
          vec2 uv = d.xz / (h + 0.24);
          vec2 drift = vec2(uTime * 0.008, -uTime * 0.005);
          float c1 = fbm(uv * 0.65 + drift);
          float c2 = fbm(uv * 1.35 - drift * 1.4 + c1 * 0.6);
          float cloudMask = smoothstep(0.47, 0.78, c1 * 0.65 + c2 * 0.35);
          float hFade = smoothstep(0.02, 0.16, h) * smoothstep(0.75, 0.25, h);
          vec3 cloudShadow = mix(uTop * 1.35, uMid * 1.15, 0.5);
          vec3 cloudRim = mix(vec3(0.45, 0.78, 0.98), vec3(1.0, 0.80, 0.62), uDawn);
          vec3 cloudCol = mix(cloudShadow, cloudRim, 0.25 + 0.75 * pow(sd, 2.2) * (0.35 + uDawn));
          col = mix(col, cloudCol, cloudMask * hFade * uClouds * 0.42);
        }

        // Delicate high-latitude twilight aurora silk
        if (h > 0.04 && uAurora > 0.01) {
          vec2 q = d.xz / (h + 0.2);
          float n = fbm(q * 0.5 + vec2(uTime * 0.01, -uTime * 0.007));
          float ribbon = smoothstep(0.54, 0.84, fbm(vec2(q.x * 1.45 + n * 2.0, q.y * 0.32) + uTime * 0.009));
          float hm = smoothstep(0.06, 0.24, h) * smoothstep(0.82, 0.32, h);
          vec3 ac = mix(vec3(0.14, 0.78, 0.94), vec3(0.52, 0.46, 0.98), smoothstep(0.14, 0.52, h + n * 0.18));
          col += ac * ribbon * hm * uAurora * 0.32;
        }

        // Crisp twinkling starfield
        float sm = smoothstep(0.03, 0.25, h) * uStars;
        if (sm > 0.01) {
          col += (stars(d, 90.0, 0.935) + stars(d, 170.0, 0.968) * 0.55) * sm;
        }

        gl_FragColor = vec4(col, 1.0);
      }`,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(850, 48, 28), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -12;
  return { mesh, uniforms };
}

/* ================================================================== MOUNTAINS & PRAGUE SILHOUETTE RING */

function ridge(seed: number, octaves: number[], power: number) {
  const r = rng(seed);
  const phases = octaves.map(() => r() * TAU);
  return (a: number) => {
    let v = 0;
    let norm = 0;
    octaves.forEach((k, i) => {
      const w = 1 / Math.pow(k, 0.85);
      v += w * (1 - Math.abs(Math.sin(k * a * 0.5 + phases[i])));
      norm += w;
    });
    return Math.pow(v / norm, power);
  };
}

export function createHorizonSilhouettes(shared: Shared) {
  const group = new THREE.Group();
  const layers = [
    { radius: 520, height: 64, base: 5, seed: 11, color: "#0b1428", oct: [3, 5, 9, 17, 31, 57, 101] },
    { radius: 410, height: 38, base: 2, seed: 29, color: "#070d1c", oct: [4, 7, 13, 23, 41, 77, 139] },
  ];
  const mats: THREE.ShaderMaterial[] = [];

  layers.forEach((L) => {
    const seg = 512;
    const g = new THREE.CylinderGeometry(L.radius, L.radius, 1, seg, 1, true);
    const pos = g.attributes.position;
    const h = ridge(L.seed, L.oct, 1.55);
    const top = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const a = Math.atan2(z, x);
      if (pos.getY(i) > 0) {
        // slightly lower directly down -Z so the dawn sun rises cleanly over a valley pass
        const valleyPass = 1 - 0.55 * Math.exp(-Math.pow((a + Math.PI / 2) * 2.5, 2));
        pos.setY(i, L.base + h(a) * L.height * valleyPass);
        top[i] = 1;
      } else {
        pos.setY(i, -10);
        top[i] = 0;
      }
    }
    g.setAttribute("aTop", new THREE.BufferAttribute(top, 1));
    g.computeVertexNormals();
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: true,
      uniforms: {
        uCol: { value: new THREE.Color(L.color) },
        uHor: shared.uFogColor,
        uRim: { value: new THREE.Color("#fbbf24") },
        uRimK: { value: 0.14 },
      },
      vertexShader: /* glsl */ `
        attribute float aTop; varying float vTop; varying float vY;
        void main(){ vTop = aTop; vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uCol; uniform vec3 uHor; uniform vec3 uRim; uniform float uRimK;
        varying float vTop; varying float vY;
        void main(){
          float haze = smoothstep(-2.0, 28.0, vY);
          vec3 c = mix(uHor * 1.02, uCol, haze);
          c += uRim * smoothstep(0.92, 1.0, vTop) * uRimK;
          gl_FragColor = vec4(c, 1.0);
        }`,
    });
    mats.push(mat);
    const m = new THREE.Mesh(g, mat);
    m.frustumCulled = false;
    m.renderOrder = -10;
    group.add(m);
  });

  // Distant Prague-inspired iconic skyline silhouettes perched on the far left & right ridges
  const silMat = new THREE.MeshStandardMaterial({
    color: "#0b1428",
    roughness: 0.9,
    metalness: 0.1,
    emissive: "#152544",
    emissiveIntensity: 0.3,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#ffd89b" });
  const cyanBeaconMat = new THREE.MeshBasicMaterial({ color: "#7dd3fc" });

  // 1) Distant St. Vitus–inspired twin-spire cathedral silhouette on left ridge
  const cathedral = new THREE.Group();
  cathedral.position.set(-145, 0, -185);
  const nave = new THREE.Mesh(new THREE.BoxGeometry(18, 22, 34), silMat);
  nave.position.y = 11;
  cathedral.add(nave);
  [-5.5, 5.5].forEach((sx) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 36, 4.2), silMat);
    tower.position.set(sx, 18, 12);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.8, 18, 4), silMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(sx, 45, 12);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), beaconMat);
    tip.position.set(sx, 54.4, 12);
    cathedral.add(tower, spire, tip);
  });
  // Main tall rear spire
  const mainTower = new THREE.Mesh(new THREE.BoxGeometry(5.5, 44, 5.5), silMat);
  mainTower.position.set(0, 22, -6);
  const mainSpire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 22, 8), silMat);
  mainSpire.position.set(0, 55, -6);
  const mainTip = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), beaconMat);
  mainTip.position.set(0, 66.5, -6);
  cathedral.add(mainTower, mainSpire, mainTip);
  group.add(cathedral);

  // 2) Distant Petřín-inspired observation lattice spire on right hill
  const petrin = new THREE.Group();
  petrin.position.set(150, 6, -210);
  const baseP = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 9.5, 24, 4, 1, false), silMat);
  baseP.position.y = 12;
  const shaftP = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 3.6, 36, 4, 1, false), silMat);
  shaftP.position.y = 42;
  const deckP = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 2.2, 8), silMat);
  deckP.position.y = 56;
  const deckGlow = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.25, 8, 24), cyanBeaconMat);
  deckGlow.rotation.x = Math.PI / 2;
  deckGlow.position.y = 56;
  const needleP = new THREE.Mesh(new THREE.ConeGeometry(1.0, 14, 8), silMat);
  needleP.position.y = 64;
  const tipP = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), beaconMat);
  tipP.position.y = 71.5;
  petrin.add(baseP, shaftP, deckP, deckGlow, needleP, tipP);
  group.add(petrin);

  return { group, mats };
}

/* ================================================================== MIRROR-REFLECTIVE VLTAVA WATER */

export function createWater(shared: Shared) {
  const uniforms = {
    uTime: shared.uTime,
    uCam: shared.uCam,
    uFogColor: shared.uFogColor,
    uFogDensity: shared.uFogDensity,
    uSkyTop: { value: new THREE.Color("#050b1b") },
    uSkyMid: { value: new THREE.Color("#102145") },
    uSkyHor: { value: new THREE.Color("#263c68") },
    uSunCol: { value: new THREE.Color("#fde68a") },
    uSun: { value: new THREE.Vector3(0, 0.1, -1).normalize() },
    uDawn: { value: 0.14 },
    uAccent: { value: new THREE.Color("#38bdf8") },
    uFocus: { value: new THREE.Vector3() },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vW;
      void main(){
        vec4 w = modelMatrix * vec4(position, 1.0);
        vW = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSkyTop; uniform vec3 uSkyMid; uniform vec3 uSkyHor;
      uniform vec3 uSunCol; uniform vec3 uSun; uniform float uDawn;
      uniform vec3 uAccent; uniform vec3 uFocus;
      ${FOG}
      ${NOISE}
      varying vec3 vW;

      // Calm architectural river ripples (analytical heightfield gradient)
      float waveH(vec2 p, float t){
        float h = 0.0;
        h += sin(p.x * 0.42 + p.y * 0.22 + t * 0.85) * 0.32;
        h += sin(p.x * -0.28 + p.y * 0.56 - t * 0.65) * 0.25;
        h += sin(p.x * 1.15 - p.y * 0.85 + t * 1.35) * 0.09;
        h += (vnoise(p * 0.38 + vec2(t * 0.14, -t * 0.18)) - 0.5) * 0.35;
        h += (vnoise(p * 1.1 - vec2(t * 0.22, t * 0.15)) - 0.5) * 0.12;
        return h;
      }

      void main(){
        vec2 p = vW.xz;
        float dist = distance(vW, uCam);
        // soften ripple amplitude in distance to eliminate aliasing shimmer
        float detailFade = 1.0 / (1.0 + dist * 0.015);
        float eps = 0.18;
        float h0 = waveH(p, uTime);
        float hx = waveH(p + vec2(eps, 0.0), uTime);
        float hz = waveH(p + vec2(0.0, eps), uTime);
        vec3 N = normalize(vec3((h0 - hx) * 0.085 * detailFade, 1.0, (h0 - hz) * 0.085 * detailFade));

        vec3 V = normalize(uCam - vW);
        vec3 R = reflect(-V, N);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        // Physically inspired water Fresnel (F0 ~ 0.04)
        float fresnel = 0.05 + 0.95 * pow(1.0 - ndv, 4.2);

        // Reflect dynamic sky dome cleanly
        float ry = max(R.y, 0.0);
        vec3 skyRef = mix(uSkyHor, uSkyMid, smoothstep(0.0, 0.26, ry));
        skyRef = mix(skyRef, uSkyTop, smoothstep(0.22, 0.72, ry));

        // Deep river water absorption body color
        vec3 deepWater = mix(vec3(0.008, 0.019, 0.046), vec3(0.022, 0.044, 0.084), uDawn);
        vec3 col = mix(deepWater, skyRef * 0.82, fresnel);

        // Shimmering specular path from rising sun / moon across the river
        vec3 L = normalize(uSun);
        vec3 H = normalize(L + V);
        float specTight = pow(max(dot(N, H), 0.0), 320.0);
        float specBroad = pow(max(dot(N, H), 0.0), 36.0);
        col += uSunCol * (specTight * 1.35 + specBroad * 0.14) * (0.25 + uDawn * 0.95);

        // Warm vertical reflection columns from riverfront lanterns & bridge piers
        float rippleStretch = 0.72 + 0.28 * sin(p.y * 2.4 + h0 * 5.0 + uTime * 1.6);
        // Embankment warm light strip reflections along the boulevard (x = +-14, z = -12..-96)
        float inBoulevard = smoothstep(-4.0, -14.0, p.y) * smoothstep(-104.0, -92.0, p.y);
        float bankGlowL = exp(-abs(p.x + 13.5) * 0.26);
        float bankGlowR = exp(-abs(p.x - 13.5) * 0.26);
        col += vec3(1.0, 0.72, 0.38) * (bankGlowL + bankGlowR) * inBoulevard * rippleStretch * 0.22;

        // Bridge lantern reflection bar at z = -17.5
        float bridgeRef = exp(-abs(p.y + 17.5) * 0.22) * exp(-abs(p.x) * 0.045);
        col += vec3(1.0, 0.76, 0.44) * bridgeRef * rippleStretch * 0.28;

        // Subtle signature pools under Hero monument, Kate terracotta island, Jana alabaster island, Spire
        float heroPool = exp(-dot(p - vec2(0.0, 0.0), p - vec2(0.0, 0.0)) * 0.018);
        col += vec3(0.22, 0.74, 0.97) * heroPool * rippleStretch * 0.22;

        float katePool = exp(-dot(p - vec2(${LAYOUT.kate.x.toFixed(1)}, ${LAYOUT.kate.z.toFixed(1)}), p - vec2(${LAYOUT.kate.x.toFixed(1)}, ${LAYOUT.kate.z.toFixed(1)})) * 0.014);
        col += vec3(0.92, 0.58, 0.42) * katePool * rippleStretch * 0.26;

        float janaPool = exp(-dot(p - vec2(${LAYOUT.jana.x.toFixed(1)}, ${LAYOUT.jana.z.toFixed(1)}), p - vec2(${LAYOUT.jana.x.toFixed(1)}, ${LAYOUT.jana.z.toFixed(1)})) * 0.014);
        col += vec3(0.92, 0.84, 0.72) * janaPool * rippleStretch * 0.22;

        float spirePool = exp(-dot(p - vec2(${LAYOUT.spire.x.toFixed(1)}, ${LAYOUT.spire.z.toFixed(1)}), p - vec2(${LAYOUT.spire.x.toFixed(1)}, ${LAYOUT.spire.z.toFixed(1)})) * 0.008);
        col += vec3(0.38, 0.72, 0.98) * spirePool * rippleStretch * 0.24;

        // Soft focus pool near currently active landmark
        float focusPool = exp(-dot(p - uFocus.xz, p - uFocus.xz) * 0.014);
        col += uAccent * focusPool * rippleStretch * 0.14;

        // Seamless atmospheric fog into horizon
        col = mix(col, uFogColor, fogFactor(vW));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100, 1, 1), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0, -160);
  mesh.renderOrder = -8;
  return { mesh, uniforms };
}

/* ================================================================== ATMOSPHERE MOTES */

export function createAtmosphereMotes(shared: Shared, count: number, pixelRatio: number) {
  const box = new THREE.Vector3(80, 26, 80);
  const r = rng(13);
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = r() * box.x;
    pos[i * 3 + 1] = r() * box.y;
    pos[i * 3 + 2] = r() * box.z;
    seed[i] = r();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

  const uniforms = {
    uTime: shared.uTime,
    uCam: shared.uCam,
    uBox: { value: box },
    uPx: { value: pixelRatio },
    uColor: { value: new THREE.Color("#fde68a") },
    uColor2: { value: new THREE.Color("#7dd3fc") },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime; uniform vec3 uCam; uniform vec3 uBox; uniform float uPx;
      varying float vA; varying float vS;
      void main(){
        vec3 p = position;
        p.y += uTime * (0.09 + aSeed * 0.16);
        p.x += sin(uTime * 0.22 + aSeed * 42.0) * 1.1;
        p.z += cos(uTime * 0.19 + aSeed * 25.0) * 1.1;
        vec3 c = vec3(uCam.x, max(6.0, uCam.y), uCam.z);
        vec3 rel = mod(p - c + uBox * 0.5, uBox) - uBox * 0.5;
        vec3 w = c + rel;
        vec4 mv = viewMatrix * vec4(w, 1.0);
        gl_Position = projectionMatrix * mv;
        float dist = -mv.z;
        gl_PointSize = (1.1 + aSeed * 2.2) * uPx * (14.0 / max(dist, 0.8));
        vec3 e = abs(rel) / uBox;
        float edge = 1.0 - smoothstep(0.32, 0.5, max(e.x, max(e.y, e.z)));
        vA = edge * (0.16 + 0.6 * aSeed) * smoothstep(1.2, 4.5, dist) * (0.55 + 0.45 * sin(uTime * 1.5 + aSeed * 90.0));
        vS = aSeed;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform vec3 uColor2;
      varying float vA; varying float vS;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(mix(uColor, uColor2, step(0.45, vS)) * 1.25, a * a * vA);
      }`,
  });

  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;
  return { points, uniforms };
}

/* ================================================================== LIVING RIVER FERRIES & SKY GLIDERS */

export function createRiverLife() {
  const group = new THREE.Group();

  type Boat = {
    mesh: THREE.Group;
    x: number;
    zMin: number;
    zMax: number;
    speed: number;
    phase: number;
  };
  const boats: Boat[] = [];

  const hullMat = new THREE.MeshStandardMaterial({ color: "#151e32", metalness: 0.7, roughness: 0.28 });
  const cabinMat = new THREE.MeshBasicMaterial({ color: "#ffe1a8" });
  const wakeMat = new THREE.MeshBasicMaterial({
    color: "#7dd3fc",
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const lanes = [
    { x: -3.2, zMin: -102, zMax: 22, speed: 2.3, phase: 0.12 },
    { x: 3.4, zMin: -102, zMax: 22, speed: -2.0, phase: 0.64 },
    { x: -24, zMin: -215, zMax: -98, speed: 2.6, phase: 0.3 },
    { x: 24, zMin: -215, zMax: -98, speed: -2.2, phase: 0.8 },
    { x: -34, zMin: -280, zMax: -140, speed: 3.0, phase: 0.5 },
    { x: 36, zMin: -280, zMax: -140, speed: -2.7, phase: 0.2 },
  ];

  lanes.forEach((l) => {
    const b = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 3.2), hullMat);
    hull.position.y = 0.12;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 1.7), cabinMat);
    cabin.position.set(0, 0.32, 0.1);
    const wake = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 6.5), wakeMat);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.03, l.speed > 0 ? -4.5 : 4.5);
    b.add(hull, cabin, wake);
    if (l.speed < 0) b.rotation.y = Math.PI;
    group.add(b);
    boats.push({ mesh: b, ...l });
  });

  // High-altitude graceful light gliders / sky trams crossing far above the skyline
  type Glider = { mesh: THREE.Mesh; radius: number; y: number; speed: number; offset: number; cz: number };
  const gliders: Glider[] = [];
  const gliderGeo = new THREE.CapsuleGeometry(0.09, 1.8, 4, 8);
  gliderGeo.rotateX(Math.PI / 2);
  const gliderMat = new THREE.MeshBasicMaterial({ color: "#bae6fd" });
  const gliderMatWarm = new THREE.MeshBasicMaterial({ color: "#fde68a" });

  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(gliderGeo, i % 2 === 0 ? gliderMat : gliderMatWarm);
    group.add(m);
    gliders.push({
      mesh: m,
      radius: 55 + i * 16,
      y: 28 + (i % 3) * 9,
      speed: (0.045 + i * 0.008) * (i % 2 ? -1 : 1),
      offset: i * 1.1,
      cz: -80 - i * 32,
    });
  }

  const update = (time: number) => {
    boats.forEach((b) => {
      const span = b.zMax - b.zMin;
      let t = (b.phase + (time * Math.abs(b.speed)) / span) % 1;
      if (b.speed < 0) t = 1 - t;
      b.mesh.position.set(b.x, 0.02 + Math.sin(time * 2 + b.phase * 10) * 0.02, b.zMin + t * span);
    });
    gliders.forEach((g) => {
      const a = time * g.speed + g.offset;
      const x = Math.cos(a) * g.radius;
      const z = g.cz + Math.sin(a) * g.radius * 0.55;
      const dx = -Math.sin(a) * g.radius * g.speed;
      const dz = Math.cos(a) * g.radius * 0.55 * g.speed;
      g.mesh.position.set(x, g.y + Math.sin(time * 0.6 + g.offset) * 1.2, z);
      g.mesh.rotation.y = Math.atan2(dx, dz);
    });
  };

  return { group, update };
}

/* ================================================================== SUBTLE FLOATING JOURNEY RIBBON */

export function createJourneyRibbon(shared: Shared, curve: THREE.Curve<THREE.Vector3>) {
  const samples = 600;
  const width = 0.22;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    const p = curve.getPoint(i / samples);
    // keep the guide ribbon subtly gliding just over the water along river/lagoon, rising softly near the hilltop
    const y = p.z < -238 ? Math.max(0.08, p.y - 4.2) : 0.08;
    pts.push(new THREE.Vector3(p.x, y, p.z));
  }
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const side = new THREE.Vector3();

  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const dir = b.clone().sub(a).setY(0).normalize();
    side.set(-dir.z, 0, dir.x).multiplyScalar(width / 2);
    pos.push(pts[i].x - side.x, pts[i].y, pts[i].z - side.z, pts[i].x + side.x, pts[i].y, pts[i].z + side.z);
    uv.push(lens[i], 0, lens[i], 1);
    if (i < pts.length - 1) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);

  const uniforms = {
    uTime: shared.uTime,
    uCam: shared.uCam,
    uFogColor: shared.uFogColor,
    uFogDensity: shared.uFogDensity,
    uColor: { value: new THREE.Color("#38bdf8") },
    uHead: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vW;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uTime; uniform float uHead;
      ${FOG}
      varying vec2 vUv; varying vec3 vW;
      void main(){
        float across = abs(vUv.y - 0.5) * 2.0;
        float core = pow(1.0 - across, 2.6);
        float s = vUv.x;
        float comet = pow(fract(s / 24.0 - uTime * 0.2), 11.0);
        float ahead = smoothstep(-4.0, 14.0, s - uHead);
        float behind = 1.0 - smoothstep(0.0, 35.0, uHead - s);
        float k = (0.14 + comet * 1.45) * core * mix(0.25 * behind, 0.85, ahead);
        vec3 c = uColor * k * (1.0 - fogFactor(vW));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -6;
  const lengthAt = (t: number) => {
    const f = Math.min(Math.max(t, 0), 1) * samples;
    const i = Math.floor(f);
    const j = Math.min(i + 1, samples);
    return lens[i] + (lens[j] - lens[i]) * (f - i);
  };
  return { mesh, uniforms, lengthAt };
}
