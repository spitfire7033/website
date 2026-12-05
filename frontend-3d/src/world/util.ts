import * as THREE from "three";

export const TAU = Math.PI * 2;
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const smootherstep = (x: number) => {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const damp = (a: number, b: number, lambda: number, dt: number) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut3 = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

/** deterministic PRNG so the world looks the same on every visit */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function roundedRectShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** flat rounded rectangle with UVs normalised to 0..1 */
export function roundedPlane(w: number, h: number, r: number, seg = 8) {
  const g = new THREE.ShapeGeometry(roundedRectShape(w, h, r), seg);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  }
  uv.needsUpdate = true;
  return g;
}

export function outlinePoints(w: number, h: number, r: number, seg = 10) {
  return roundedRectShape(w, h, r)
    .getPoints(seg)
    .map((p) => new THREE.Vector3(p.x, p.y, 0));
}

export const additive = (params: THREE.MeshBasicMaterialParameters = {}) =>
  new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    ...params,
  });

/** Turn the object so its +Z axis points (horizontally) at target in world space. */
export function faceToward(obj: THREE.Object3D, target: THREE.Vector3, extraYaw = 0, worldOrigin?: THREE.Vector3) {
  let ox: number;
  let oz: number;
  if (worldOrigin) {
    ox = worldOrigin.x;
    oz = worldOrigin.z;
  } else {
    obj.updateWorldMatrix(true, false);
    const wp = new THREE.Vector3();
    obj.getWorldPosition(wp);
    ox = wp.x;
    oz = wp.z;
  }
  const dx = target.x - ox;
  const dz = target.z - oz;
  obj.rotation.y = Math.atan2(dx, dz) + extraYaw;
}

/**
 * Inject a per-instance emissive glow into a standard material.
 * The instanced geometry needs a float attribute "aGlow".
 */
export function withInstanceGlow(mat: THREE.MeshStandardMaterial, color: THREE.Color, strength: { value: number }) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uGlowColor = { value: color };
    s.uniforms.uGlowStrength = strength;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aGlow;\nvarying float vGlow;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGlow = aGlow;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGlow;\nuniform vec3 uGlowColor;\nuniform float uGlowStrength;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uGlowColor * vGlow * uGlowStrength;");
  };
  mat.customProgramCacheKey = () => "instance-glow";
  return mat;
}

export const disposeObject = (root: THREE.Object3D) => {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.geometry) m.geometry.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
    else if (mat) {
      Object.values(mat).forEach((v) => {
        if (v instanceof THREE.Texture) v.dispose();
      });
      mat.dispose();
    }
  });
};
