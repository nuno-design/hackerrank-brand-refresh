import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { createRenderer } from './transmission/renderer';
import { ChakraLoadingMark } from './ChakraEntrance';
const WebGLFallback = lazy(() => import('./GlassWallWebGL'));

export default function GlassWall({ onReveal }) {
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const curtainRef = useRef(null);
  const rendererRef = useRef(null);
  const revealRef = useRef(onReveal);
  revealRef.current = onReveal;
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [entering, setEntering] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);

  useLayoutEffect(() => {
    // Release the fixed-stage dimensions only after its final layout is active.
    // Clearing them earlier briefly expands the sculpture back to the viewport.
    if (!entering && stageRef.current) gsap.set(stageRef.current, {clearProps: 'top,left,width,height'});
  }, [entering]);

  useLayoutEffect(() => {
    if (!entering) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const previousGutter = root.style.scrollbarGutter;
    root.style.scrollbarGutter = 'stable';
    root.style.overflow = 'hidden';
    root.dataset.chakraScrollLocked = 'true';
    window.dispatchEvent(new Event('chakra-scroll-lock'));
    const blockScroll = event => {
      if (event.type === 'keydown' && !['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) return;
      // Keep the visible skip button keyboard-operable.
      if (event.type === 'keydown' && event.key === ' ' && event.target.closest?.('button')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    const options = {capture: true, passive: false};
    window.addEventListener('wheel', blockScroll, options);
    window.addEventListener('touchmove', blockScroll, options);
    window.addEventListener('keydown', blockScroll, options);
    return () => {
      window.removeEventListener('wheel', blockScroll, true);
      window.removeEventListener('touchmove', blockScroll, true);
      window.removeEventListener('keydown', blockScroll, true);
      root.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
      delete root.dataset.chakraScrollLocked;
      window.dispatchEvent(new Event('chakra-scroll-lock'));
    };
  }, [entering]);

  useEffect(() => {
    let active = true, timeline, revealed = false, completed = false, audioNeedsGesture = false;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const shouldEnter = !motion.matches;
    const openingSound = shouldEnter ? new Audio('/audio/chakra-opening-warm-bloom.wav') : null;
    if (openingSound) { openingSound.preload = 'auto'; openingSound.volume = .7; openingSound.muted = false; }
    let audioPending = false;
    const playOpening = (gesture = false) => {
      if (!active || !openingSound || completed || audioPending) return;
      if (!timeline && !gesture) return;
      // A click during GPU setup must count too. Prime this same media element
      // silently within that gesture, then start it at the visual origin.
      const priming = !timeline;
      if (!priming && !openingSound.paused && !audioNeedsGesture) return;
      audioPending = true;
      openingSound.volume = priming ? 0 : .7;
      openingSound.currentTime = timeline ? Math.min(timeline.time(), 5.1) : 0;
      void openingSound.play().then(() => {
        audioNeedsGesture = false;
        if (!active || completed) { openingSound.pause(); return; }
        if (!timeline) {
          openingSound.pause();
          openingSound.currentTime = 0;
        } else {
          // Loading can finish after the visual timeline has already started.
          openingSound.currentTime = Math.min(timeline.time(), 5.1);
        }
        openingSound.volume = .7;
      }).catch(error => {
        audioNeedsGesture = error.name === 'NotAllowedError';
      }).finally(() => { audioPending = false; });
    };
    const resumeSound = event => {
      if (event.type === 'keydown' && ['Escape', 'Tab'].includes(event.key)) return;
      playOpening(true);
    };
    const retryReady = () => { if (!audioNeedsGesture) playOpening(); };
    const retryVisible = () => { if (!document.hidden) playOpening(); };
    // Capture before page interaction handlers can consume the event.
    window.addEventListener('pointerdown', resumeSound, true);
    window.addEventListener('click', resumeSound, true);
    window.addEventListener('keydown', resumeSound, true);
    document.addEventListener('visibilitychange', retryVisible);
    openingSound?.addEventListener('canplay', retryReady);
    openingSound?.load();
    const reveal = () => {
      if (!active || revealed) return;
      revealed = true;
      revealRef.current?.();
    };
    const finish = (naturalCompletion = false) => {
      if (!active) return;
      completed = true;
      if (naturalCompletion !== true && openingSound) { openingSound.pause(); openingSound.currentTime = 0; }
      clearTimeout(watchdog);
      timeline?.kill();
      rendererRef.current?.setEntrance(1);
      rendererRef.current?.setPlacement(1);
      reveal();
      setEntering(false);
    };
    const escape = event => { if (['Escape', 'Tab'].includes(event.key)) finish(); };
    const reduce = () => { if (motion.matches) finish(); };
    const resize = () => { if (!completed) finish(); };
    window.addEventListener('keydown', escape);
    window.addEventListener('resize', resize);
    motion.addEventListener('change', reduce);
    // Never leave content hidden while waiting on a GPU or an unavailable device.
    const watchdog = setTimeout(finish, 6500);
    if (!shouldEnter) { reveal(); setEntering(false); }
    let renderer;
    if (!navigator.gpu) { setFallback(true); finish(); }
    else {
      renderer = createRenderer({
        canvas: canvasRef.current,
        entrance: shouldEnter,
        onError: error => {
          console.warn('WebGPU transmission unavailable; using glass fallback.', error);
          if (active) { setFallback(true); finish(); }
        },
      });
      rendererRef.current = renderer;
      renderer.ready.then(() => {
        if (!active) return;
        setReady(true);
        clearTimeout(watchdog);
        if (!shouldEnter || completed) { finish(); return; }
        const stage = stageRef.current;
        const target = stage.closest('.glass-wall').getBoundingClientRect();
        const pose = {progress: 0, placement: 0, spinTime: 0};
        gsap.set(stage, {top: 0, left: 0, width: stage.clientWidth, height: stage.clientHeight});
        timeline = gsap.timeline({onComplete: () => finish(true)});
        // Attempt on every entrance; blocked audio retries on a real gesture.
        playOpening();
        // Keep the loading mark opaque beneath the canvas during the handoff.
        // Fading both layers at once creates a visible brightness dip.
        timeline.to(pose, {spinTime: 1.45, duration: 1.45, ease: 'none', onUpdate: () => {
            // Integrate a smooth speed ramp over the solid-to-outline fade.
            // End at the glass renderer's opening speed for a continuous handoff.
            const t = pose.spinTime;
            const u = Math.max(0, Math.min(1, (t - .25) / .8));
            const rotation = .35 * t + 1.45 * (.8 * (u ** 3 - .5 * u ** 4) + Math.max(0, t - 1.05));
            gsap.set(curtainRef.current.querySelector('.chakra-loading-mark'), {rotation: -rotation * 180 / Math.PI});
            renderer.setRotation(rotation);
          }}, 0)
          .to(curtainRef.current.querySelectorAll('.chakra-loading-mark i'), {backgroundColor: 'transparent', duration: .8, ease: 'power2.inOut'}, .25)
          .fromTo(canvasRef.current, {opacity: 0}, {opacity: 1, duration: .3, ease: 'none'}, 1.15)
          .set(curtainRef.current.querySelector('.chakra-loading-mark'), {opacity: 0}, 1.45)
          .to(pose, {progress: 1, duration: 2.4, ease: 'none', onUpdate: () => renderer.setEntrance(pose.progress)}, 1.45)
          // Briefly hold the completed form, then ease into its final position.
          .call(reveal, [], 3.95)
          .to(curtainRef.current, {opacity: 0, duration: .7, ease: 'power2.inOut'}, 3.95)
          .to(stage, {top: target.top, left: target.left, width: target.width, height: target.height, duration: 1.15, ease: 'power2.out'}, 3.95)
          .to(pose, {placement: 1, duration: 1.15, ease: 'power2.out', onUpdate: () => renderer.setPlacement(pose.placement)}, 3.95);
      }).catch(() => { if (active) { setFallback(true); finish(); } });
    }
    return () => {
      window.removeEventListener('pointerdown', resumeSound, true);
      window.removeEventListener('click', resumeSound, true);
      window.removeEventListener('keydown', resumeSound, true);
      document.removeEventListener('visibilitychange', retryVisible);
      openingSound?.removeEventListener('canplay', retryReady);
      active = false; timeline?.kill(); clearTimeout(watchdog);
      if (openingSound) { openingSound.pause(); openingSound.removeAttribute('src'); openingSound.load(); }
      window.removeEventListener('keydown', escape);
      window.removeEventListener('resize', resize);
      motion.removeEventListener('change', reduce);
      rendererRef.current = null; renderer?.dispose();
    };
  }, []);

  if (fallback) return <Suspense fallback={<div className="glass-wall" />}><WebGLFallback /></Suspense>;
  return <div className="glass-wall" data-renderer="webgpu-transmission" data-entering={entering}>
    {entering && <>
      <div className="chakra-route-curtain" ref={curtainRef} aria-hidden="true"><ChakraLoadingMark /></div>
    </>}
    <div className="glass-wall-scene" ref={stageRef}><canvas tabIndex={0} title="Drag left or right to rotate. Arrow keys also rotate." ref={canvasRef} style={{opacity: ready && !entering ? 1 : 0}} role="img" aria-label="Emerald glass panels. Drag horizontally or use arrow keys to rotate." /></div>
  </div>;
}
