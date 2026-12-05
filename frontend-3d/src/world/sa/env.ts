import * as THREE from "three";
import { FOG, NOISE } from "../shaders";
import type { Shared } from "../types";
import { rng, TAU } from "../util";
import { SA_LAYOUT } from "./journey";

/* ================================================================== LOS SANTOS GROUND, ASPHALT, BEACH & PACIFIC OCEAN */

export function createSAGroundAndOcean(shared: Shared) {
  const uniforms = {
    uTime: shared.uTime,
    uCam: shared.uCam,
    uFogColor: shared.uFogColor,
    uFogDensity: shared.uFogDensity,
    uSkyTop: { value: new THREE.Color("#1f1d45") },
    uSkyMid: { value: new THREE.Color("#7d4558") },
    uSkyHor: { value: new THREE.Color("#e89248") },
    uSunCol: { value: new THREE.Color("#ffcb77") },
    uSun: { value: new THREE.Vector3(0, 0.12, -1).normalize() },
    uDawn: { value: 0.85 },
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
      ${FOG}
      ${NOISE}
      varying vec3 vW;

      float waveH(vec2 p, float t){
        float h = 0.0;
        h += sin(p.x * 0.32 + p.y * 0.55 + t * 1.15) * 0.35;
        h += sin(p.x * -0.45 + p.y * 0.25 - t * 0.85) * 0.24;
        h += (vnoise(p * 0.45 + vec2(t * 0.12, -t * 0.25)) - 0.5) * 0.38;
        return h;
      }

      void main(){
        vec2 p = vW.xz;
        float dist = distance(vW, uCam);

        // Region transition along -Z (note: p.y == world Z, negative going forward):
        //   z > -274   : Los Santos sun-warmed asphalt boulevard, Grove St cul-de-sac, concrete sidewalks
        //  -274..-292  : Golden Santa Maria Beach sand & gentle surf foam
        //   z < -292   : Shimmering Pacific Ocean sunset reflection!
        float southOfCoast = 1.0 - smoothstep(-294.0, -288.0, p.y); // 1 when z < -294 (Pacific Ocean)
        float sandBand = (1.0 - smoothstep(-278.0, -272.0, p.y)) * smoothstep(-295.0, -288.0, p.y);

        // ---- 1) LOS SANTOS ASPHALT BOULEVARD + GROVE STREET CUL-DE-SAC
        float grain = vnoise(p * 1.8) * 0.06;
        // Grove Street circular asphalt cul-de-sac around (0, 0)
        float groveR = length(p - vec2(0.0, 0.0));
        float inGrove = 1.0 - smoothstep(10.8, 11.4, groveR);
        // Wide Los Santos Boulevard running straight down center (|x| < 11.8, z < 0)
        float zNorthOfBeach = smoothstep(-274.0, -268.0, p.y); // 1 when z > -268
        float zSouthOfGrove = 1.0 - smoothstep(-6.0, 2.0, p.y); // 1 when z < -6
        float inRoad = (1.0 - smoothstep(11.4, 12.0, abs(p.x))) * zSouthOfGrove * zNorthOfBeach;
        // Cross avenue intersections every 36m along Downtown & Sunset Blvd
        float zInCity = (1.0 - smoothstep(-26.0, -22.0, p.y)) * smoothstep(-245.0, -240.0, p.y);
        float inCross = (1.0 - smoothstep(4.2, 4.8, abs(mod(p.y + 18.0, 36.0) - 18.0))) * zInCity;
        float asphaltMask = max(inGrove, max(inRoad, inCross));

        vec3 asphaltCol = vec3(0.08, 0.085, 0.105) + grain * 0.4;
        vec3 concreteCol = vec3(0.18, 0.17, 0.175) + grain * 0.5;
        vec3 landCol = mix(concreteCol, asphaltCol, asphaltMask);

        // Iconic San Andreas Double-Yellow Center Lines & White Dashed Lane Dividers!
        float onBlvd = (1.0 - smoothstep(10.5, 11.2, abs(p.x))) * (1.0 - smoothstep(-14.0, -10.0, p.y)) * smoothstep(-270.0, -264.0, p.y);
        float dblYellow = (1.0 - smoothstep(0.06, 0.12, abs(abs(p.x) - 0.24))) * onBlvd;
        float laneDash = (1.0 - smoothstep(0.08, 0.14, abs(abs(p.x) - 5.4))) * step(0.45, fract(p.y * 0.16)) * onBlvd;
        // Grove Street concrete curb ring
        float groveCurb = (1.0 - smoothstep(0.12, 0.34, abs(groveR - 11.1))) * (1.0 - inRoad);
        landCol = mix(landCol, vec3(0.95, 0.72, 0.22), dblYellow * 0.92);
        landCol = mix(landCol, vec3(0.85, 0.86, 0.9), laneDash * 0.65);
        landCol = mix(landCol, vec3(0.48, 0.45, 0.44), groveCurb * 0.85);

        // Subtle warm sunset glossy reflection on the California asphalt boulevard!
        vec3 V = normalize(uCam - vW);
        vec3 L = normalize(uSun);
        vec3 H = normalize(L + V);
        float roadSpec = pow(max(dot(vec3(0.0, 1.0, 0.0), H), 0.0), 42.0) * asphaltMask * 0.22;
        landCol += uSunCol * roadSpec;
        // Warm sodium streetlamp ground pools along both sidewalks
        float lampGlow = exp(-abs(abs(p.x) - 12.2) * 0.35) * (0.5 + 0.5 * cos(p.y * 0.45)) * smoothstep(-270.0, -240.0, p.y);
        landCol += vec3(1.0, 0.64, 0.28) * lampGlow * 0.16;

        // ---- 2) GOLDEN SANTA MARIA BEACH SAND & GENTLE SURF FOAM
        vec3 sandCol = vec3(0.56, 0.44, 0.32) * (0.85 + 0.15 * vnoise(p * 0.6));
        float surfWave = sin(p.x * 0.15 + uTime * 1.4) * 1.1;
        float foam = (1.0 - smoothstep(0.0, 1.4, abs(p.y - (-291.5 + surfWave)))) * 0.55;
        vec3 beachCol = mix(landCol, sandCol, sandBand);

        // ---- 3) SHIMMERING PACIFIC OCEAN (z < -290)
        float detailFade = 1.0 / (1.0 + dist * 0.012);
        float h0 = waveH(p, uTime);
        float hx = waveH(p + vec2(0.22, 0.0), uTime);
        float hz = waveH(p + vec2(0.0, 0.22), uTime);
        vec3 N = normalize(vec3((h0 - hx) * 0.12 * detailFade, 1.0, (h0 - hz) * 0.12 * detailFade));
        vec3 R = reflect(-V, N);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fresnel = 0.06 + 0.94 * pow(1.0 - ndv, 3.8);
        float ry = max(R.y, 0.0);
        vec3 skyRef = mix(uSkyHor, uSkyMid, smoothstep(0.0, 0.25, ry));
        skyRef = mix(skyRef, uSkyTop, smoothstep(0.22, 0.72, ry));

        vec3 oceanCol = mix(vec3(0.03, 0.055, 0.11), skyRef * 0.9, fresnel);
        vec3 Ho = normalize(L + V);
        oceanCol += uSunCol * (pow(max(dot(N, Ho), 0.0), 220.0) * 1.8 + pow(max(dot(N, Ho), 0.0), 24.0) * 0.26);
        oceanCol += vec3(0.95, 0.88, 0.82) * foam;

        vec3 col = mix(beachCol, oceanCol, southOfCoast);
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

/* ================================================================== CALIFORNIA MOUNTAIN RIDGES (MOUNT CHILIAD / VINEWOOD) */

export function createSAMountains(shared: Shared) {
  const group = new THREE.Group();
  const r = rng(77);
  const seg = 384;
  const radius = 470;
  const g = new THREE.CylinderGeometry(radius, radius, 1, seg, 1, true);
  const pos = g.attributes.position;
  const top = new Float32Array(pos.count);
  const phases = [0, 1, 2, 3, 4].map(() => r() * TAU);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    if (pos.getY(i) > 0) {
      // Open ocean horizon directly down -Z (Santa Maria Beach faces the open Pacific!)
      const oceanGap = 1 - Math.exp(-Math.pow((a + Math.PI / 2) * 1.85, 2));
      let h = 0;
      [3, 7, 13, 25, 43].forEach((k, idx) => {
        h += (1 / Math.pow(k, 0.72)) * (0.5 + 0.5 * Math.sin(k * a + phases[idx]));
      });
      pos.setY(i, Math.max(0.1, (4 + h * 46) * oceanGap));
      top[i] = oceanGap;
    } else {
      pos.setY(i, -12);
      top[i] = 0;
    }
  }
  g.setAttribute("aTop", new THREE.BufferAttribute(top, 1));
  g.computeVertexNormals();

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: true,
    uniforms: {
      uCol: { value: new THREE.Color("#21162c") },
      uHor: shared.uFogColor,
      uRim: { value: new THREE.Color("#ffae52") },
    },
    vertexShader: /* glsl */ `
      attribute float aTop; varying float vTop; varying float vY;
      void main(){ vTop = aTop; vY = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uCol; uniform vec3 uHor; uniform vec3 uRim;
      varying float vTop; varying float vY;
      void main(){
        float haze = smoothstep(-2.0, 26.0, vY);
        vec3 c = mix(uHor * 1.02, uCol, haze);
        c += uRim * smoothstep(0.85, 1.0, vTop) * 0.16;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

  const mesh = new THREE.Mesh(g, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  group.add(mesh);
  return { group, mat };
}

/* ================================================================== LIVE LOS SANTOS TRAFFIC & PATROL CHOPPER */

export function createSATrafficAndChopper() {
  const group = new THREE.Group();

  // 1) Stylized low-slung California traffic streams cruising on the Overpass & Downtown Boulevard
  type Car = { mesh: THREE.Group; axis: "x" | "z"; fixed: number; y: number; min: number; max: number; speed: number; phase: number };
  const cars: Car[] = [];

  const bodyColors = ["#1e293b", "#7f1d1d", "#14532d", "#78350f", "#334155", "#3f3f46"];
  const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.85, 1.5) });
  const tailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.1, 0.25, 0.18) });

  const makeCar = (colorHex: string) => {
    const c = new THREE.Group();
    const bMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.65, roughness: 0.28 });
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.5, 3.4), bMat);
    chassis.position.y = 0.42;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.42, 1.65), new THREE.MeshStandardMaterial({ color: "#0b0f18", roughness: 0.2, metalness: 0.5 }));
    cabin.position.set(0, 0.85, -0.15);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.1), headMat);
    hl.position.set(0, 0.46, 1.72);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.16, 0.1), tailMat);
    tl.position.set(0, 0.46, -1.72);
    c.add(chassis, cabin, hl, tl);
    return c;
  };

  // Freeway Overpass traffic zipping left/right at z = SA_LAYOUT.overpassZ, y = 9.3!
  for (let i = 0; i < 8; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const car = makeCar(bodyColors[i % bodyColors.length]);
    car.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(car);
    cars.push({
      mesh: car,
      axis: "x",
      fixed: SA_LAYOUT.overpassZ + (dir > 0 ? 1.55 : -1.55),
      y: 9.28,
      min: -75,
      max: 75,
      speed: dir * (13 + (i % 3) * 3.2),
      phase: (i * 0.23) % 1,
    });
  }

  // Side boulevard traffic lanes (far outer lanes x = ±10.2 so they NEVER cross the camera or displays!)
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 === 0 ? -1 : 1;
    const car = makeCar(bodyColors[(i + 2) % bodyColors.length]);
    car.rotation.y = dir > 0 ? 0 : Math.PI;
    group.add(car);
    cars.push({
      mesh: car,
      axis: "z",
      fixed: dir > 0 ? 10.3 : -10.3,
      y: 0.05,
      min: -210,
      max: -24,
      speed: dir * (11 + (i % 3) * 2.5),
      phase: (i * 0.31) % 1,
    });
  }

  // 2) Iconic Los Santos Patrol Helicopter orbiting high above Downtown with a sweeping spotlight cone!
  const chopper = new THREE.Group();
  const chopMat = new THREE.MeshStandardMaterial({ color: "#151c2c", metalness: 0.65, roughness: 0.32 });
  const fuse = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 3.0), chopMat);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 2.8), chopMat);
  tail.position.set(0, 0.15, -2.5);
  const rotor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 0.22), chopMat);
  rotor.position.y = 0.72;
  const navRed = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), tailMat);
  navRed.position.set(0, 0.4, -3.7);
  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(4.2, 22, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: "#fff5d6",
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  beam.position.set(0, -10.5, 4.2);
  beam.rotation.x = -0.36;
  chopper.add(fuse, tail, rotor, navRed, beam);
  group.add(chopper);

  const update = (time: number) => {
    cars.forEach((c) => {
      const span = c.max - c.min;
      let t = (c.phase + (time * Math.abs(c.speed)) / span) % 1;
      if (c.speed < 0) t = 1 - t;
      const val = c.min + t * span;
      if (c.axis === "x") c.mesh.position.set(val, c.y, c.fixed);
      else c.mesh.position.set(c.fixed, c.y, val);
    });

    const a = time * 0.14;
    const cx = Math.cos(a) * 34;
    const cz = -125 + Math.sin(a) * 48;
    chopper.position.set(cx, 33 + Math.sin(time * 0.7) * 1.4, cz);
    chopper.rotation.y = Math.atan2(-Math.sin(a) * 34, Math.cos(a) * 48);
    rotor.rotation.y = time * 26;
  };

  return { group, update };
}
