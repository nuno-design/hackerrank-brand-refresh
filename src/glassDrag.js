// Shared horizontal rotation input; vertical touch gestures still scroll the page.
export function installGlassDrag(canvas, { rotate, setDragging }) {
  let pointer = null, lastX = 0;
  const down = event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    pointer = event.pointerId;
    lastX = event.clientX;
    canvas.setPointerCapture(pointer);
    canvas.dataset.dragging = 'true';
    setDragging(true);
  };
  const move = event => {
    if (event.pointerId !== pointer) return;
    const delta = event.clientX - lastX;
    lastX = event.clientX;
    rotate(delta * Math.PI * 2 / Math.max(canvas.clientWidth, 320));
  };
  const end = event => {
    if (event.pointerId !== pointer) return;
    const id = pointer;
    pointer = null;
    delete canvas.dataset.dragging;
    if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    setDragging(false);
  };
  const key = event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    rotate(event.key === 'ArrowRight' ? .12 : -.12);
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('lostpointercapture', end);
  canvas.addEventListener('keydown', key);
  return () => {
    canvas.removeEventListener('pointerdown', down);
    canvas.removeEventListener('pointermove', move);
    canvas.removeEventListener('pointerup', end);
    canvas.removeEventListener('pointercancel', end);
    canvas.removeEventListener('lostpointercapture', end);
    canvas.removeEventListener('keydown', key);
    if (pointer !== null && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    delete canvas.dataset.dragging;
  };
}
