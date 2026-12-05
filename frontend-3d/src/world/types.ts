import type * as THREE from "three";
import type { FocusId, StopId } from "../stops";

export type Shared = {
  uTime: { value: number };
  uFogColor: { value: THREE.Color };
  uFogDensity: { value: number };
  uCam: { value: THREE.Vector3 };
};

export type Assets = {
  kateDesktop: THREE.Texture;
  kateMobile: THREE.Texture;
  janaDesktop: THREE.Texture;
  janaMobile: THREE.Texture;
  janaPhotos: THREE.Texture[];
  logoH: THREE.Texture;
  logoS: THREE.Texture;
  logoM: THREE.Texture;
  vitae: THREE.Texture;
  nextZone: THREE.Texture;
};

export type BuildCtx = {
  shared: Shared;
  assets: Assets;
  maxAniso: number;
  mobile: boolean;
  camAt: (id: StopId) => THREE.Vector3;
  camForFocus: (id: FocusId) => THREE.Vector3;
};

export type Frame = {
  time: number;
  dt: number;
  u: number;
  near: (id: StopId, range?: number) => number;
  rel: (id: StopId) => number;
  focus: FocusId | null;
  camera: THREE.PerspectiveCamera;
  px: number;
  py: number;
  vel: number;
  intro: number;
};

export type Landmark = {
  object: THREE.Object3D;
  anchor: THREE.Vector3;
  radius: number;
  update?: (f: Frame) => void;
};
