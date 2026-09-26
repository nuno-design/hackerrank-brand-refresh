import { CLOSING_PANE_LENGTH_SCALE, BRAND_BLOCK_RATIO, GLASS_PANE_HEIGHT, GLASS_PANE_WIDTH } from '../brandGeometry';
import { lightRevealPose } from './entranceMotion';
import {
  draw,
  effect,
  frame,
  geometry,
  sampler,
  target,
  type Draw,
  type Effect,
  type Gpu,
  type Geometry,
  type Surface,
  type Target,
} from "vgpu";
import type { Texture } from "vgpu/core";
import { plane } from "vgpu/scene";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

import { FLOOR_MATRIX, MODEL_MATRIX, type CameraView } from "./camera";
import skyWgsl from "./sky.wgsl";
import blurWgsl from "./blur.wgsl";
import backgroundWgsl from "./scene-background.wgsl";
import floorWgsl from "./floor.wgsl";
import glassWgsl from "./glass.wgsl";
import presentWgsl from "./present.wgsl";
import copyWgsl from "./copy.wgsl";

type Output = Surface | Target;

export interface TransmissionControls {
  ior: number;
  roughness: number;
  dispersion: boolean;
  refraction: "simple" | "double";
}

export const DEFAULT_CONTROLS: TransmissionControls = {
  ior: 1.5,
  roughness: 0.016,
  dispersion: false,
  refraction: "double",
};

const HDR_FORMAT: GPUTextureFormat = "rgba16float";
const ENV_SIZE: readonly [number, number] = [2048, 1024];
const ENV_LEVELS = 8;
const SCENE_LEVELS = 8;
const BLUR_RADIUS = 1.15;
const PANEL_COUNT = 8;
const FLOOR_SIZE = 90;

const SKY = {
  sun_direction: [-0.724, 0.09, -0.684],
  sun_angular_size: 0.018,
  sun_color: [1.0, 1.0, 1.0],
  sun_intensity: 26,
  zenith_color: [0.05, 0.15, 0.44],
  cloud_coverage: 0.56,
  horizon_color: [0.36, 0.48, 0.74],
  cloud_scale: 0.75,
  ground_color: [0.05, 0.05, 0.056],
  ground_scale: 4.6,
} as const;

// Optical density, applied to the active brand color in the shader.
const BRAND_ABSORPTION = [1 / .225, 1 / .225, 1 / .225];
const GLASS = {
  thickness: 0.15,
  absorption: BRAND_ABSORPTION,
  brand_color: [0, .48515, .08022],
  env_size: ENV_SIZE,
  texel_angle: (2 * Math.PI) / ENV_SIZE[0],
  dispersion_spread: 0.008,
} as const;

interface LevelTargets {
  readonly horizontal: Target;
  readonly vertical: Target;
}

interface Targets {
  readonly hdr: Target;
  readonly pyramid: Texture;
  readonly chain: readonly LevelTargets[];
}

interface BlurPair {
  readonly horizontal: Effect;
  readonly vertical: Effect;
}

export interface Scene {
  readonly env: Texture;
  readonly pyramidSampler: GPUSampler;
  readonly cubeGeometry: Geometry;
  readonly floorGeometry: Geometry;
  readonly background: Draw;
  readonly floor: Draw;
  readonly glass: Draw;
  readonly panels: readonly Draw[];
  readonly present: Effect;
  readonly preserve: Draw;
  readonly blurs: readonly BlurPair[];
  targets: Targets;
}

export async function createScene(gpu: Gpu, output: Output): Promise<Scene> {
  const resources: object[] = [];
  const own = <T extends object>(resource: T): T => {
    resources.push(resource);
    return resource;
  };
  try {
    const envSampler = sampler(gpu, {
      minFilter: "linear",
      magFilter: "linear",
      // Trilinear: roughness lands on a fractional LOD, so neighbouring levels must blend.
      mipmapFilter: "linear",
      // u wraps the horizon; v must clamp so the poles never bleed across.
      addressModeU: "repeat",
      addressModeV: "clamp-to-edge",
    });
    const pyramidSampler = sampler(gpu, {
      minFilter: "linear",
      magFilter: "linear",
      mipmapFilter: "linear",
      // Screen space: a refracted ray that grazes the border must not wrap around.
      addressModeU: "clamp-to-edge",
      addressModeV: "clamp-to-edge",
    });
    const env = own(await bakeEnvironment(gpu, envSampler));
    const targets = createTargets(gpu, output.size);
    resources.push(...targetResources(targets));

    const mesh = new RoundedBoxGeometry(1.6, 3.4, .15, 8, .025);
    const cubeGeometry = own(geometry(gpu, {
      buffers: [
        { attributes: { position: "float32x3" }, data: mesh.attributes.position.array },
        { attributes: { normal: "float32x3" }, data: mesh.attributes.normal.array },
      ], vertexCount: mesh.attributes.position.count,
    }));
    mesh.dispose();
    const floorGeometry = own(
      geometry(
        gpu,
        plane({
          width: FLOOR_SIZE,
          height: FLOOR_SIZE,
          widthSegments: 1,
          heightSegments: 1,
        })
      )
    );

    const background = draw(gpu, {
      shader: backgroundWgsl,
      vertices: 3,
      depth: { write: false, compare: "always" },
    });

    const floor = draw(gpu, {
      shader: floorWgsl,
      geometry: floorGeometry,
      cull: "none",
    });
    floor.set({ env_tex: env, env_samp: envSampler });

    const panels = Array.from({ length: PANEL_COUNT }, () => {
      const pane = draw(gpu, { shader: glassWgsl, geometry: cubeGeometry, cull: "back" });
      pane.set({ env_tex: env, env_samp: envSampler });
      return pane;
    });
    const glass = panels[0];

    const present = effect(gpu, presentWgsl);
    const preserve = draw(gpu, {
      shader: copyWgsl, vertices: 3, label: "glass-background-copy",
      depth: { write: false, compare: "always" },
    });

    const blurs: BlurPair[] = [];
    for (let level = 1; level < SCENE_LEVELS; level++) {
      blurs.push({
        horizontal: effect(gpu, blurWgsl),
        vertical: effect(gpu, blurWgsl),
      });
    }

    const scene: Scene = {
      env,
      pyramidSampler,
      cubeGeometry,
      floorGeometry,
      background,
      floor,
      glass,
      panels,
      present,
      preserve,
      blurs,
      targets,
    };
    bindTargets(scene);

    await Promise.all([
      background.compile(targets.hdr),
      floor.compile(targets.hdr),
      ...panels.map(pane => pane.compile(targets.hdr)),
      present.compile({ colors: [output.format] }),
      preserve.compile(targets.hdr),
      ...blurs.flatMap((pair) => [
        pair.horizontal.compile({ colors: [HDR_FORMAT] }),
        pair.vertical.compile({ colors: [HDR_FORMAT] }),
      ]),
    ]);
    return scene;
  } catch (error) {
    rethrow(error, () => destroyResources(resources));
  }
}

// Bake the environment and its Gaussian mip pyramid once at startup.
async function bakeEnvironment(
  gpu: Gpu,
  samplerState: GPUSampler
): Promise<Texture> {
  const resources = new Set<object>();
  const own = <T extends object>(resource: T): T => {
    resources.add(resource);
    return resource;
  };
  const release = (resource: object): void => {
    destroyResources([resource]);
    resources.delete(resource);
  };
  const env = own(
    gpu.device.createTexture({
      size: [...ENV_SIZE],
      format: HDR_FORMAT,
      mipLevelCount: ENV_LEVELS,
      usage: ["texture_binding", "copy_dst"],
    })
  );

  try {
    const sky = effect(gpu, skyWgsl);
    sky.set({ sky: SKY });
    const blur = effect(gpu, blurWgsl);

    let source = own(
      target(gpu, {
        size: [...ENV_SIZE],
        format: HDR_FORMAT,
      })
    );
    await Promise.all([sky.compile(source), blur.compile(source)]);
    frame(gpu, (currentFrame) =>
      currentFrame.pass({ target: source }, (pass) => pass.draw(sky))
    );
    copyIntoLevel(gpu, source, env, 0);

    for (let level = 1; level < ENV_LEVELS; level++) {
      const size: [number, number] = [
        Math.max(1, ENV_SIZE[0] >> level),
        Math.max(1, ENV_SIZE[1] >> level),
      ];
      const horizontal = own(target(gpu, { size, format: HDR_FORMAT }));
      const vertical = own(target(gpu, { size, format: HDR_FORMAT }));
      const texel: [number, number] = [1 / size[0], 1 / size[1]];

      blur.set({
        src: source,
        src_samp: samplerState,
        blur: {
          texel,
          direction: [1, 0],
          radius: BLUR_RADIUS,
          equirect_compensation: 1,
        },
      });
      frame(gpu, (currentFrame) =>
        currentFrame.pass({ target: horizontal }, (pass) => pass.draw(blur))
      );
      blur.set({
        src: horizontal,
        src_samp: samplerState,
        blur: {
          texel,
          direction: [0, 1],
          radius: BLUR_RADIUS,
          equirect_compensation: 0,
        },
      });
      frame(gpu, (currentFrame) =>
        currentFrame.pass({ target: vertical }, (pass) => pass.draw(blur))
      );

      copyIntoLevel(gpu, vertical, env, level);
      release(horizontal);
      release(source);
      source = vertical;
    }
    release(source);
    resources.delete(env);
    return env;
  } catch (error) {
    rethrow(error, () => destroyResources([...resources]));
  }
}

export function createTargets(
  gpu: Gpu,
  size: readonly [number, number]
): Targets {
  const full: readonly [number, number] = [
    Math.max(1, Math.floor(size[0])),
    Math.max(1, Math.floor(size[1])),
  ];
  const levels = Math.max(
    1,
    Math.min(
      SCENE_LEVELS,
      Math.floor(Math.log2(Math.max(full[0], full[1]))) + 1
    )
  );
  const created: object[] = [];
  try {
    const hdr = target(gpu, {
      size: full,
      format: HDR_FORMAT,
      depth: true,
      msaa: 4,
    });
    created.push(hdr);
    const pyramid = gpu.device.createTexture({
      size: [...full],
      format: HDR_FORMAT,
      mipLevelCount: levels,
      usage: ["texture_binding", "copy_dst"],
    });
    created.push(pyramid);
    const chain: LevelTargets[] = [];
    for (let level = 1; level < levels; level++) {
      const levelSize: [number, number] = [
        Math.max(1, full[0] >> level),
        Math.max(1, full[1] >> level),
      ];
      const horizontal = target(gpu, {
        size: levelSize,
        format: HDR_FORMAT,
      });
      created.push(horizontal);
      const vertical = target(gpu, {
        size: levelSize,
        format: HDR_FORMAT,
      });
      created.push(vertical);
      chain.push({ horizontal, vertical });
    }
    return { hdr, pyramid, chain };
  } catch (error) {
    rethrow(error, () => destroyResources(created));
  }
}

export function replaceTargets(
  gpu: Gpu,
  scene: Scene,
  size: readonly [number, number]
): void {
  const previous = scene.targets;
  const next = createTargets(gpu, size);
  try {
    scene.targets = next;
    bindTargets(scene);
  } catch (error) {
    scene.targets = previous;
    rethrow(
      error,
      () => bindTargets(scene),
      () => destroyTargets(next)
    );
  }
  destroyTargets(previous);
}

function bindTargets(scene: Scene): void {
  const { targets } = scene;
  for (const pane of scene.panels) pane.set({
    scene_tex: targets.pyramid,
    scene_samp: scene.pyramidSampler,
  });
  scene.preserve.set({ color_tex: targets.pyramid, color_samp: scene.pyramidSampler });
  scene.present.set({
    color_tex: targets.hdr,
    color_samp: scene.pyramidSampler,
  });

  for (let index = 0; index < scene.blurs.length; index++) {
    const level = targets.chain[index];
    if (!level) break;
    const source =
      index === 0 ? targets.hdr : targets.chain[index - 1].vertical;
    const texel: [number, number] = [
      1 / level.vertical.size[0],
      1 / level.vertical.size[1],
    ];
    scene.blurs[index].horizontal.set({
      src: source,
      src_samp: scene.pyramidSampler,
      blur: {
        texel,
        direction: [1, 0],
        radius: BLUR_RADIUS,
        equirect_compensation: 0,
      },
    });
    scene.blurs[index].vertical.set({
      src: level.horizontal,
      src_samp: scene.pyramidSampler,
      blur: {
        texel,
        direction: [0, 1],
        radius: BLUR_RADIUS,
        equirect_compensation: 0,
      },
    });
  }
}

// Composite back-to-front so each panel refracts the panes already behind it.
export function renderScene(
  gpu: Gpu, scene: Scene, output: Output,
  camera: CameraView | (() => CameraView), controls: TransmissionControls,
  rotation = 0,
  background: readonly [number, number, number, number] = [1, 1, 1, 1],
  entrance = 1,
  brandColor: readonly number[] = [0, .48515, .08022],
  paneHeightScale = 1,
  paneThicknessScale = 1,
  tintStart = .3,
  fold: number | undefined = undefined,
): void {
  // Advance surface resize hooks before accessing size-dependent resources.
  frame(gpu, () => {});
  const view = typeof camera === "function" ? camera() : camera;
  const { targets } = scene;
  const oliveTheme = typeof document !== "undefined" && document.documentElement.dataset.theme === "olive";
  const darkTheme = oliveTheme || Math.max(background[0], background[1], background[2]) < .05;
  // The shader derives absorption from the active solid brand color.
  const themeAbsorption = BRAND_ABSORPTION;
  const { lift, light } = lightRevealPose(entrance);
  const ordered = scene.panels.map((pane, i) => {
    // The radial mark expands while the camera reveals its depth.
    // Restore the outward-end lift; the shader shifts the gradient as the
    // sheets rise so the finished cylinder still has its green top edge.
    const tilt = Math.PI / 2 * (1 - (fold ?? lift));
    // Rotation is independent of lift so the small mark and glass sculpture
    // share one continuous axial turn throughout the assembly.
    const a = i * Math.PI * 2 / PANEL_COUNT + rotation;
    const c = Math.cos(a), s = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
    // Preserve the logo proportions as the blocks gain size and depth.
    const lengthScale = fold === undefined ? 1 : 1 + (CLOSING_PANE_LENGTH_SCALE - 1) * (1 - fold);
    const halfHeight = .078 + (GLASS_PANE_HEIGHT * paneHeightScale * lengthScale / 2 - .078) * lift;
    const halfWidth = .078 * BRAND_BLOCK_RATIO + (GLASS_PANE_WIDTH / 2 - .078 * BRAND_BLOCK_RATIO) * lift;
    // Adjacent inner corners meet at the vertices of a regular octagon.
    // Interpolate back to the original cylinder radius as the sheets stand up.
    const logoRadius = halfHeight + halfWidth / Math.tan(Math.PI / PANEL_COUNT);
    const radius = fold === undefined ? .182 + (3.2 - .182) * lift
      : logoRadius + (3.2 - logoRadius) * fold;
    const x = s * radius, z = c * radius;
    const halfExtent = [halfWidth, halfHeight, .012 + (.075 * paneThicknessScale - .012) * lift];
    const y = halfExtent[1] * Math.abs(ct) + halfExtent[2] * Math.abs(st) + .025;
    const model = new Float32Array([c,0,-s,0, s*st,ct,c*st,0, s*ct,-st,c*ct,0, x,y,z,1]);
    pane.set({ glass: {
      ...GLASS, absorption: themeAbsorption.map(value => value * (.55 + 1.6 * Math.pow(.5 + .5 * Math.sin(i * Math.PI * 2 / PANEL_COUNT + 1.4), 6))), view_projection: view.viewProjection, model,
      camera_position: view.position, view_direction: view.forward, ior: controls.ior, roughness: controls.roughness,
      dispersion: controls.dispersion ? 1 : 0,
      refraction_mode: controls.refraction === "double" ? 1 : 0,
      scene_levels: targets.chain.length + 1,
      dark_fill: darkTheme ? .6 : 0,
      brand_color: [...brandColor],
      paper: background.slice(0, 3), half_extent: halfExtent, tint_start: tintStart, logo_mix: 0, reveal_progress: light,
    }});
    return { pane, distance: (x-view.position[0])**2 + (y-view.position[1])**2 + (z-view.position[2])**2 };
  }).sort((a,b) => b.distance-a.distance);
  scene.background.set({ scene_camera: {
    half_width: view.halfWidth, forward: view.forward, aspect: view.aspect,
    right: view.right, up: view.up, position: view.position,
    rotation, paper: background.slice(0, 3), brand_color: [...brandColor], dark: darkTheme ? 1 : 0,
    settled: Math.max(0, (entrance - .85) / .15),
  }});
  frame(gpu, f => f.pass({ target: targets.hdr, clear: background }, pass => pass.draw(scene.background)));
  // Only compute mip levels the original roughness formula can actually sample.
  const usedLevels = Math.min(targets.chain.length,
    Math.ceil(Math.pow(controls.roughness, .8) * targets.chain.length * .55));
  for (const { pane } of ordered) {
    if (usedLevels) frame(gpu, f => {
      for (let index=0; index<usedLevels; index++) {
        const level = targets.chain[index];
        f.pass({target:level.horizontal}, pass => pass.draw(scene.blurs[index].horizontal));
        f.pass({target:level.vertical}, pass => pass.draw(scene.blurs[index].vertical));
      }
    });
    copyPyramid(gpu, targets, usedLevels);
    frame(gpu, f => f.pass({target:targets.hdr, clear:background}, pass => {
      pass.draw(scene.preserve);
      pass.draw(pane);
    }));
  }
  frame(gpu, f => f.pass({target:output}, pass => pass.draw(scene.present)));
}

function copyPyramid(gpu: Gpu, targets: Targets, usedLevels = targets.chain.length): void {
  const encoder = gpu.gpu.createCommandEncoder();
  encoder.copyTextureToTexture(
    { texture: targets.hdr.color.gpu },
    { texture: targets.pyramid.gpu, mipLevel: 0 },
    [targets.hdr.size[0], targets.hdr.size[1], 1]
  );
  for (let index = 0; index < usedLevels; index++) {
    const level = targets.chain[index];
    encoder.copyTextureToTexture(
      { texture: level.vertical.color.gpu },
      { texture: targets.pyramid.gpu, mipLevel: index + 1 },
      [level.vertical.size[0], level.vertical.size[1], 1]
    );
  }
  gpu.gpu.queue.submit([encoder.finish()]);
}

function copyIntoLevel(
  gpu: Gpu,
  source: Target,
  texture: Texture,
  level: number
): void {
  const encoder = gpu.gpu.createCommandEncoder();
  encoder.copyTextureToTexture(
    { texture: source.color.gpu },
    { texture: texture.gpu, mipLevel: level },
    [source.size[0], source.size[1], 1]
  );
  gpu.gpu.queue.submit([encoder.finish()]);
}

export function normalizeControls(
  controls: Readonly<TransmissionControls>
): TransmissionControls {
  return {
    ior: Math.max(
      1,
      Math.min(
        2.4,
        Number.isFinite(controls.ior) ? controls.ior : DEFAULT_CONTROLS.ior
      )
    ),
    roughness: Math.max(
      0,
      Math.min(
        1,
        Number.isFinite(controls.roughness)
          ? controls.roughness
          : DEFAULT_CONTROLS.roughness
      )
    ),
    dispersion: Boolean(controls.dispersion),
    refraction: controls.refraction === "double" ? "double" : "simple",
  };
}

export function aspectOf(output: Output): number {
  return output.size[0] / Math.max(1, output.size[1]);
}

export function destroyScene(scene: Scene): void {
  destroyResources([
    scene.env,
    scene.cubeGeometry,
    scene.floorGeometry,
    ...targetResources(scene.targets),
  ]);
}

export function destroyTargets(targets: Targets): void {
  destroyResources(targetResources(targets));
}

function targetResources(targets: Targets): object[] {
  const resources: object[] = [targets.hdr, targets.pyramid];
  for (const level of targets.chain) {
    resources.push(level.horizontal, level.vertical);
  }
  return resources;
}

function destroyResources(resources: readonly object[]): void {
  let firstError: unknown;
  let failed = false;
  for (let index = resources.length - 1; index >= 0; index--) {
    try {
      (resources[index] as { destroy?: () => void }).destroy?.();
    } catch (error) {
      if (!failed) firstError = error;
      failed = true;
    }
  }
  if (failed) throw firstError;
}

function rethrow(error: unknown, ...cleanups: readonly (() => void)[]): never {
  for (const cleanup of cleanups) {
    try {
      cleanup();
    } catch {
      // Cleanup must not mask the primary failure.
    }
  }
  throw error;
}
