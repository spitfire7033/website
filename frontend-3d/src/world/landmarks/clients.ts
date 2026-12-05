import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LAYOUT } from "../journey";
import type { BuildCtx, Landmark } from "../types";
import { additive, canvasTexture, faceToward, rr, TAU } from "../util";

/* ================================================================== RAZOR-SHARP SCROLLING SCREEN SHADER */

export function createWebsiteScreenMaterial(tex: THREE.Texture, screenAspect: number, imgWidth: number, imgHeight: number) {
  const fullAspect = imgWidth / Math.max(1, imgHeight);
  // Fraction of full screenshot height visible inside the viewport window at once
  const windowFrac = Math.min(1.0, Math.max(0.14, fullAspect / screenAspect));

  const uniforms = {
    uMap: { value: tex },
    uWindow: { value: windowFrac },
    uScroll: { value: 0 },
    uBrightness: { value: 0.94 }, // Crisp editorial brightness safely below the 1.32 HDR bloom threshold!
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    toneMapped: true,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vPosW;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vPosW = wp.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform float uWindow;
      uniform float uScroll;
      uniform float uBrightness;
      varying vec2 vUv;
      varying vec3 vNormalW;
      varying vec3 vPosW;

      void main(){
        // Map screen vUv.y (0 bottom .. 1 top) to the scrolling viewport slice of the full screenshot
        float imgY = mix(1.0 - uWindow, 0.0, uScroll) + vUv.y * uWindow;
        vec4 texel = texture2D(uMap, vec2(vUv.x, clamp(imgY, 0.001, 0.999)));

        // Crisp color-accurate output safely calibrated below bloom threshold
        vec3 col = texel.rgb * uBrightness;

        // Ultra-subtle laminated display glass sheen at grazing angles
        vec3 V = normalize(cameraPosition - vPosW);
        float ndv = clamp(dot(normalize(vNormalW), V), 0.0, 1.0);
        float glassSheen = pow(1.0 - ndv, 3.8) * 0.11;
        // subtle clean diagonal studio highlight
        float diag = smoothstep(0.62, 0.98, vUv.x * 0.6 + vUv.y * 0.5) * 0.035;
        col += vec3(0.86, 0.93, 1.0) * (glassSheen + diag);

        gl_FragColor = vec4(col, 1.0);
      }`,
  });

  return { mat, uniforms };
}

/** Crisp browser chrome bar texture positioned cleanly atop each 3D Studio Display. */
function createChromeBarTexture(domain: string, darkChrome: boolean) {
  return canvasTexture(1024, 64, (c, w, h) => {
    c.fillStyle = darkChrome ? "#141822" : "#f5f1ec";
    c.fillRect(0, 0, w, h);
    c.fillStyle = darkChrome ? "rgba(255,255,255,0.08)" : "rgba(30,29,27,0.08)";
    c.fillRect(0, h - 2, w, 2);

    // Subtle traffic dots
    ["#e57373", "#f4c465", "#5ec492"].forEach((col, i) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(28 + i * 20, h / 2, 6, 0, TAU);
      c.fill();
    });

    // Centered URL pill
    c.fillStyle = darkChrome ? "rgba(255,255,255,0.07)" : "rgba(30,29,27,0.06)";
    rr(c, w / 2 - 210, 14, 420, 36, 18);
    c.fill();

    // Live dot + domain
    c.fillStyle = "#34d399";
    c.beginPath();
    c.arc(w / 2 - 178, h / 2, 4.5, 0, TAU);
    c.fill();

    c.fillStyle = darkChrome ? "#e2e8f0" : "#2d2926";
    c.font = "600 20px 'JetBrains Mono', monospace";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(domain, w / 2 + 8, h / 2 + 1);
  });
}

/* ================================================================== STUDIO DISPLAY + PHONE HARDWARE BUILDER */

export type ShowcaseOpts = {
  domain: string;
  desktopTex: THREE.Texture;
  desktopDim: [number, number];
  mobileTex: THREE.Texture;
  mobileDim: [number, number];
  frameColor: string;
  accentColor: string;
  darkChrome: boolean;
  phoneSide: -1 | 1;
};

export function buildStudioHardware(opts: ShowcaseOpts) {
  const rig = new THREE.Group();

  const frameMat = new THREE.MeshPhysicalMaterial({
    color: opts.frameColor,
    metalness: 0.88,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const bezelDark = new THREE.MeshStandardMaterial({
    color: "#0b0f18",
    roughness: 0.28,
    metalness: 0.4,
  });
  const standMat = new THREE.MeshPhysicalMaterial({
    color: opts.frameColor,
    metalness: 0.9,
    roughness: 0.18,
  });

  // 1) Cinema Studio Desktop Display (4.25m wide x 2.68m tall — huge, clean, effortless to read!)
  const deskGroup = new THREE.Group();
  const monW = 4.28;
  const monH = 2.72;
  const screenW = 4.08;
  const chromeH = 0.22;
  const screenH = 2.32;

  const chassis = new THREE.Mesh(new RoundedBoxGeometry(monW, monH, 0.14, 4, 0.06), frameMat);
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(monW - 0.08, monH - 0.08, 0.04, 3, 0.04), bezelDark);
  bezel.position.z = 0.062;

  // Browser chrome strip positioned cleanly above the live scrolling viewport (zero clipping!)
  const chromeTex = createChromeBarTexture(opts.domain, opts.darkChrome);
  const chromeMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(screenW, chromeH),
    new THREE.MeshBasicMaterial({ map: chromeTex, color: new THREE.Color(0.92, 0.92, 0.92) })
  );
  chromeMesh.position.set(0, monH / 2 - 0.1 - chromeH / 2, 0.086);

  // Live scrolling real desktop screenshot flush below browser chrome
  const deskScreen = createWebsiteScreenMaterial(opts.desktopTex, screenW / screenH, opts.desktopDim[0], opts.desktopDim[1]);
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), deskScreen.mat);
  screenMesh.position.set(0, monH / 2 - 0.1 - chromeH - screenH / 2, 0.086);

  // Precision machined L-stand connecting monitor cleanly down to pedestal
  const stem = new THREE.Mesh(new RoundedBoxGeometry(0.54, 1.35, 0.08, 3, 0.02), standMat);
  stem.position.set(0, -monH / 2 - 0.46, -0.1);
  stem.rotation.x = 0.08;
  const foot = new THREE.Mesh(new RoundedBoxGeometry(1.52, 0.07, 0.95, 3, 0.02), standMat);
  foot.position.set(0, -monH / 2 - 1.08, 0.02);

  deskGroup.add(chassis, bezel, chromeMesh, screenMesh, stem, foot);
  rig.add(deskGroup);

  // 2) Matching Floating 3D Bezel-less Smartphone showing the real mobile website!
  const phoneGroup = new THREE.Group();
  const pW = 1.06;
  const pH = 2.16;
  const pScW = 0.95;
  const pScH = 2.02;

  phoneGroup.position.set(opts.phoneSide * 2.55, -0.34, 0.56);
  phoneGroup.rotation.y = -opts.phoneSide * 0.28;

  const pChassis = new THREE.Mesh(new RoundedBoxGeometry(pW, pH, 0.095, 4, 0.08), frameMat);
  const pBezel = new THREE.Mesh(new RoundedBoxGeometry(pW - 0.05, pH - 0.05, 0.03, 3, 0.06), bezelDark);
  pBezel.position.z = 0.04;

  const mobScreen = createWebsiteScreenMaterial(opts.mobileTex, pScW / pScH, opts.mobileDim[0], opts.mobileDim[1]);
  const pScreenMesh = new THREE.Mesh(new THREE.PlaneGeometry(pScW, pScH), mobScreen.mat);
  pScreenMesh.position.z = 0.058;

  // Sleek subtle speaker notch tucked cleanly at the very top bezel edge so mobile header text stays 100% unobstructed
  const pill = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.028, 0.014, 2, 0.012), bezelDark);
  pill.position.set(0, pScH / 2 - 0.02, 0.064);

  phoneGroup.add(pChassis, pBezel, pScreenMesh, pill);
  rig.add(phoneGroup);

  return { rig, deskGroup, phoneGroup, deskUniforms: deskScreen.uniforms, mobUniforms: mobScreen.uniforms };
}

/** Smooth showcase auto-scroll cycle: dwells generously on hero, smoothly scrolls down page, pauses, glides back up. */
export function autoScrollCycle(t: number, period = 16) {
  const phase = (t % period) / period;
  if (phase < 0.30) return 0; // dwell on crisp hero section!
  if (phase < 0.68) {
    const f = (phase - 0.30) / 0.38;
    return f * f * (3 - 2 * f);
  }
  if (phase < 0.82) return 1; // dwell on lower section
  const f = (phase - 0.82) / 0.18;
  return 1 - f * f * (3 - 2 * f);
}

/* ================================================================== ISLAND 1: KATEŘINA FRYDRYŠKOVÁ (TERRACOTTA PAVILION) */

function createKatePavilion(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.kate.x, 0, LAYOUT.kate.z);

  const stoneBase = new THREE.MeshStandardMaterial({ color: "#1c1819", roughness: 0.65, metalness: 0.16 });
  const warmSandstone = new THREE.MeshStandardMaterial({ color: "#8c7f74", roughness: 0.62, metalness: 0.08 });
  const terracotta = new THREE.MeshStandardMaterial({ color: "#a86649", roughness: 0.52, metalness: 0.12 });
  const warmGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.15, 0.92) });

  // Crisp Square Architectural Terracotta-and-Sandstone Exhibition Island over mirror water
  const deckBase = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.68, 9.8), stoneBase);
  deckBase.position.y = 0.34;
  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.24, 9.0), warmSandstone);
  deckTop.position.y = 0.78;
  const rimBarX = new THREE.BoxGeometry(9.95, 0.06, 0.06);
  const rimBarZ = new THREE.BoxGeometry(0.06, 0.06, 9.95);
  const r1 = new THREE.Mesh(rimBarX, warmGlow); r1.position.set(0, 0.16, 4.95);
  const r2 = new THREE.Mesh(rimBarX, warmGlow); r2.position.set(0, 0.16, -4.95);
  const r3 = new THREE.Mesh(rimBarZ, warmGlow); r3.position.set(4.95, 0.16, 0);
  const r4 = new THREE.Mesh(rimBarZ, warmGlow); r4.position.set(-4.95, 0.16, 0);

  // Center architectural display plinth (clean sharp square geometry)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 1.5), stoneBase);
  plinth.position.y = 1.2;
  const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.1, 1.62), terracotta);
  plinthCap.position.y = 1.54;
  root.add(deckBase, deckTop, r1, r2, r3, r4, plinth, plinthCap);

  // Align showcase stage directly facing the camera at the `proj-kate` focus!
  const stage = new THREE.Group();
  stage.position.y = 0;
  faceToward(stage, ctx.camForFocus("proj-kate"), 0, LAYOUT.kate);
  root.add(stage);

  // Architectural curved terracotta vertical louvre pavilion backdrop behind the display
  const louvreCount = 11;
  for (let i = 0; i < louvreCount; i++) {
    const t = (i / (louvreCount - 1)) - 0.5;
    const angle = t * 1.15;
    const radius = 4.35;
    const h = 4.6 + Math.cos(t * Math.PI) * 0.9;
    const fin = new THREE.Mesh(new RoundedBoxGeometry(0.18, h, 0.48, 2, 0.03), i % 3 === 1 ? terracotta : warmSandstone);
    fin.position.set(Math.sin(angle) * radius, 0.9 + h / 2, -Math.cos(angle) * radius + 1.1);
    fin.rotation.y = -angle;
    stage.add(fin);
  }

  // Bespoke 3D Studio Display + Floating Smartphone showing REAL katerinafrydryskova.cz!
  const hw = buildStudioHardware({
    domain: "katerinafrydryskova.cz",
    desktopTex: ctx.assets.kateDesktop,
    desktopDim: [1280, 2100],
    mobileTex: ctx.assets.kateMobile,
    mobileDim: [560, 1212],
    frameColor: "#d9c5b2", // warm champagne anodized aluminum
    accentColor: "#e0a285",
    darkChrome: false,
    phoneSide: 1, // phone on right side of monitor
  });
  hw.rig.position.set(-0.4, 3.92, 0.25);
  stage.add(hw.rig);

  // Floating Sculptural Color-Palette Swatch Pillars beside the plinth (#C17B5C, #F6EFE9, #8A5A44, #3B3735)
  const paletteColors = ["#c17b5c", "#f6efe9", "#8a5a44", "#3b3735"];
  const swatches = new THREE.Group();
  paletteColors.forEach((hex, i) => {
    const chip = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 0.32, 0.08, 3, 0.04),
      new THREE.MeshPhysicalMaterial({ color: hex, roughness: 0.25, metalness: 0.1, clearcoat: 1 })
    );
    chip.position.set(-2.75, 2.25 + i * 0.48, 0.45);
    swatches.add(chip);
  });
  stage.add(swatches);

  // Dedicated warm museum gallery spotlight illuminating the Terracotta Pavilion
  const light = new THREE.PointLight("#ffd6ba", 6.5, 16, 1.8);
  light.position.set(0, 6.2, 3.6);
  stage.add(light);

  let activeTime = 0;

  return {
    object: root,
    anchor: LAYOUT.kate.clone(),
    radius: 8,
    update(f) {
      const near = Math.max(f.near("projects", 1.1), f.focus === "proj-kate" ? 1 : 0);
      if (near > 0.15) activeTime += f.dt;
      else activeTime = 0;

      const scrollVal = autoScrollCycle(activeTime, 15);
      hw.deskUniforms.uScroll.value = scrollVal;
      hw.mobUniforms.uScroll.value = scrollVal * 0.85;

      // Subtle interactive floating & pointer tilt
      hw.deskGroup.rotation.y = f.px * 0.075 * near;
      hw.deskGroup.rotation.x = f.py * 0.04 * near;
      hw.phoneGroup.position.y = -0.34 + Math.sin(f.time * 1.25) * 0.09;
      hw.phoneGroup.rotation.y = -0.28 + f.px * 0.12 * near;

      swatches.children.forEach((c, i) => {
        c.position.y = 2.25 + i * 0.48 + Math.sin(f.time * 1.1 + i * 0.7) * 0.05;
        c.rotation.y = Math.sin(f.time * 0.6 + i) * 0.18;
      });
    },
  };
}

/* ================================================================== ISLAND 2: JANA STACHOVÁ (EDITORIAL ATELIER ISLAND) */

function createJanaPavilion(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.jana.x, 0, LAYOUT.jana.z);

  const espresso = new THREE.MeshStandardMaterial({ color: "#181617", roughness: 0.62, metalness: 0.22 });
  const alabaster = new THREE.MeshStandardMaterial({ color: "#8e887f", roughness: 0.62, metalness: 0.08 });
  const bronze = new THREE.MeshStandardMaterial({ color: "#8c7762", roughness: 0.36, metalness: 0.78 });
  const galleryGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.55, 1.38, 1.12) });

  // Crisp Square Alabaster & Charcoal Gallery Island
  const deckBase = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.68, 10.2), espresso);
  deckBase.position.y = 0.34;
  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.24, 9.4), alabaster);
  deckTop.position.y = 0.78;
  const jBarX = new THREE.BoxGeometry(10.35, 0.06, 0.06);
  const jBarZ = new THREE.BoxGeometry(0.06, 0.06, 10.35);
  const jr1 = new THREE.Mesh(jBarX, galleryGlow); jr1.position.set(0, 0.16, 5.15);
  const jr2 = new THREE.Mesh(jBarX, galleryGlow); jr2.position.set(0, 0.16, -5.15);
  const jr3 = new THREE.Mesh(jBarZ, galleryGlow); jr3.position.set(5.15, 0.16, 0);
  const jr4 = new THREE.Mesh(jBarZ, galleryGlow); jr4.position.set(-5.15, 0.16, 0);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 1.5), espresso);
  plinth.position.y = 1.2;
  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.08, 1.62), bronze);
  plinthTrim.position.y = 1.54;
  root.add(deckBase, deckTop, jr1, jr2, jr3, jr4, plinth, plinthTrim);

  // Align entire gallery stage directly toward the `proj-jana` focus camera!
  const stage = new THREE.Group();
  faceToward(stage, ctx.camForFocus("proj-jana"), 0, LAYOUT.jana);
  root.add(stage);

  // Bespoke 3D Studio Display + Floating Smartphone showing REAL janastach.cz!
  const hw = buildStudioHardware({
    domain: "janastach.cz",
    desktopTex: ctx.assets.janaDesktop,
    desktopDim: [1280, 4178],
    mobileTex: ctx.assets.janaMobile,
    mobileDim: [560, 1212],
    frameColor: "#262523", // matte anodized obsidian-graphite
    accentColor: "#d4bea5",
    darkChrome: true,
    phoneSide: -1, // phone on left side of monitor
  });
  hw.rig.position.set(0.35, 3.92, 0.28);
  stage.add(hw.rig);

  // 4 Museum-Grade Framed Fine-Art Photographs (janastach-1..4.webp) floating in a graceful gallery arc!
  const photoFrames = new THREE.Group();
  const frameConfigs = [
    { x: -3.7, y: 4.5, z: -1.15, ry: 0.36, w: 1.25, h: 1.82 },
    { x: -1.85, y: 5.55, z: -2.0, ry: 0.14, w: 1.15, h: 1.68 },
    { x: 1.95, y: 5.55, z: -2.0, ry: -0.14, w: 1.15, h: 1.68 },
    { x: 3.7, y: 4.2, z: -0.9, ry: -0.38, w: 1.32, h: 1.6 },
  ];

  const matBoard = new THREE.MeshStandardMaterial({ color: "#f2ede5", roughness: 0.75 });
  ctx.assets.janaPhotos.forEach((tex, i) => {
    const cfg = frameConfigs[i];
    if (!cfg) return;
    const fg = new THREE.Group();
    fg.position.set(cfg.x, cfg.y, cfg.z);
    fg.rotation.y = cfg.ry;

    const outer = new THREE.Mesh(new RoundedBoxGeometry(cfg.w + 0.22, cfg.h + 0.24, 0.08, 3, 0.02), bronze);
    const passePartout = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w + 0.12, cfg.h + 0.14), matBoard);
    passePartout.position.z = 0.043;
    // Un-bloomed crisp gallery print material
    const photo = new THREE.Mesh(
      new THREE.PlaneGeometry(cfg.w - 0.04, cfg.h - 0.04),
      new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.95, 0.95, 0.95) })
    );
    photo.position.z = 0.048;

    // Minimalist bronze gallery picture light bar above each frame
    const lampBar = new THREE.Mesh(new THREE.BoxGeometry(cfg.w * 0.45, 0.035, 0.18), bronze);
    lampBar.position.set(0, cfg.h / 2 + 0.19, 0.09);
    const lampBulb = new THREE.Mesh(new THREE.BoxGeometry(cfg.w * 0.38, 0.02, 0.04), galleryGlow);
    lampBulb.position.set(0, cfg.h / 2 + 0.165, 0.14);

    fg.add(outer, passePartout, photo, lampBar, lampBulb);
    fg.userData.baseY = cfg.y;
    photoFrames.add(fg);
  });
  stage.add(photoFrames);

  // Warm museum spotlight
  const light = new THREE.PointLight("#fff2e0", 6.5, 16, 1.8);
  light.position.set(0, 6.4, 3.8);
  stage.add(light);

  let activeTime = 0;

  return {
    object: root,
    anchor: LAYOUT.jana.clone(),
    radius: 8.5,
    update(f) {
      const near = Math.max(f.near("projects", 1.1), f.focus === "proj-jana" ? 1 : 0);
      if (near > 0.15) activeTime += f.dt;
      else activeTime = 0;

      const scrollVal = autoScrollCycle(activeTime, 18);
      hw.deskUniforms.uScroll.value = scrollVal;
      hw.mobUniforms.uScroll.value = scrollVal * 0.82;

      hw.deskGroup.rotation.y = f.px * 0.075 * near;
      hw.deskGroup.rotation.x = f.py * 0.04 * near;
      hw.phoneGroup.position.y = -0.34 + Math.sin(f.time * 1.2 + 0.6) * 0.09;
      hw.phoneGroup.rotation.y = 0.28 + f.px * 0.12 * near;

      photoFrames.children.forEach((fg, i) => {
        fg.position.y = (fg.userData.baseY as number) + Math.sin(f.time * 0.85 + i * 1.4) * 0.06;
      });
    },
  };
}

/* ================================================================== ISLAND 3: WATER AMPHITHEATRE (CLIENT VOICE) */

function createVoiceAmphitheatre(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.voice.x, 0, LAYOUT.voice.z);

  const stone = new THREE.MeshStandardMaterial({ color: "#121b2e", roughness: 0.62, metalness: 0.22 });
  const travertine = new THREE.MeshStandardMaterial({ color: "#767c8a", roughness: 0.6, metalness: 0.1 });
  const warmGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.65, 1.38, 0.95) });
  const indigoGlow = additive({ color: "#a5b4fc", opacity: 0.42 });

  // Stepped square water amphitheatre
  for (let i = 0; i < 3; i++) {
    const sz = 8.4 - i * 1.3;
    const step = new THREE.Mesh(new THREE.BoxGeometry(sz, 0.34, sz), i % 2 === 0 ? stone : travertine);
    step.position.y = 0.17 + i * 0.34;
    root.add(step);
  }

  const stage = new THREE.Group();
  faceToward(stage, ctx.camForFocus("proj-voice"), 0, LAYOUT.voice);
  root.add(stage);

  // Translucent curved acoustic glass wave sculpture + floating quote monolith emblem
  const waves = new THREE.Group();
  waves.position.y = 3.2;
  for (let i = 0; i < 5; i++) {
    const r = 1.05 + i * 0.34;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.032, 10, 64, Math.PI * 1.15), i % 2 === 0 ? indigoGlow : warmGlow);
    arc.rotation.z = -Math.PI * 0.08 + i * 0.18;
    arc.userData.phase = i * 0.9;
    waves.add(arc);
  }

  // Sculpted glowing five-star crystal cluster inside the acoustic rings
  const starGeo = new THREE.OctahedronGeometry(0.18, 0);
  const starMat = new THREE.MeshPhysicalMaterial({
    color: "#fde68a",
    emissive: "#f59e0b",
    emissiveIntensity: 0.65,
    roughness: 0.14,
    metalness: 0.6,
  });
  for (let i = 0; i < 5; i++) {
    const star = new THREE.Mesh(starGeo, starMat);
    star.position.set((i - 2) * 0.46, Math.cos((i - 2) * 0.5) * 0.18, 0.1);
    waves.add(star);
  }
  stage.add(waves);

  // Floating warm river lanterns encircling the amphitheatre
  const lanterns = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 8), warmGlow);
    l.position.set(Math.cos(a) * 5.2, 0.18, Math.sin(a) * 5.2);
    l.userData.a = a;
    lanterns.add(l);
  }
  root.add(lanterns);

  return {
    object: root,
    anchor: LAYOUT.voice.clone(),
    radius: 7,
    update(f) {
      waves.position.y = 3.2 + Math.sin(f.time * 1.0) * 0.1;
      waves.children.forEach((ch, idx) => {
        if (idx < 5) {
          ch.rotation.y = Math.sin(f.time * 0.55 + idx * 0.7) * 0.22;
        } else {
          ch.rotation.y = f.time * 0.9 + idx;
        }
      });
      lanterns.children.forEach((l, i) => {
        const a = (l.userData.a as number) + f.time * 0.08;
        l.position.set(Math.cos(a) * 5.2, 0.18 + Math.sin(f.time * 1.6 + i) * 0.05, Math.sin(a) * 5.2);
      });
    },
  };
}

/* ================================================================== ISLAND 4: CAMPUS COURTYARD (ZŠ VITAE & NEXT ZONE) */

function createBeyondCourtyard(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.beyond.x, 0, LAYOUT.beyond.z);

  const stone = new THREE.MeshStandardMaterial({ color: "#121b2e", roughness: 0.62, metalness: 0.22 });
  const travertine = new THREE.MeshStandardMaterial({ color: "#737a87", roughness: 0.6, metalness: 0.12 });
  const frameMat = new THREE.MeshPhysicalMaterial({ color: "#9eb1c8", metalness: 0.85, roughness: 0.22, clearcoat: 1 });
  const cyanRim = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.65, 1.5, 1.95) });

  // Square Architectural Courtyard Island Platform
  const base = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.65, 9.0), stone);
  base.position.y = 0.32;
  const top = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.22, 8.3), travertine);
  top.position.y = 0.74;
  const cBarX = new THREE.BoxGeometry(9.15, 0.05, 0.05);
  const cBarZ = new THREE.BoxGeometry(0.05, 0.05, 9.15);
  const cr1 = new THREE.Mesh(cBarX, cyanRim); cr1.position.set(0, 0.15, 4.55);
  const cr2 = new THREE.Mesh(cBarX, cyanRim); cr2.position.set(0, 0.15, -4.55);
  const cr3 = new THREE.Mesh(cBarZ, cyanRim); cr3.position.set(4.55, 0.15, 0);
  const cr4 = new THREE.Mesh(cBarZ, cyanRim); cr4.position.set(-4.55, 0.15, 0);
  root.add(base, top, cr1, cr2, cr3, cr4);

  const stage = new THREE.Group();
  faceToward(stage, ctx.camForFocus("proj-beyond"), 0, LAYOUT.beyond);
  root.add(stage);

  // Twin museum exhibition totems: Left = ZŠ Vitae lightbox, Right = Next Zone event photo
  const makeTotem = (x: number, ry: number, contentMat: THREE.Material, lightBg: boolean, aspect: number) => {
    const g = new THREE.Group();
    g.position.set(x, 3.25, 0);
    g.rotation.y = ry;
    const w = 2.48;
    const h = w / aspect;

    // Pedestal cleanly supports the bottom of the frame with zero overlap
    const pedestal = new THREE.Mesh(new RoundedBoxGeometry(0.95, 1.65, 0.32, 3, 0.04), stone);
    pedestal.position.set(0, -h / 2 - 0.88, -0.06);
    const frame = new THREE.Mesh(new RoundedBoxGeometry(w + 0.18, h + 0.18, 0.12, 4, 0.04), frameMat);
    if (lightBg) {
      const bg = new THREE.Mesh(
        new THREE.PlaneGeometry(w + 0.04, h + 0.04),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(0.92, 0.93, 0.95) })
      );
      bg.position.z = 0.062;
      g.add(bg);
    }
    const art = new THREE.Mesh(new THREE.PlaneGeometry(lightBg ? w * 0.76 : w, lightBg ? h * 0.62 : h), contentMat);
    art.position.z = 0.068;
    g.add(pedestal, frame, art);
    return g;
  };

  const vitaeTotem = makeTotem(
    -1.45,
    0.16,
    new THREE.MeshBasicMaterial({ map: ctx.assets.vitae, transparent: true }),
    true,
    1.5
  );
  const nextTotem = makeTotem(
    1.45,
    -0.16,
    new THREE.MeshBasicMaterial({ map: ctx.assets.nextZone, color: new THREE.Color(0.82, 0.82, 0.82) }),
    false,
    1.5
  );
  stage.add(vitaeTotem, nextTotem);

  return {
    object: root,
    anchor: LAYOUT.beyond.clone(),
    radius: 7,
    update(f) {
      vitaeTotem.position.y = 3.25 + Math.sin(f.time * 1.05) * 0.06;
      nextTotem.position.y = 3.25 + Math.sin(f.time * 1.05 + 1.4) * 0.06;
    },
  };
}

/* ================================================================== ISLAND 5: HORIZON ISLAND (OPEN PORTFOLIO SLOT) */

function createOpenIsland(ctx: BuildCtx): Landmark {
  const root = new THREE.Group();
  root.position.set(LAYOUT.open.x, 0, LAYOUT.open.z);

  const stone = new THREE.MeshStandardMaterial({ color: "#121b2e", roughness: 0.62, metalness: 0.24 });
  const travertine = new THREE.MeshStandardMaterial({ color: "#6f7785", roughness: 0.6, metalness: 0.14 });
  const cyanGlow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.55, 1.45, 1.95) });
  const softBeam = additive({ color: "#38bdf8", opacity: 0.2, side: THREE.DoubleSide });

  // Clean square architectural foundation island waiting for the next client project
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.64, 8.2), stone);
  deck.position.y = 0.32;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.2, 7.5), travertine);
  pad.position.y = 0.74;
  root.add(deck, pad);

  // Concentric blueprint compass rings hovering over the foundation pad
  const bpGroup = new THREE.Group();
  bpGroup.position.y = 3.1;
  faceToward(bpGroup, ctx.camForFocus("proj-lagoon"), 0, LAYOUT.open);
  root.add(bpGroup);

  const rOuter = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.032, 8, 96), cyanGlow);
  const rInner = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.024, 8, 72), additive({ color: "#818cf8", opacity: 0.72 }));
  const plusV = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.12), cyanGlow);
  const plusH = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.12, 0.12), cyanGlow);
  bpGroup.add(rOuter, rInner, plusV, plusH);

  // Soft vertical architectural blueprint light cylinder rising gently from the island pad
  const column = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.5, 4.8, 32, 1, true), softBeam);
  column.position.y = 3.2;
  root.add(column);

  return {
    object: root,
    anchor: LAYOUT.open.clone(),
    radius: 7,
    update(f) {
      const near = f.near("projects", 1.3);
      rOuter.rotation.z = f.time * 0.22;
      rInner.rotation.z = -f.time * 0.36;
      rInner.rotation.x = Math.sin(f.time * 0.5) * 0.3;
      plusV.rotation.y = f.time * 0.4 + f.px * 0.2 * near;
      plusH.rotation.y = f.time * 0.4 + f.px * 0.2 * near;
      bpGroup.position.y = 3.1 + Math.sin(f.time * 1.15) * 0.1;
    },
  };
}

export function createClientLandmarks(ctx: BuildCtx): Landmark[] {
  return [
    createKatePavilion(ctx),
    createJanaPavilion(ctx),
    createVoiceAmphitheatre(ctx),
    createBeyondCourtyard(ctx),
    createOpenIsland(ctx),
  ];
}
