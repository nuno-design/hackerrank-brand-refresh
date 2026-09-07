import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export default function GlassWall() {
  const hostRef = useRef(null);
  useEffect(() => {
    const host = hostRef.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(11, 8, 15);
    camera.lookAt(0, 2, 0);
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    room.dispose(); pmrem.dispose();
    const ring = new THREE.Group(); scene.add(ring);
    const geometry = new RoundedBoxGeometry(1.65, 4.8, 0.13, 3, 0.05);
    const materials = [];
    for (let i = 0; i < 18; i++) {
      const material = new THREE.MeshPhysicalMaterial({
        color: i % 4 === 0 ? '#00b751' : '#a8edc4', metalness: 0,
        roughness: 0.085, transmission: 0.94, thickness: 0.5,
        ior: 1.48, attenuationColor: new THREE.Color('#00b751'), attenuationDistance: 2.4,
        clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.3,
        side: THREE.DoubleSide,
      });
      materials.push(material);
      const panel = new THREE.Mesh(geometry, material);
      const angle = i / 18 * Math.PI * 2;
      panel.position.set(Math.sin(angle) * 5.5, 2.43, Math.cos(angle) * 5.5);
      panel.rotation.y = angle;
      ring.add(panel);
    }
    const floorMaterial = new THREE.MeshStandardMaterial({ color: '#f1f1ef', roughness: 0.38 });
    const floorGeometry = new THREE.PlaneGeometry(200, 200);
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x83a792, 2));
    const sun = new THREE.DirectionalLight(0xffffff, 4);
    sun.position.set(7, 12, -5); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
    sun.shadow.bias = -0.001; sun.shadow.radius = 4; scene.add(sun);
    // Soft tinted footprints suggest light passing through the panels.
    const shadowCanvas = document.createElement('canvas'); shadowCanvas.width = shadowCanvas.height = 64;
    const ctx = shadowCanvas.getContext('2d');
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(0,140,60,0.22)'); gradient.addColorStop(1, 'rgba(0,140,60,0)');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, 64, 64);
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadowMaterial = new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false });
    const shadowGeometry = new THREE.PlaneGeometry(2.8, 7);
    for (let i = 0; i < 18; i++) {
      const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
      const angle = i / 18 * Math.PI * 2;
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(Math.sin(angle) * 5.5 - 1, 0.015, Math.cos(angle) * 5.5 + 1.7);
      ring.add(shadow);
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, previous = 0, visible = false, paused = false;
    const draw = () => renderer.render(scene, camera);
    const tick = time => {
      if (previous) ring.rotation.y += Math.min((time - previous) / 1000, 0.05) * 0.065;
      previous = time; draw(); raf = requestAnimationFrame(tick);
    };
    const playback = () => {
      cancelAnimationFrame(raf); previous = 0;
      if (visible && !paused && !document.hidden && !motion.matches) raf = requestAnimationFrame(tick);
      else draw();
    };
    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height); camera.aspect = width / height;
      camera.position.set(11, 8, width < 600 ? 22 : 15); camera.lookAt(0, 2, 0);
      camera.updateProjectionMatrix(); draw();
    };
    const theme = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      floorMaterial.color.set(dark ? '#0c0e13' : '#f1f1ef');
      scene.background = new THREE.Color(dark ? '#0c0e13' : '#f1f1ef'); draw();
    };
    const observer = new ResizeObserver(resize); observer.observe(host);
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; playback(); }); intersection.observe(host);
    const themeObserver = new MutationObserver(theme); themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const button = host.parentElement.querySelector('button');
    const toggle = () => { paused = !paused; button.textContent = paused ? 'Play animation' : 'Pause animation'; button.setAttribute('aria-pressed', String(paused)); playback(); };
    button.addEventListener('click', toggle);
    motion.addEventListener('change', playback); document.addEventListener('visibilitychange', playback);
    resize(); theme(); host.classList.add('is-ready');
    return () => {
      cancelAnimationFrame(raf); observer.disconnect(); intersection.disconnect(); themeObserver.disconnect();
      button.removeEventListener('click', toggle); motion.removeEventListener('change', playback); document.removeEventListener('visibilitychange', playback);
      geometry.dispose(); floorGeometry.dispose(); floorMaterial.dispose(); materials.forEach(m => m.dispose());
      shadowGeometry.dispose(); shadowMaterial.dispose(); shadowTexture.dispose(); environment.dispose();
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    };
  }, []);
  return <div className="glass-wall"><div className="glass-wall-scene" ref={hostRef} role="img" aria-label="A slowly rotating cylindrical wall of translucent green glass panels" /><button type="button" aria-pressed="false">Pause animation</button></div>;
}
