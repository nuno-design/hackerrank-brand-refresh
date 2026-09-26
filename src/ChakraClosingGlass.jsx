import { useEffect, useRef } from 'react';
import { createRenderer } from './transmission/renderer';
import { registerGlassSource, beginGlassJourney, ownsJourney } from './glassJourney';

export default function ChakraClosingGlass({ highlighted }) {
  const hostRef = useRef(null);
  const rendererRef = useRef(null);
  useEffect(() => { rendererRef.current?.setPaused(!highlighted); }, [highlighted]);
  useEffect(() => {
    const canvas = document.createElement('canvas');
    hostRef.current.appendChild(canvas);
    const renderer = createRenderer({ canvas, closing: true, centered: true, paneHeightScale: .6, paneThicknessScale: .7, fitWidth: true, rotationSpeed: .035 });
    rendererRef.current = renderer; renderer.setPaused(true);
    const state = { canvas, renderer, ready: false };
    const unregister = registerGlassSource(state);
    renderer.ready.then(() => { state.ready = true; }).catch(() => {});
    const click = event => {
      const link = event.target.closest('a[href="/sign-up"]');
      if (link) beginGlassJourney(event);
    };
    document.addEventListener('click', click);
    return () => {
      unregister(); document.removeEventListener('click', click);rendererRef.current = null;
      if (!ownsJourney(canvas)) { renderer.dispose(); canvas.remove(); }
    };
  }, []);
  return <div ref={hostRef} className="chakra-closing-glass chakra-closing-glass-live" aria-hidden="true" />;
}
