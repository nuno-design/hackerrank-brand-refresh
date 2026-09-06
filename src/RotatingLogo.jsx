import { useEffect, useRef } from "react";
import {
  AmbientLight, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Float32BufferAttribute,
  Group, Mesh, MeshPhysicalMaterial, NoToneMapping, OrthographicCamera, PMREMGenerator, Scene, SRGBColorSpace, WebGLRenderer,
} from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { mercorPaths } from "./mercorPaths";

export default function RotatingLogo({ returning, onReturnComplete }) {
  const hostRef = useRef(null);
  const returnRef = useRef(null);
  const completeRef = useRef(onReturnComplete);
  completeRef.current = onReturnComplete;

  useEffect(() => {
    const host = hostRef.current;
    const frame = host.closest(".footer-wordmark");
    let renderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      // Leave the vector logo visible when WebGL is unavailable.
      returnRef.current = () => completeRef.current();
      return () => { returnRef.current = null; };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    // Preserve the saturated brand hues instead of applying a filmic color curve.
    renderer.toneMapping = NoToneMapping;
    renderer.setClearColor(0, 0);
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    // Bake studio softboxes once, so the metal reflects light as it turns
    // without downloading an environment image or rendering extra scenes.
    const studio = new RoomEnvironment();
    const pmrem = new PMREMGenerator(renderer);
    const reflections = pmrem.fromScene(studio, 0.02);
    scene.environment = reflections.texture;
    studio.dispose();
    pmrem.dispose();
    const camera = new OrthographicCamera(-20, 20, 15, -15, 0.1, 150);
    camera.position.set(0, 0, 60);
    const logo = new Group();
    scene.add(logo);
    scene.add(new AmbientLight(0xffffff, 0.5));
    const key = new DirectionalLight(0xffffff, 2.4);
    key.position.set(-2000, 3000, 4000);
    scene.add(key);
    const rim = new DirectionalLight(0xffffff, 1.8);
    rim.position.set(2500, 1000, -3500);
    scene.add(rim);

    const gradientCanvas = document.createElement("canvas");
    gradientCanvas.width = gradientCanvas.height = 256;
    const gradientContext = gradientCanvas.getContext("2d");
    const gradientTexture = new CanvasTexture(gradientCanvas);
    gradientTexture.colorSpace = SRGBColorSpace;
    const face = new MeshPhysicalMaterial({
      map: gradientTexture, metalness: 0.95, roughness: 0.17,
      // Preserve the brand color in shadow while the studio adds moving reflections.
      emissiveMap: gradientTexture, emissive: 0xffffff, emissiveIntensity: 0.7,
      clearcoat: 0.65, clearcoatRoughness: 0.08, envMapIntensity: 0.8,
    });
    const edge = new MeshPhysicalMaterial({
      metalness: 1, roughness: 0.14,
      clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.4,
    });
    const source = `<svg xmlns="http://www.w3.org/2000/svg">${mercorPaths.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
    const geometries = new SVGLoader().parse(source).paths.map((path) => {
      const geometry = new ExtrudeGeometry(SVGLoader.createShapes(path), {
        depth: 1.8, bevelEnabled: true, bevelThickness: 0.13,
        bevelSize: 0.13, bevelSegments: 8, curveSegments: 64, steps: 1,
      });
      const capNormals = geometry.attributes.normal.array.slice();
      // Smooth adjoining curved faces while retaining deliberate sharp corners.
      // Work at a larger scale so normal welding preserves the tiny bevel steps.
      geometry.scale(100, 100, 100);
      toCreasedNormals(geometry, Math.PI / 3);
      geometry.scale(0.01, 0.01, 0.01);
      // Caps are triangulated planes: averaging their normals with the bevel
      // produces shiny triangular patches across an otherwise flat surface.
      // Material group 0 contains both caps; restore their exact planar normals.
      const normals = geometry.attributes.normal;
      for (const group of geometry.groups) {
        if (group.materialIndex !== 0) continue;
        for (let i = group.start; i < group.start + group.count; i++) {
          normals.setXYZ(i, capNormals[i * 3], capNormals[i * 3 + 1], capNormals[i * 3 + 2]);
        }
      }
      normals.needsUpdate = true;
      const positions = geometry.attributes.position;
      const uv = [];
      for (let i = 0; i < positions.count; i++) {
        uv.push(positions.getX(i) / 32.5859, 1 - positions.getY(i) / 23.3958);
      }
      geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
      const mesh = new Mesh(geometry, [face, edge]);
      mesh.position.set(-32.5859 / 2, 23.3958 / 2, -0.9);
      mesh.scale.y = -1;
      logo.add(mesh);
      return geometry;
    });
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const introDelay = 0.35;
    const introDuration = 2.6;
    let elapsed = 0;
    let layout;
    let exitAnimation = null;
    let finishTimer = 0;
    let finishing = false;
    const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const smoothstep = (t) => t * t * (3 - 2 * t);
    const introProgress = () => reducedMotion.matches
      ? 1
      : Math.max(0, Math.min(1, (elapsed - introDelay) / introDuration));
    function placeLogo() {
      if (!layout) return;
      const t = introProgress();
      // Zero velocity and acceleration at each end prevent a size/position snap.
      const eased = exitAnimation
        ? exitAnimation.fromBlend * (1 - ease(Math.min(1, exitAnimation.elapsed / exitAnimation.duration)))
        : ease(t);
      const scale = layout.startScale + (layout.endScale - layout.startScale) * eased;
      logo.scale.setScalar(scale);
      logo.position.set(layout.startX * (1 - eased), layout.startY * (1 - eased), 0);
    }
    const draw = () => renderer.render(scene, camera);

    function updateTheme() {
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--primary-cta").trim();
      const base = new Color(accent);
      const deep = base.clone().convertLinearToSRGB().multiplyScalar(0.76).convertSRGBToLinear();
      edge.color.copy(deep);
      // Use the actual SVG stop colors. Canvas interpolates them in sRGB,
      // matching the SVG rather than approximating its ramp at mesh vertices.
      const gradient = gradientContext.createLinearGradient(0, 0, 256, 256);
      for (const stop of frame.querySelectorAll("#footer-brand-gradient stop")) {
        gradient.addColorStop(Number(stop.getAttribute("offset") || 0), getComputedStyle(stop).stopColor);
      }
      gradientContext.fillStyle = gradient;
      gradientContext.fillRect(0, 0, 256, 256);
      gradientTexture.needsUpdate = true;
      draw();
    }
    function resize() {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      const hostBounds = host.getBoundingClientRect();
      const svgBounds = frame.querySelector(".footer-wordmark-mark").getBoundingClientRect();
      // Project in CSS pixels so the first frame precisely follows the SVG,
      // including its padding and intentionally cropped bottom edge.
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height / 2;
      camera.bottom = -height / 2;
      camera.updateProjectionMatrix();
      layout = {
        startScale: svgBounds.width / 32.5859,
        endScale: Math.min(width / 36, height / 28),
        startX: svgBounds.left + svgBounds.width / 2 - hostBounds.left - width / 2,
        startY: height / 2 - (svgBounds.top + svgBounds.height / 2 - hostBounds.top),
      };
      placeLogo();
      // Scaling the model to pixels also scales its depth; keep the camera clear.
      camera.position.z = Math.max(width, height) * 2;
      camera.far = camera.position.z * 3;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      draw();
    }
    updateTheme();
    resize();
    frame.classList.add("has-3d-renderer");

    let animationFrame = 0;
    let lastTime = 0;
    let visible = false;
    function tick(time) {
      if (lastTime) {
        const delta = Math.min((time - lastTime) / 1000, 0.1);
        if (exitAnimation) {
          exitAnimation.elapsed = Math.min(exitAnimation.duration, exitAnimation.elapsed + delta);
          const t = ease(exitAnimation.elapsed / exitAnimation.duration);
          logo.rotation.y = exitAnimation.fromAngle + (exitAnimation.toAngle - exitAnimation.fromAngle) * t;
          placeLogo();
          if (exitAnimation.elapsed >= exitAnimation.duration) {
            finishReturn();
            return;
          }
        } else {
          elapsed += delta;
          logo.rotation.y += delta * Math.PI * 2 / 24 * smoothstep(introProgress());
          placeLogo();
        }
      }
      lastTime = time;
      draw();
      animationFrame = requestAnimationFrame(tick);
    }
    function finishReturn() {
      if (finishing) return;
      finishing = true;
      cancelAnimationFrame(animationFrame);
      exitAnimation.elapsed = exitAnimation.duration;
      logo.rotation.y = exitAnimation.toAngle;
      placeLogo();
      draw();
      // Both silhouettes now overlap. Reveal the SVG only after alignment,
      // then dispose the model once the existing crossfade has completed.
      frame.classList.remove("has-3d-renderer");
      finishTimer = window.setTimeout(() => completeRef.current(), reducedMotion.matches ? 0 : 320);
    }
    returnRef.current = () => {
      if (exitAnimation || finishing) return;
      const fromAngle = logo.rotation.y;
      const turn = Math.PI * 2;
      const toAngle = Math.round(fromAngle / turn) * turn;
      exitAnimation = {
        elapsed: 0,
        fromAngle,
        toAngle,
        fromBlend: ease(introProgress()),
        duration: 1.8 + Math.abs(toAngle - fromAngle) / Math.PI * 1.2,
      };
      updatePlayback();
    };
    function updatePlayback() {
      if (finishing) return;
      if (exitAnimation && (reducedMotion.matches || !visible || document.hidden)) {
        finishReturn();
        return;
      }
      if (reducedMotion.matches) elapsed = introDelay + introDuration;
      placeLogo();
      cancelAnimationFrame(animationFrame);
      lastTime = 0;
      if (visible && !document.hidden && !reducedMotion.matches) {
        animationFrame = requestAnimationFrame(tick);
      } else {
        draw();
      }
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    intersection.observe(host);
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(host);
    const themeObserver = new MutationObserver(updateTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    reducedMotion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);

    return () => {
      cancelAnimationFrame(animationFrame);
      clearTimeout(finishTimer);
      returnRef.current = null;
      intersection.disconnect();
      sizeObserver.disconnect();
      themeObserver.disconnect();
      reducedMotion.removeEventListener("change", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
      frame.classList.remove("has-3d-renderer");
      geometries.forEach((geometry) => geometry.dispose());
      face.dispose();
      edge.dispose();
      gradientTexture.dispose();
      reflections.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (returning) returnRef.current?.();
  }, [returning]);

  return <div ref={hostRef} className="footer-logo-3d" aria-hidden="true" />;
}
