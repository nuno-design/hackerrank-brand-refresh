import { glassJourneyActive, settleGlassJourney, finishGlassJourney } from './glassJourney';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { createRenderer } from './transmission/renderer';
import { GLASS_PANE_HEIGHT, GLASS_PANE_WIDTH } from './brandGeometry';
import { DEFAULT_PITCH } from './transmission/camera';

const radius = Math.hypot(3.275, GLASS_PANE_WIDTH / 2);
const projectedHalfHeight = GLASS_PANE_HEIGHT * .6 / 2 * Math.cos(DEFAULT_PITCH)
  + radius * Math.sin(DEFAULT_PITCH);
const backdropAspect = radius / (projectedHalfHeight * 1.08);

const Fallback = lazy(() => import('./GlassWallWebGL'));

export default function AuthGlass() {
  const canvasRef = useRef(null);
  const backdropRef = useRef(null);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const backdrop = backdropRef.current;
    const main = backdrop.closest('.auth-main');
    const updateFade = () => {
      const rect = backdrop.getBoundingClientRect();
      // Finish above the trust logos, even when the sculpture extends past the form.
      const end = Math.min(rect.height, main.getBoundingClientRect().bottom - rect.top);
      const span = Math.min(260, end * .4);
      backdrop.style.setProperty('--glass-fade-start', `${Math.max(0, end - span)}px`);
      backdrop.style.setProperty('--glass-fade-end', `${end}px`);
    };
    const observer = new ResizeObserver(updateFade);
    observer.observe(main);
    observer.observe(backdrop);
    updateFade();
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (fallback) return;
    if (glassJourneyActive()) {
      canvasRef.current.style.display = "none";
      let inherited;
      const frame = requestAnimationFrame(() => { inherited = settleGlassJourney(backdropRef.current); });
      return () => { cancelAnimationFrame(frame); if (inherited) { finishGlassJourney(); inherited.dispose(); } };
    }
    const renderer = createRenderer({
      canvas: canvasRef.current,
      centered: true,
      paneHeightScale: .6,
      paneThicknessScale: .7,
      fitWidth: true,
      rotationSpeed: .035,
      tintStart: .3,
      onError: () => setFallback(true),
    });
    void renderer.ready.catch(() => setFallback(true));
    return () => renderer.dispose();
  }, [fallback]);
  return <div ref={backdropRef} className="auth-glass" style={{ aspectRatio: backdropAspect }} aria-hidden="true" inert="">
    {fallback ? <Suspense fallback={null}><Fallback centered paneHeightScale={.6} paneThicknessScale={.7} rotationSpeed={.035} tintStart={.3} fitWidth /></Suspense> : <canvas ref={canvasRef} />}
  </div>;
}
