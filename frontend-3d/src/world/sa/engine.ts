import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import kateDesktopUrl from "../../assets/clients/kate-desktop.jpg";
import kateMobileUrl from "../../assets/clients/kate-mobile.jpg";
import janaDesktopUrl from "../../assets/clients/jana-desktop.jpg";
import janaMobileUrl from "../../assets/clients/jana-mobile.jpg";
import jana1Url from "../../assets/janastach-1.webp";
import jana2Url from "../../assets/janastach-2.webp";
import jana3Url from "../../assets/janastach-3.webp";
import jana4Url from "../../assets/janastach-4.webp";
import logoHUrl from "../../assets/logo-horizontal.png";
import logoSUrl from "../../assets/logo-stacked.png";
import logoMUrl from "../../assets/logo-mark.png";
import vitaeUrl from "../../assets/zs-vitae-logo.svg";
import nextZoneUrl from "../../assets/IMG_20260419_215743_241_web.jpg";

import { STOP_INDEX, type FocusId, type StopId } from "../../stops";
import type { WorldApi } from "../engine";
import { createAtmosphereMotes, createSky } from "../env";
import type { Atmosphere } from "../journey";
import type { Assets, BuildCtx, Frame, Landmark, Shared } from "../types";
import { clamp01, damp, disposeObject } from "../util";
import { createSanAndreasCity } from "./city";
import { createSAGroundAndOcean, createSAMountains, createSATrafficAndChopper } from "./env";
import { SA_FOCUS_VIEWS, SAJourney } from "./journey";
import { createSanAndreasLandmarks } from "./landmarks";

export function createSanAndreasWorld(canvas: HTMLCanvasElement): WorldApi {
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
  const fog = new THREE.FogExp2("#8b5349", 0.0042);
  scene.fog = fog;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.25, 1100);
  camera.position.set(0.2, 3.7, 13.4);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.42;

  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.26, 0.44, 1.32);
  const outputPass = new OutputPass();
  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  const shared: Shared = {
    uTime: { value: 0 },
    uFogColor: { value: new THREE.Color("#8b5349") },
    uFogDensity: { value: 0.0042 },
    uCam: { value: new THREE.Vector3() },
  };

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

  const journey = new SAJourney();

  // Warm California Golden-Hour Lighting Rig
  const hemi = new THREE.HemisphereLight("#e6a57a", "#3b2c2a", 0.88);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight("#ffcb77", 1.55);
  sunLight.position.set(16, 36, -100);
  scene.add(sunLight);

  const rimFill = new THREE.DirectionalLight("#f97316", 0.35);
  rimFill.position.set(-24, 16, 30);
  scene.add(rimFill);

  const focusLight = new THREE.PointLight("#fbbf24", 5.5, 22, 1.8);
  scene.add(focusLight);

  // Environment: Blazing California Sunset Sky, Mountain Ring, Asphalt + Beach + Pacific Ocean, Golden Haze Dust, Freeway Traffic & Chopper
  const sky = createSky(shared);
  const mountains = createSAMountains(shared);
  const ground = createSAGroundAndOcean(shared);
  const motes = createAtmosphereMotes(shared, mobileInit ? 420 : 850, dpr);
  motes.uniforms.uColor.value.set("#ffcb77");
  motes.uniforms.uColor2.value.set("#fb923c");
  const traffic = createSATrafficAndChopper();
  const city = createSanAndreasCity();

  scene.add(sky.mesh, mountains.group, ground.mesh, motes.points, traffic.group, city.group);

  const ctx: BuildCtx = {
    shared,
    assets,
    maxAniso,
    mobile: mobileInit,
    camAt: (id: StopId) => journey.camAt(id),
    camForFocus: (id: FocusId) => journey.camForFocus(id),
  };
  const landmarks: Landmark[] = createSanAndreasLandmarks(ctx);
  landmarks.forEach((l) => scene.add(l.object));

  const state = { intro: 0, progress: 0, explore: false, focus: null as FocusId | null };
  let smoothP = 0;
  let pointerX = 0;
  let pointerY = 0;
  let px = 0;
  let py = 0;
  let smoothFrameX = 1;
  let smoothExplore = 0;
  const curCamPos = new THREE.Vector3(0.2, 3.7, 13.4);
  const curCamLook = new THREE.Vector3(0, 3.5, 0);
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
    fogDensity: 0.0042,
    sunColor: new THREE.Color(),
    sunElev: 0.14,
    sunAzim: Math.PI + 0.16,
    dawn: 0.85,
    aurora: 0,
    stars: 0.2,
    clouds: 0.75,
    hemiSky: new THREE.Color(),
    hemiGround: new THREE.Color(),
    hemiIntensity: 0.88,
    dirIntensity: 1.55,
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

    smoothP = damp(smoothP, state.progress, 6.2, dt);
    const u = journey.uFromP(smoothP);
    const vel = (u - lastU) / Math.max(0.001, dt);
    lastU = u;

    px = damp(px, pointerX, 3.6, dt);
    py = damp(py, pointerY, 3.6, dt);
    smoothExplore = damp(smoothExplore, state.explore ? 1 : 0, 5.0, dt);

    let targetFrameX = journey.frameX(u);
    if (state.focus) {
      const fv = SA_FOCUS_VIEWS[state.focus];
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

    forwardVec.copy(curCamLook).sub(curCamPos).normalize();
    rightVec.crossVectors(forwardVec, upVec).normalize();

    const parallaxScale = mobile ? 0.08 : 0.3;
    camera.position.copy(curCamPos).addScaledVector(rightVec, px * parallaxScale);
    camera.position.y += -py * (mobile ? 0.05 : 0.14) + Math.sin(time * 0.7) * 0.03;
    camera.lookAt(curCamLook);

    smoothFrameX = damp(smoothFrameX, targetFrameX, 5.0, dt);
    const uiActive = 1 - smoothExplore;
    if (mobile) {
      camera.setViewOffset(width, height, 0, uiActive * height * 0.135, width, height);
    } else {
      camera.setViewOffset(width, height, -smoothFrameX * uiActive * width * 0.17, 0, width, height);
    }

    sky.mesh.position.copy(camera.position);
    mountains.group.position.set(camera.position.x, 0, camera.position.z);
    shared.uCam.value.copy(camera.position);

    journey.atmosphere(u, atmo);
    journey.accent(u, accentCol);

    fog.color.copy(atmo.fog);
    fog.density = atmo.fogDensity;
    shared.uFogColor.value.copy(atmo.fog);
    shared.uFogDensity.value = atmo.fogDensity;

    sunDir
      .set(Math.sin(atmo.sunAzim) * Math.cos(atmo.sunElev), Math.sin(atmo.sunElev), Math.cos(atmo.sunAzim) * Math.cos(atmo.sunElev))
      .normalize();

    sky.uniforms.uTop.value.copy(atmo.skyTop);
    sky.uniforms.uMid.value.copy(atmo.skyMid);
    sky.uniforms.uHor.value.copy(atmo.skyHor);
    sky.uniforms.uSunCol.value.copy(atmo.sunColor);
    sky.uniforms.uSun.value.copy(sunDir);
    sky.uniforms.uDawn.value = atmo.dawn;
    sky.uniforms.uAurora.value = 0;
    sky.uniforms.uStars.value = atmo.stars;
    sky.uniforms.uClouds.value = atmo.clouds;

    ground.uniforms.uSkyTop.value.copy(atmo.skyTop);
    ground.uniforms.uSkyMid.value.copy(atmo.skyMid);
    ground.uniforms.uSkyHor.value.copy(atmo.skyHor);
    ground.uniforms.uSunCol.value.copy(atmo.sunColor);
    ground.uniforms.uSun.value.copy(sunDir);
    ground.uniforms.uDawn.value = atmo.dawn;

    hemi.color.copy(atmo.hemiSky);
    hemi.groundColor.copy(atmo.hemiGround);
    hemi.intensity = atmo.hemiIntensity;

    sunLight.color.copy(atmo.sunColor);
    sunLight.intensity = atmo.dirIntensity;
    sunLight.position.copy(camera.position).addScaledVector(sunDir, 120);
    sunLight.position.y = Math.max(26, sunLight.position.y);

    focusLight.color.copy(accentCol);
    focusLight.position.copy(curCamLook).add(new THREE.Vector3(0, 3.2, 3.6));

    traffic.update(time);
    city.update(time);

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
