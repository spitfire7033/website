import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import kateDesktopUrl from "../assets/clients/kate-desktop.jpg";
import kateMobileUrl from "../assets/clients/kate-mobile.jpg";
import janaDesktopUrl from "../assets/clients/jana-desktop.jpg";
import janaMobileUrl from "../assets/clients/jana-mobile.jpg";
import jana1Url from "../assets/janastach-1.webp";
import jana2Url from "../assets/janastach-2.webp";
import jana3Url from "../assets/janastach-3.webp";
import jana4Url from "../assets/janastach-4.webp";
import logoHUrl from "../assets/logo-horizontal.png";
import logoSUrl from "../assets/logo-stacked.png";
import logoMUrl from "../assets/logo-mark.png";
import vitaeUrl from "../assets/zs-vitae-logo.svg";
import nextZoneUrl from "../assets/IMG_20260419_215743_241_web.jpg";

import { STOP_INDEX, type FocusId, type StopId } from "../stops";
import { createNeoPragueCity } from "./city";
import {
  createAtmosphereMotes,
  createHorizonSilhouettes,
  createJourneyRibbon,
  createRiverLife,
  createSky,
  createWater,
} from "./env";
import { FOCUS_VIEWS, Journey, type Atmosphere } from "./journey";
import { createAcropolisLandmarks } from "./landmarks/acropolis";
import { createClientLandmarks } from "./landmarks/clients";
import { createHeroMonument } from "./landmarks/monument";
import { createServiceLandmarks } from "./landmarks/services";
import { createCraftSpire } from "./landmarks/spire";
import type { Assets, BuildCtx, Frame, Landmark, Shared } from "./types";
import { clamp01, damp, disposeObject } from "./util";

export type WorldApi = {
  state: { intro: number; progress: number; explore: boolean; focus: FocusId | null };
  setProgress: (p: number) => void;
  setExplore: (on: boolean) => void;
  setFocus: (f: FocusId | null) => void;
  dispose: () => void;
};

export function createWorld(canvas: HTMLCanvasElement): WorldApi {
  const mobileInit = window.innerWidth < 900;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  const dpr = Math.min(window.devicePixelRatio || 1, mobileInit ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2("#132240", 0.0044);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.25, 1100);
  camera.position.set(0.2, 3.45, 11.4);

  // Subtle architectural studio reflections for brushed titanium, glass, and aluminum monitors
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.42;

  // Post-processing: high-threshold selective bloom (>1.32 linear) so ONLY true HDR light fixtures & sun bloom!
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.26, 0.42, 1.32);
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  // Shared GPU uniforms
  const shared: Shared = {
    uTime: { value: 0 },
    uFogColor: { value: new THREE.Color("#132240") },
    uFogDensity: { value: 0.0044 },
    uCam: { value: new THREE.Vector3() },
  };

  // Load textures cleanly with max anisotropy
  const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const loader = new THREE.TextureLoader();
  const loadTex = (url: string) => {
    const t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  };

  const assets: Assets = {
    kateDesktop: loadTex(kateDesktopUrl),
    kateMobile: loadTex(kateMobileUrl),
    janaDesktop: loadTex(janaDesktopUrl),
    janaMobile: loadTex(janaMobileUrl),
    janaPhotos: [loadTex(jana1Url), loadTex(jana2Url), loadTex(jana3Url), loadTex(jana4Url)],
    logoH: loadTex(logoHUrl),
    logoS: loadTex(logoSUrl),
    logoM: loadTex(logoMUrl),
    vitae: loadTex(vitaeUrl),
    nextZone: loadTex(nextZoneUrl),
  };

  // Master Camera & Atmosphere Journey
  const journey = new Journey();

  // Dynamic Lighting Rig
  const hemi = new THREE.HemisphereLight("#5482c4", "#1c253a", 0.95);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight("#93c5fd", 1.85);
  sunLight.position.set(18, 42, -90);
  scene.add(sunLight);

  const warmFill = new THREE.DirectionalLight("#ffdfba", 0.38);
  warmFill.position.set(-28, 18, 30);
  scene.add(warmFill);

  const focusLight = new THREE.PointLight("#7dd3fc", 5.5, 22, 1.8);
  scene.add(focusLight);

  // World Environment: Sky, Distant Mountains & Prague Silhouettes, Reflective Vltava Water, Motes, Living River Boats
  const sky = createSky(shared);
  const horizon = createHorizonSilhouettes(shared);
  const water = createWater(shared);
  const motes = createAtmosphereMotes(shared, mobileInit ? 480 : 950, dpr);
  const riverLife = createRiverLife();
  const ribbon = createJourneyRibbon(shared, journey.pos);

  scene.add(sky.mesh, horizon.group, water.mesh, motes.points, riverLife.group, ribbon.mesh);

  // Continuous Architectural World: Neo-Prague Bridge (with live Tram!), Embankments, Náplavka Vaults, Prague Domes & Acropolis
  const city = createNeoPragueCity();
  scene.add(city.group);

  // All Bespoke District Landmarks
  const ctx: BuildCtx = {
    shared,
    assets,
    maxAniso,
    mobile: mobileInit,
    camAt: (id: StopId) => journey.camAt(id),
    camForFocus: (id: FocusId) => journey.camForFocus(id),
  };

  const landmarks: Landmark[] = [
    createHeroMonument(ctx),
    ...createServiceLandmarks(ctx),
    ...createClientLandmarks(ctx),
    createCraftSpire(),
    ...createAcropolisLandmarks(ctx),
  ];
  landmarks.forEach((l) => scene.add(l.object));

  // Runtime state
  const state = { intro: 0, progress: 0, explore: false, focus: null as FocusId | null };
  let smoothP = 0;
  let pointerX = 0;
  let pointerY = 0;
  let px = 0;
  let py = 0;
  let smoothFrameX = 1;
  let smoothExplore = 0;
  const curCamPos = new THREE.Vector3(0.2, 3.85, 13.0);
  const curCamLook = new THREE.Vector3(0, 3.6, 0);
  let camInited = false;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let mobile = width < 900;

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    mobile = width < 900;
    const pr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(pr);
    composer.setSize(width, height);
    bloomPass.setSize(width, height);
    camera.aspect = width / Math.max(1, height);
    camera.fov = mobile ? 50 : 42;
    camera.updateProjectionMatrix();
    motes.uniforms.uPx.value = pr;
  };
  resize();
  window.addEventListener("resize", resize);

  const onPointer = (e: PointerEvent) => {
    pointerX = (e.clientX / Math.max(1, width)) * 2 - 1;
    pointerY = (e.clientY / Math.max(1, height)) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  let visible = !document.hidden;
  const onVis = () => {
    visible = !document.hidden;
  };
  document.addEventListener("visibilitychange", onVis);

  // Reusable frame vectors & atmosphere buffer
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const forwardVec = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);
  const accentCol = new THREE.Color();
  const sunDir = new THREE.Vector3();

  const atmo: Atmosphere = {
    skyTop: new THREE.Color(),
    skyMid: new THREE.Color(),
    skyHor: new THREE.Color(),
    fog: new THREE.Color(),
    fogDensity: 0.0044,
    sunColor: new THREE.Color(),
    sunElev: 0.12,
    sunAzim: Math.PI,
    dawn: 0.14,
    aurora: 0.5,
    stars: 0.9,
    clouds: 0.55,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 0.95,
    dirIntensity: 1.85,
  };

  const startMs = performance.now();
  let lastMs = startMs;
  let raf = 0;
  let lastU = 0;

  const tick = () => {
    raf = requestAnimationFrame(tick);
    const now = performance.now();
    const dt = Math.min((now - lastMs) / 1000, 0.05);
    lastMs = now;
    if (!visible) return;

    const time = (now - startMs) / 1000;
    shared.uTime.value = time;

    // Smooth camera journey progress & pointer damping
    smoothP = damp(smoothP, state.progress, 6.2, dt);
    const u = journey.uFromP(smoothP);
    const vel = (u - lastU) / Math.max(0.001, dt);
    lastU = u;

    px = damp(px, pointerX, 3.6, dt);
    py = damp(py, pointerY, 3.6, dt);
    smoothExplore = damp(smoothExplore, state.explore ? 1 : 0, 5.0, dt);

    // Target camera & look point: either the continuous scroll path OR an active in-section focus exhibit!
    let targetFrameX = journey.frameX(u);
    if (state.focus) {
      const fv = FOCUS_VIEWS[state.focus];
      camPos.copy(fv.p);
      camLook.copy(fv.l);
      targetFrameX = fv.frameX;
    } else {
      journey.sample(u, camPos, camLook);
    }

    if (!camInited) {
      curCamPos.copy(camPos);
      curCamLook.copy(camLook);
      camInited = true;
    } else {
      const k = 1 - Math.exp(-5.4 * dt);
      curCamPos.lerp(camPos, k);
      curCamLook.lerp(camLook, k);
    }

    // Subtle pointer parallax offset perpendicular to view direction
    forwardVec.copy(curCamLook).sub(curCamPos).normalize();
    rightVec.crossVectors(forwardVec, upVec).normalize();

    const parallaxScale = mobile ? 0.08 : 0.3;
    camera.position.copy(curCamPos).addScaledVector(rightVec, px * parallaxScale);
    camera.position.y += -py * (mobile ? 0.05 : 0.14) + Math.sin(time * 0.7) * 0.035;
    camera.lookAt(curCamLook);

    // Smooth frustum view offset so the 3D landmark ALWAYS sits cleanly opposite the square section panel!
    smoothFrameX = damp(smoothFrameX, targetFrameX, 5.0, dt);
    const uiActive = 1 - smoothExplore;
    if (mobile) {
      const yOff = uiActive * height * 0.135;
      camera.setViewOffset(width, height, 0, yOff, width, height);
    } else {
      const xOff = -smoothFrameX * uiActive * width * 0.17;
      camera.setViewOffset(width, height, xOff, 0, width, height);
    }

    // Update sky dome & horizon ring to track camera smoothly
    sky.mesh.position.copy(camera.position);
    horizon.group.position.set(camera.position.x, 0, camera.position.z);
    shared.uCam.value.copy(camera.position);

    // Dynamic Time-of-Day Atmosphere (Blue Hour -> Exhibition Twilight -> Starlit Spire -> Golden Dawn!)
    journey.atmosphere(u, atmo);
    journey.accent(u, accentCol);

    fog.color.copy(atmo.fog);
    fog.density = atmo.fogDensity;
    shared.uFogColor.value.copy(atmo.fog);
    shared.uFogDensity.value = atmo.fogDensity;

    sunDir.set(Math.sin(atmo.sunAzim) * Math.cos(atmo.sunElev), Math.sin(atmo.sunElev), Math.cos(atmo.sunAzim) * Math.cos(atmo.sunElev)).normalize();

    sky.uniforms.uTop.value.copy(atmo.skyTop);
    sky.uniforms.uMid.value.copy(atmo.skyMid);
    sky.uniforms.uHor.value.copy(atmo.skyHor);
    sky.uniforms.uSunCol.value.copy(atmo.sunColor);
    sky.uniforms.uSun.value.copy(sunDir);
    sky.uniforms.uDawn.value = atmo.dawn;
    sky.uniforms.uAurora.value = atmo.aurora;
    sky.uniforms.uStars.value = atmo.stars;
    sky.uniforms.uClouds.value = atmo.clouds;

    water.uniforms.uSkyTop.value.copy(atmo.skyTop);
    water.uniforms.uSkyMid.value.copy(atmo.skyMid);
    water.uniforms.uSkyHor.value.copy(atmo.skyHor);
    water.uniforms.uSunCol.value.copy(atmo.sunColor);
    water.uniforms.uSun.value.copy(sunDir);
    water.uniforms.uDawn.value = atmo.dawn;
    water.uniforms.uAccent.value.copy(accentCol);
    water.uniforms.uFocus.value.copy(curCamLook);

    horizon.mats.forEach((m, idx) => {
      m.uniforms.uRim.value.copy(atmo.sunColor);
      m.uniforms.uRimK.value = (idx === 0 ? 0.16 : 0.1) * (0.45 + atmo.dawn * 1.4);
    });

    hemi.color.copy(atmo.hemiSky);
    hemi.groundColor.copy(atmo.hemiGround);
    hemi.intensity = atmo.hemiIntensity;

    sunLight.color.copy(atmo.sunColor);
    sunLight.intensity = atmo.dirIntensity;
    sunLight.position.copy(camera.position).addScaledVector(sunDir, 120);
    sunLight.position.y = Math.max(26, sunLight.position.y);

    focusLight.color.copy(accentCol);
    focusLight.position.copy(curCamLook).add(new THREE.Vector3(0, 3.2, 3.6));

    // Update journey ribbon head, river ferries & live bridge tram
    ribbon.uniforms.uColor.value.copy(accentCol);
    ribbon.uniforms.uHead.value = ribbon.lengthAt(journey.tFromU(u));
    riverLife.update(time);
    city.update(time);

    // Update all landmarks
    const frame: Frame = {
      time,
      dt,
      u,
      near: (id: StopId, range = 1.1) => clamp01(1 - Math.abs(u - STOP_INDEX[id]) / range),
      rel: (id: StopId) => u - STOP_INDEX[id],
      focus: state.focus,
      camera,
      px,
      py,
      vel,
      intro: state.intro,
    };
    for (let i = 0; i < landmarks.length; i++) {
      landmarks[i].update?.(frame);
    }

    composer.render();
  };

  raf = requestAnimationFrame(tick);

  return {
    state,
    setProgress(p: number) {
      state.progress = p;
    },
    setExplore(on: boolean) {
      state.explore = on;
    },
    setFocus(f: FocusId | null) {
      state.focus = f;
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
      disposeObject(scene);
      Object.values(assets).forEach((v) => {
        if (Array.isArray(v)) v.forEach((t) => t.dispose());
        else v.dispose();
      });
      pmrem.dispose();
      envTex.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
