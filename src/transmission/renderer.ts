import { CLOSING_PANE_LENGTH_SCALE, GLASS_CENTER_Y, GLASS_PANE_HEIGHT, GLASS_PANE_WIDTH, BRAND_BLOCK_RATIO } from '../brandGeometry';
import { glassRightOffset } from '../glassAlignment';
import { lightRevealPose } from './entranceMotion';
import { Color } from 'three';
import { installGlassDrag } from '../glassDrag';
import { init, surface, type Gpu, type Surface } from 'vgpu';
import { cameraView, DEFAULT_PITCH, DEFAULT_YAW } from './camera';
import { createScene, renderScene, replaceTargets, normalizeControls, DEFAULT_CONTROLS, type Scene, type TransmissionControls } from './scene';

interface RendererOptions {
  canvas: HTMLCanvasElement;
  initialControls?: Readonly<TransmissionControls>;
  onError?: (error: unknown) => void;
  entrance?: boolean;
  centered?: boolean;
  closing?: boolean;
  paneHeightScale?: number;
  paneThicknessScale?: number;
  fitWidth?: boolean;
  rotationSpeed?: number;
  tintStart?: number;
}

export function createRenderer({ canvas, initialControls, onError, entrance = false, centered = false, closing = false, paneHeightScale = 1, paneThicknessScale = 1, fitWidth = false, rotationSpeed = .12, tintStart = .3 }: RendererOptions) {
  const readBackground = (): [number, number, number, number] => {
    const css = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#ffffff';
    const color = new Color(css);
    return [color.r, color.g, color.b, 1];
  };
  const readBrand = (): [number, number, number] => {
    // Keep the glass tint aligned with the active solid theme brand color.
    const color = new Color(getComputedStyle(document.documentElement).getPropertyValue('--primary-cta').trim() || '#00B950');
    return [color.r, color.g, color.b];
  };
  let background = readBackground();
  let brand = readBrand();
  const controls = normalizeControls(initialControls ?? DEFAULT_CONTROLS);
  let gpu: Gpu | undefined, output: Surface | undefined, scene: Scene | undefined;
  let dragging = false;
  let fold = closing ? 0 : 1;
  let journeyCamera: number | undefined;
  let journeyOrbit = 0;
  let assembly = entrance ? 0 : 1;
  let placement = entrance ? 0 : 1;
  let disposed = false, paused = false, visible = false, dirty = true;
  let inFlight = 0;
  let animationFrame = 0, previous = 0, angle = entrance || closing ? 0 : .15;
  let resolveFirstFrame: (() => void) | undefined;
  const firstFrame = new Promise<void>(resolve => { resolveFirstFrame = resolve; });
  let unsubscribeResize: (() => void) | undefined;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const canRender = () => !disposed && (visible || (closing && !!resolveFirstFrame)) && !document.hidden && !!scene;
  const animate = () => !paused && !motion.matches && !dragging;

  const schedule = () => {
    if (!canRender() || inFlight >= 2 || animationFrame) return;
    if (animate() || dirty) animationFrame = requestAnimationFrame(tick);
  };
  const invalidate = (resetClock = true) => { dirty = true; if (resetClock) previous = 0; schedule(); };
  const removeDrag = installGlassDrag(canvas, {
    rotate: (delta: number) => { angle += delta; invalidate(); },
    setDragging: (value: boolean) => { dragging = value; invalidate(); },
  });
  function fail(error: unknown) {
    dispose();
    onError?.(error);
  }
  function tick(now: number) {
    animationFrame = 0;
    if (!canRender() || !gpu || !scene || !output) return;
    if (previous && animate()) {
      // Begin the axial turn with the small glass mark and carry the same
      // speed through expansion. Keep the initial loading handoff aligned.
      const settle = placement * placement * (3 - 2 * placement);
      const opening = Math.min(1, assembly / .85);
      const openingEase = opening * opening * (3 - 2 * opening);
      const openingSpeed = 1.8 + (.3 - 1.8) * openingEase;
      const speed = assembly > 0 ? openingSpeed + (rotationSpeed - openingSpeed) * settle : 0;
      angle += Math.min((now - previous) / 1000, .1) * speed;
    }
    previous = now;
    dirty = false;
    try {
      // Resize before capturing targets or uniforms. Auto-resizing inside the
      // first render pass would dispose targets still used by this frame.
      const dpr = Math.max(1, Math.min(2, devicePixelRatio));
      const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      // Keep GPU textures stable during the CSS move; reallocating the full
      // transmission chain every frame interrupts otherwise smooth motion.
      const movingToHero = entrance && assembly >= 1 && placement < 1;
      if (!movingToHero && (output.size[0] !== width || output.size[1] !== height)) output.resize([width, height]);
      const aspect = width / Math.max(1, height);
      const { lift: cameraProgress, sweep } = lightRevealPose(assembly);
      // The entrance canvas shrinks into the right column; its projection stays
      // independent of that destination width to avoid a second zoom.
      const framing = .92;
      // The flat mark has a .26 world-unit outer radius; match the 64px
      // loading mark before moving toward the sculpture's final framing.
      const logoScale = (.26 * canvas.clientWidth / 64) / 3.8;
      // Blend competing framing limits without a hard derivative change.
      const smoothMax = (a: number, b: number) => {
        const blend = Math.max(.12 - Math.abs(a - b), 0) / .12;
        return Math.max(a, b) + blend * blend * .03;
      };
      const finalScale = framing * smoothMax(1, aspect / 1.25);
      const animatedScale = logoScale * (1 - cameraProgress) + finalScale * cameraProgress
        + .65 * finalScale * Math.sin(Math.PI * cameraProgress);
      // Fit the unfolding geometry, not the old pane dimensions. The bounds
      // include tilt, ring radius, and camera elevation at this exact frame.
      // Compensate for camera azimuth so its reveal cannot counteract or
      // reverse the visible axial turn of the outlined mark.
      const cameraYaw = DEFAULT_YAW * sweep - .2 * Math.sin(Math.PI * sweep);
      const glide = journeyCamera ?? fold;
      const renderAngle = angle + (closing ? DEFAULT_YAW * glide : cameraYaw);
      const pitch = DEFAULT_PITCH + (Math.PI / 2 - .001 - DEFAULT_PITCH) * (1 - sweep);
      const tilt = Math.PI / 2 * (1 - cameraProgress);
      const halfHeight = .078 + (GLASS_PANE_HEIGHT * paneHeightScale / 2 - .078) * cameraProgress;
      const halfWidth = .078 * BRAND_BLOCK_RATIO + (GLASS_PANE_WIDTH / 2 - .078 * BRAND_BLOCK_RATIO) * cameraProgress;
      const depth = .012 + (.075 * paneThicknessScale - .012) * cameraProgress;
      const verticalExtent = halfHeight * Math.cos(tilt) + depth * Math.sin(tilt);
      const radialExtent = .182 + (3.2 - .182) * cameraProgress
        + Math.hypot(halfWidth, halfHeight * Math.sin(tilt) + depth * Math.cos(tilt));
      const centerOffset = verticalExtent + .025 - ((GLASS_PANE_HEIGHT * paneHeightScale / 2 + .025) * cameraProgress);
      const projectedHeight = (verticalExtent + Math.abs(centerOffset)) * Math.cos(pitch)
        + radialExtent * Math.sin(pitch);
      const fittedScale = Math.max(radialExtent, projectedHeight * aspect) / (3.8 * .98);
      const entranceScale = smoothMax(animatedScale, fittedScale);
      // Fit the settled ring closely to its column. Adding the pane width to
      // the radius overestimates its bounds and leaves excess space above and
      // below the sculpture; the pane width runs tangentially around the ring.
      const heroRadius = Math.hypot(3.2 + .075 * paneThicknessScale, GLASS_PANE_WIDTH / 2);
      const heroHeight = GLASS_PANE_HEIGHT * paneHeightScale / 2 * Math.cos(DEFAULT_PITCH)
        + heroRadius * Math.sin(DEFAULT_PITCH);
      const heroScale = Math.max(heroRadius, heroHeight * aspect) / (3.8 * .98);
      const scale = fitWidth ? heroRadius / (3.8 * .995) : entranceScale + (heroScale - entranceScale) * placement;
      renderScene(gpu, scene, output, () => cameraView(
        closing ? DEFAULT_YAW * glide + journeyOrbit : cameraYaw,
        closing ? Math.PI / 2 - .001 + (DEFAULT_PITCH - Math.PI / 2 + .001) * glide : pitch,
        aspect, 18, false,
        closing ? ((GLASS_PANE_HEIGHT * paneHeightScale * CLOSING_PANE_LENGTH_SCALE + GLASS_PANE_WIDTH / 2 / Math.tan(Math.PI / 8)) / 3.8 * 1.06) * (1 - glide) + (heroRadius / (3.8 * .995)) * glide : scale,
        ((GLASS_PANE_HEIGHT * paneHeightScale / 2 + .025) * cameraProgress),
        centered ? 0 : -glassRightOffset(cameraYaw, renderAngle, 3.8 * scale) * placement,
      ), controls, renderAngle, background, assembly, brand, paneHeightScale, paneThicknessScale, tintStart, closing ? fold : undefined);
      // Prepare the next display frame while the GPU finishes this one. A
      // two-frame limit keeps latency bounded without a fence between frames.
      inFlight += 1;
      void gpu.gpu.queue.onSubmittedWorkDone().then(() => {
        inFlight -= 1;
        if (disposed) return;
        resolveFirstFrame?.();
        resolveFirstFrame = undefined;
        schedule();
      }, fail);
      schedule();
    } catch (error) { fail(error); }
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { cancelAnimationFrame(animationFrame); animationFrame = 0; previous = 0; }
    else invalidate();
  });
  intersection.observe(canvas);
  const resize = new ResizeObserver(() => invalidate(false)); resize.observe(canvas);
  const visibility = () => {
    if (document.hidden) { cancelAnimationFrame(animationFrame); animationFrame = 0; previous = 0; }
    else invalidate();
  };
  document.addEventListener('visibilitychange', visibility);
  const motionChange = () => invalidate();
  motion.addEventListener('change', motionChange);
  const themeObserver = new MutationObserver(() => {
    const nextBackground = readBackground();
    const nextBrand = readBrand();
    if (nextBackground.every((value, index) => value === background[index])
      && nextBrand.every((value, index) => value === brand[index])) return;
    background = nextBackground;
    brand = nextBrand;
    // Root style/class changes also come from page animations and scrolling.
    // Even a real palette update must not interrupt the rotation clock.
    invalidate(false);
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });

  function dispose() {
    if (disposed) return;
    disposed = true;
    resolveFirstFrame?.();
    resolveFirstFrame = undefined;
    const cleanups = [
      () => cancelAnimationFrame(animationFrame),
      () => intersection.disconnect(), () => resize.disconnect(), () => themeObserver.disconnect(),
      () => document.removeEventListener('visibilitychange', visibility),
      () => motion.removeEventListener('change', motionChange),
      removeDrag,
      () => unsubscribeResize?.(), () => gpu?.dispose(),
    ];
    for (const cleanup of cleanups) { try { cleanup(); } catch (error) { console.warn('Transmission cleanup failed', error); } }
  }
  const ready = (async () => {
    const nextGpu = await init();
    if (disposed) { nextGpu.dispose(); return; }
    gpu = nextGpu;
    output = surface(gpu, canvas, { dpr: [1,2], autoResize: false, alphaMode: "premultiplied" });
    const nextScene = await createScene(gpu, output);
    if (disposed) return;
    scene = nextScene;
    let initial = true;
    unsubscribeResize = output.onResize(() => {
      if (initial) { initial = false; return; }
      if (disposed || !gpu || !scene || !output) return;
      try { replaceTargets(gpu, scene, output.size); } catch (error) { fail(error); }
    });
    invalidate();
    // Readiness includes the first completed GPU frame, not just compilation.
    await firstFrame;
  })().catch(error => { if (!disposed) { fail(error); throw error; } });
  return { ready, dispose, setJourneyOrbit(value: number) { journeyOrbit = value; invalidate(false); }, setJourneyCamera(value: number) { journeyCamera = Math.max(0, Math.min(1, value)); invalidate(false); }, getRotation() { return angle; }, setFold(value: number) { fold = Math.max(0, Math.min(1, value)); invalidate(false); }, setRotation(value: number) { angle = value; invalidate(false); }, setPlacement(value: number) { placement = Math.max(0, Math.min(1, value)); invalidate(false); }, setEntrance(value: number) { assembly = Math.max(0, Math.min(1, value)); invalidate(false); }, setPaused(value: boolean) { paused = value; invalidate(); } };
}
