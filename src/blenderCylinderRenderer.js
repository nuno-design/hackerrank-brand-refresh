import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createGlassMaterial } from './glassMaterial';

export function createRenderer({ canvas, entrance = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4.5, 4.5, 4.5, -4.5, .1, 50);
  const studio = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .03);
  studio.dispose(); pmrem.dispose(); scene.environment = environment.texture;
  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(-3, 4, 7); scene.add(light);
  const material = createGlassMaterial();
  const ring = new THREE.Group(); scene.add(ring);
  let disposed = false, raf = 0, previous = 0, progress = entrance ? 0 : 1;
  let visible = true, dragging = false, pointerX = 0;
  const geometries = new Set();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function frame(time) {
    raf = 0;
    if (disposed || !visible || document.hidden) { previous = 0; return; }
    if (previous && progress >= 1 && !dragging && !motion.matches) ring.rotation.y += Math.min((time - previous) / 1000, .05) * .12;
    previous = time;
    camera.position.set(0, THREE.MathUtils.lerp(14, 4.3, progress), THREE.MathUtils.lerp(.01, 11, progress));
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if (!motion.matches || progress < 1) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!disposed && visible && !document.hidden && !raf) raf = requestAnimationFrame(frame); }
  const ready = new GLTFLoader().loadAsync('/chakra-cylinder.glb').then(({ scene: model }) => {
    model.traverse(obj => {
      if (!obj.isMesh) return;
      (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => m.dispose());
      if (disposed) { obj.geometry.dispose(); return; }
      geometries.add(obj.geometry); obj.material = material;
    });
    if (!disposed) { ring.add(model); wake(); }
  });
  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    const aspect = Math.max(width, 1) / Math.max(height, 1);
    const halfHeight = Math.max(3.7, 3.8 / aspect);
    camera.left = -halfHeight * aspect; camera.right = halfHeight * aspect;
    camera.top = halfHeight; camera.bottom = -halfHeight; camera.updateProjectionMatrix();
    renderer.setSize(Math.max(width, 1), Math.max(height, 1), false); wake();
  };
  const theme = () => { const paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim() || '#ffffff'; scene.background = new THREE.Color(paper); renderer.setClearColor(paper, 0); wake(); };
  const sizing = new ResizeObserver(resize); sizing.observe(canvas);
  const themes = new MutationObserver(theme); themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; previous = 0; wake(); });observer.observe(canvas);
  const down = e => { dragging = true; pointerX = e.clientX; canvas.setPointerCapture(e.pointerId); };
  const move = e => { if (dragging) { ring.rotation.y += (e.clientX - pointerX) * .008; pointerX = e.clientX; wake(); } };
  const up = () => { dragging = false; };
  const key = e => { if (['ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); ring.rotation.y += e.key === 'ArrowLeft' ? -.12 : .12; wake(); } };
  canvas.addEventListener('pointerdown', down);canvas.addEventListener('pointermove', move);canvas.addEventListener('pointerup', up);canvas.addEventListener('pointercancel', up);canvas.addEventListener('keydown', key);
  document.addEventListener('visibilitychange', wake); motion.addEventListener('change', wake);
  resize(); theme();
  return { ready,
    setEntrance(value) { progress = value; wake(); },
    setPlacement() { resize(); },
    setRotation(value) { ring.rotation.y = value; wake(); },
    dispose() {
      disposed = true; cancelAnimationFrame(raf); sizing.disconnect(); themes.disconnect(); observer.disconnect();
      canvas.removeEventListener('pointerdown', down);canvas.removeEventListener('pointermove', move);canvas.removeEventListener('pointerup', up);canvas.removeEventListener('pointercancel', up);canvas.removeEventListener('keydown', key);
      document.removeEventListener('visibilitychange', wake);motion.removeEventListener('change', wake);
      geometries.forEach(g => g.dispose()); material.dispose(); environment.dispose();renderer.dispose();
    },
  };
}
