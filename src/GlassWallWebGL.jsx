import { GLASS_PANE_WIDTH, GLASS_PANE_HEIGHT, GLASS_CENTER_Y } from './brandGeometry';
import { glassRightOffset } from './glassAlignment';
import { installGlassDrag } from './glassDrag';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export default function GlassWall({ centered = false, paneHeightScale = 1, paneThicknessScale = 1, fitWidth = false, rotationSpeed = .05, tintStart = .3 }) {
  const hostRef = useRef(null);
  const pauseRef = useRef(false);
  const playbackRef = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0xffffff, 0);
    // One shared transmission buffer, rather than recursive per-pixel rays.
    renderer.transmissionResolutionScale = 1;
    host.appendChild(renderer.domElement);
    renderer.domElement.tabIndex = 0;
    renderer.domElement.title = 'Drag left or right to rotate. Arrow keys also rotate.';
    renderer.domElement.setAttribute('aria-label', 'Emerald glass panels. Drag horizontally or use arrow keys to rotate.');

    const scene = new THREE.Scene();
    const studio = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(studio, 0.025);
    scene.environment = environment.texture;
    studio.dispose(); pmrem.dispose();
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-5, 9, 8); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4);
    rim.position.set(6, 5, -4); scene.add(rim);

    const camera = new THREE.OrthographicCamera(-6, 6, 4, -4, .1, 100);
    const ring = new THREE.Group();
    ring.rotation.y = .15; scene.add(ring);
    const paneHeight = GLASS_PANE_HEIGHT * paneHeightScale;
    const centerY = paneHeight / 2 + .025;
    const geometry = new RoundedBoxGeometry(GLASS_PANE_WIDTH, paneHeight, .15 * paneThicknessScale, 5, .025 * paneThicknessScale);
    // A vertex tint supplies the clear-to-emerald gradient without a custom shader.
    const positions = geometry.attributes.position;
    const colors = new Float32Array(positions.count * 3);
    const clear = new THREE.Color('#ffffff');
    const brand = new THREE.Color();
    const tint = new THREE.Color();
    const updateTint = () => {
      brand.set(getComputedStyle(document.documentElement).getPropertyValue('--primary-cta').trim() || '#00B950');
      for (let i = 0; i < positions.count; i++) {
        const height = THREE.MathUtils.clamp((positions.getY(i) + paneHeight / 2) / paneHeight, 0, 1);
        tint.copy(clear).lerp(brand, THREE.MathUtils.smoothstep(height, tintStart, 1));
        tint.toArray(colors, i * 3);
      }
    };
    updateTint();
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const face = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, vertexColors: true, metalness: 0, roughness: .04,
      transmission: .3, thickness: .15 * paneThicknessScale, ior: 1.5,
      transparent: true, opacity: .34, depthWrite: false,
      clearcoat: 1, clearcoatRoughness: .04,
      envMapIntensity: 1, side: THREE.DoubleSide,
    });
    const edge = new THREE.MeshPhysicalMaterial({
      color: '#ffffff', vertexColors: true, metalness: 0, roughness: .09,
      transparent: true, opacity: .68, depthWrite: false,
      clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.1,
      side: THREE.DoubleSide,
    });
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI * 2 / 8;
      const pane = new THREE.Mesh(geometry, [edge, edge, edge, edge, face, face]);
      pane.position.set(Math.sin(angle) * 3.2, centerY, Math.cos(angle) * 3.2);
      pane.rotation.set(0, angle, 0);
      ring.add(pane);
    }

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let dragging = false;
    let raf = 0, previous = 0, lastDraw = 0, visible = false, contextAvailable = true;
    const draw = () => {
      if (!contextAvailable) return;
      const yaw = Math.atan2(8, 15);
      const offset = centered ? 0 : -glassRightOffset(yaw, ring.rotation.y, 3.8);
      const center = new THREE.Vector3(-Math.cos(yaw) * offset, centerY, Math.sin(yaw) * offset);
      camera.position.copy(center).add(new THREE.Vector3(8, 4.75, 15));
      camera.lookAt(center);
      renderer.render(scene, camera);
    };
    const tick = time => {
      if (previous) ring.rotation.y += Math.min((time - previous) / 1000, .1) * rotationSpeed;
      previous = time;
      if (time - lastDraw >= 1000 / 60 - 1) { draw(); lastDraw = time; }
      raf = requestAnimationFrame(tick);
    };
    const playback = () => {
      cancelAnimationFrame(raf); previous = 0;
      if (!visible || document.hidden || !contextAvailable) return;
      if (!pauseRef.current && !motion.matches && !dragging) raf = requestAnimationFrame(tick);
      else draw();
    };
    playbackRef.current = playback;
    const removeDrag = installGlassDrag(renderer.domElement, {
      rotate: delta => { ring.rotation.y += delta; playback(); },
      setDragging: value => { dragging = value; playback(); },
    });
    const split = matchMedia('(min-width: 901px)');
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      const aspect = width / height;
      const halfWidth = fitWidth ? Math.hypot(3.275, GLASS_PANE_WIDTH / 2) / .995 : 3.8;
      const halfHeight = halfWidth / aspect;
      camera.left = -halfWidth; camera.right = halfWidth;
      camera.top = halfHeight; camera.bottom = -halfHeight;
      const center = new THREE.Vector3(0, centerY, 0);
      const position = new THREE.Vector3(8, centerY + 4.75, 15);
      camera.position.copy(position); camera.lookAt(center); camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      playback();
    };
    const theme = () => {
      const dark = ['dark', 'olive'].includes(document.documentElement.dataset.theme);
      updateTint();
      geometry.attributes.color.needsUpdate = true;
      face.opacity = dark ? .43 : .34;
      face.envMapIntensity = dark ? 1.3 : 1;
      playback();
    };
    const observer = new ResizeObserver(resize); observer.observe(host);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; playback(); }); intersection.observe(host);
    const themeObserver = new MutationObserver(theme); themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    motion.addEventListener('change', playback); split.addEventListener('change', resize);
    document.addEventListener('visibilitychange', playback);
    const contextLost = event => { event.preventDefault(); contextAvailable = false; cancelAnimationFrame(raf); setReady(false); };
    const contextRestored = () => { contextAvailable = true; resize(); setReady(true); };
    renderer.domElement.addEventListener('webglcontextlost', contextLost);
    renderer.domElement.addEventListener('webglcontextrestored', contextRestored);
    resize(); theme(); setReady(true);
    return () => {
      cancelAnimationFrame(raf); playbackRef.current = null; removeDrag();
      observer.disconnect(); intersection.disconnect(); themeObserver.disconnect();
      motion.removeEventListener('change', playback); split.removeEventListener('change', resize);
      document.removeEventListener('visibilitychange', playback);
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', contextRestored);
      geometry.dispose(); face.dispose(); edge.dispose(); environment.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, []);
  return <div className="glass-wall"><div className="glass-wall-scene" style={{ opacity: ready ? 1 : 0 }} ref={hostRef} role="img" aria-label="A slowly rotating wall of polished emerald glass panels" /></div>;
}
