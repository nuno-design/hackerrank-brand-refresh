import { GLASS_CENTER_Y } from '../brandGeometry';
import { orthographicCamera } from "vgpu/scene";

const TARGET = [0, GLASS_CENTER_Y, 0] as const;
const CUBE_YAW = 0.62;

export const ORBIT_RADIUS = 18;
export const MIN_RADIUS = 12;
export const MAX_RADIUS = 28;
// Restore the elevated, oblique view used by the glass composition.
export const DEFAULT_YAW = Math.atan2(8, 15);
export const DEFAULT_PITCH = Math.atan2(4.75, Math.hypot(8, 15));

export interface CameraView {
  readonly viewProjection: ReturnType<
    typeof orthographicCamera
  >["viewProjection"];
  readonly position: readonly [number, number, number];
  readonly forward: readonly [number, number, number];
  readonly right: readonly [number, number, number];
  readonly up: readonly [number, number, number];
  readonly halfWidth: number;
  readonly aspect: number;
}

export function cameraView(
  yaw: number,
  pitch: number,
  aspect: number,
  radius = ORBIT_RADIUS,
  splitLayout = false,
  framingScale = 1,
  targetHeight = TARGET[1],
  horizontalOffset = 0
): CameraView {
  pitch = Math.max(-1.2, Math.min(Math.PI / 2 - .001, pitch));
  radius = Math.max(MIN_RADIUS, Math.min(MAX_RADIUS, radius));
  const cosPitch = Math.cos(pitch);
  const position: [number, number, number] = [
    TARGET[0] + Math.sin(yaw) * cosPitch * radius,
    targetHeight + Math.sin(pitch) * radius,
    TARGET[2] + Math.cos(yaw) * cosPitch * radius,
  ];
  const forward = normalize([
    TARGET[0] - position[0],
    targetHeight - position[1],
    TARGET[2] - position[2],
  ]);
  const right = normalize(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const target: [number, number, number] = [TARGET[0], targetHeight, TARGET[2]];
  const shift = splitLayout ? 2.5 : horizontalOffset;
  if (shift) {
    for (let i = 0; i < 3; i++) {
      target[i] -= right[i] * shift;
      position[i] -= right[i] * shift;
    }
  }
  // Parallel projection removes the converging verticals of the perspective view.
  const halfWidth = 3.8 * framingScale;
  const camera = orthographicCamera({
    left: -halfWidth,
    right: halfWidth,
    top: halfWidth / aspect,
    bottom: -halfWidth / aspect,
    near: 0.1,
    far: 200,
    position,
    target,
  });
  return {
    viewProjection: camera.viewProjection,
    position,
    forward,
    right,
    up,
    halfWidth,
    aspect,
  };
}

const cy = Math.cos(CUBE_YAW);
const sy = Math.sin(CUBE_YAW);
const cp = Math.cos(0.28);
const sp = Math.sin(0.28);

export const MODEL_MATRIX = new Float32Array([
  cy,
  0,
  -sy,
  0,
  sy * sp,
  cp,
  cy * sp,
  0,
  sy * cp,
  -sp,
  cy * cp,
  0,
  0,
  0,
  0,
  1,
]);

export const FLOOR_MATRIX = new Float32Array([
  1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, -1.05, 0, 1,
]);

type Vec3 = readonly [number, number, number];

function cross(a: Vec3, b: Vec3): [number, number, number] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function normalize(v: Vec3): [number, number, number] {
  const length = Math.hypot(...v) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
}
