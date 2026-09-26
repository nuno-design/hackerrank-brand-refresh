import gsap from 'gsap';

let source = null;
let active = null;
export function registerGlassSource(value) { source = value; return () => { if (source === value) source = null; }; }
export function glassJourneyActive() { return !!active; }
export function beginGlassJourney(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || active || !source?.ready) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  event.preventDefault();
  const { canvas, renderer } = source;
  let rect = canvas.getBoundingClientRect();
  const closingVisible = rect.top < innerHeight && rect.bottom > 0;
  if (!closingVisible) {
    const hero = document.querySelector('.glass-wall canvas');
    rect = hero?.getBoundingClientRect() || rect;
    renderer.setFold(1);
  }
  const overlay = document.createElement('div');
  overlay.className = 'glass-journey';
  const stage = document.createElement('div'); stage.className = 'glass-journey-stage';
  Object.assign(stage.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
  stage.appendChild(canvas); overlay.appendChild(stage); document.body.appendChild(overlay);
  renderer.setPaused(true);
  active = { ...source, overlay, stage, from: closingVisible ? 0 : 1 };
  document.documentElement.dataset.glassJourney = 'true';
  history.pushState({}, '', '/sign-up');
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
  // Route mount owns the destination dimensions and finishes the handoff.
  active.watchdog = setTimeout(() => finishGlassJourney(), 7000);
}
export function ownsJourney(canvas) { return active?.canvas === canvas; }
export function settleGlassJourney(target) {
  if (!active) return null;
  const current = active;
  const startRotation = current.renderer.getRotation();
  const pose = { fold: current.from, camera: current.from, spiral: 0 };
  current.renderer.setJourneyCamera(current.from);
  const rising = current.from === 0;
  const rect = target.getBoundingClientRect();
  current.timeline = gsap.timeline({ onComplete: () => {
    if (active !== current) return;
    target.appendChild(current.canvas);
    current.canvas.style.cssText = '';
    current.renderer.setFold(1); current.renderer.setJourneyCamera(1); current.renderer.setJourneyOrbit(0); current.renderer.setPaused(false);
    finishGlassJourney(false);
  } });
  // The ring gathers while turning; the camera follows a smaller, temporary orbit.
  current.timeline.to(pose, { fold: 1, duration: rising ? 1.65 : 0, ease: 'power2.inOut', onUpdate: () => current.renderer.setFold(pose.fold) }, 0)
    .to(pose, { spiral: 1, duration: 2.1, ease: 'power2.inOut', onUpdate: () => {
      current.renderer.setRotation(startRotation + .38 * pose.spiral);
      current.renderer.setJourneyOrbit(.14 * Math.sin(Math.PI * pose.spiral) ** 2);
    } }, 0)
    .to(pose, { camera: 1, duration: 1.9, ease: 'power2.inOut', onUpdate: () => current.renderer.setJourneyCamera(pose.camera) }, .2)
    .to(current.stage, { left: rect.left, top: rect.top, width: rect.width, height: rect.height, duration: 1.9, ease: 'power2.inOut' }, .2);
  return current.renderer;
}
export function finishGlassJourney(dispose = true) {
  if (!active) return;
  const current = active; active = null;
  clearTimeout(current.watchdog); current.timeline?.kill(); current.overlay.remove();
  if (dispose) current.renderer.dispose();
  delete document.documentElement.dataset.glassJourney;
}
