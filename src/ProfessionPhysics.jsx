import { useEffect, useRef, useState } from "react";

const ROLES = ["Developer", "Designer", "Engineer", "Researcher", "AI engineer", "QA engineer", "SRE", "Product", "DevOps", "Analyst", "Architect", "Frontend", "Backend", "Full stack", "Data engineer", "Consultant", "Support", "Sales", "Data scientist", "Security"];
const NS = "http://www.w3.org/2000/svg";
const WIDTH = 1000;
const SCALE = 32.5859 / WIDTH;

// SVG is only the renderer. Matter owns all positions, rotation and collisions.
export default function ProfessionPhysics({ run }) {
  const rootRef = useRef(null);
  const [layoutVersion, setLayoutVersion] = useState(0);

  useEffect(() => {
    const svg = rootRef.current.ownerSVGElement;
    let width = svg.clientWidth;
    const observer = new ResizeObserver(() => {
      if (Math.abs(svg.clientWidth - width) < 2) return;
      width = svg.clientWidth;
      setLayoutVersion((version) => version + 1);
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const svg = root.ownerSVGElement;
    let disposed = false;
    let frame;
    let teardown = () => {};

    import("matter-js").then(({ default: Matter }) => {
      if (disposed) return;
      const { Engine, Bodies, Body, Composite, Query, Sleeping } = Matter;
      const paths = [...svg.querySelectorAll("#footer-mark-shape path")];
      const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
      engine.gravity.y = 0.85;
      const pills = [];
      const walls = [];
      const svgBounds = svg.getBoundingClientRect();
      const frameBounds = svg.parentElement.getBoundingClientRect();
      // Align the floor with the actual crop edge, without a padding/safety
      // inset that would leave the settled pills visibly floating above it.
      const visibleBottom = Math.min(23.3958 / SCALE, (frameBounds.bottom - svgBounds.top) / svgBounds.width * WIDTH);
      const fontSize = Math.min(27, Math.max(13, 13000 / svg.clientWidth));
      const height = fontSize + 20;
      const count = svg.clientWidth < 600 ? 22 : 56;
      const point = svg.createSVGPoint();
      const inside = (x, y) => {
        point.x = x * SCALE;
        point.y = y * SCALE;
        return y < visibleBottom - 5 && paths.some((path) => path.isPointInFill(point));
      };

      // Trace both real SVG contours into overlapping static wall segments.
      // This includes the concave notches and the detached square, not a box mask.
      paths.forEach((path) => {
        const length = path.getTotalLength();
        const segments = Math.ceil(length / (7 * SCALE));
        for (let i = 0; i < segments; i++) {
          const a = path.getPointAtLength(length * i / segments);
          const b = path.getPointAtLength(length * (i + 1) / segments);
          const dx = (b.x - a.x) / SCALE;
          const dy = (b.y - a.y) / SCALE;
          walls.push(Bodies.rectangle((a.x + b.x) / (2 * SCALE), (a.y + b.y) / (2 * SCALE), Math.hypot(dx, dy) + 3, 8, { isStatic: true, angle: Math.atan2(dy, dx), friction: 0.55 }));
        }
      });
      // The artwork is intentionally cropped; keep settled pills in its visible part.
      walls.push(Bodies.rectangle(WIDTH / 2, visibleBottom + 10, WIDTH + 40, 20, { isStatic: true, friction: 0.65 }));
      Composite.add(engine.world, walls);

      const element = (tag, attributes, parent) => {
        const node = document.createElementNS(NS, tag);
        Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
        parent.appendChild(node);
        return node;
      };
      const measure = document.createElement("canvas").getContext("2d");
      measure.font = `${fontSize}px ${getComputedStyle(svg).fontFamily}`;
      let spawned = 0;
      const spawn = () => {
        const label = ROLES[spawned % ROLES.length];
        const width = measure.measureText(label).width + 32;
        // Try each upper lobe and the left shoulder. Reject positions intersecting
        // either the outline or an existing pill, so nothing starts interpenetrating.
        const lanes = [[92, 58], [406, 65], [850, 70], [140, 315]];
        for (let attempt = 0; attempt < 36; attempt++) {
          const [laneX, laneY] = lanes[(spawned + attempt) % lanes.length];
          const x = laneX + (Math.random() - 0.5) * 65;
          const y = laneY + Math.random() * 95;
          const marginX = width / 2 + 7;
          const marginY = height / 2 + 7;
          if (![-1, 0, 1].every((sx) => [-1, 0, 1].every((sy) => inside(x + sx * marginX, y + sy * marginY)))) continue;
          const body = Bodies.rectangle(x, y, width, height, { chamfer: { radius: height / 2 - 1 }, restitution: 0.28, friction: 0.55, frictionStatic: 0.8, frictionAir: 0.012, sleepThreshold: 80 });
          if (Query.collides(body, [...walls, ...pills.map((pill) => pill.body)]).length) continue;
          Composite.add(engine.world, body);
          Body.setVelocity(body, { x: (Math.random() - 0.5) * 1.8, y: 0.3 });
          Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.035);
          const group = element("g", { class: `profession-pill${spawned % 5 === 0 ? " profession-pill--accent" : ""}` }, root);
          element("rect", { x: -width / 2, y: -height / 2, width, height, rx: height / 2 }, group);
          const text = element("text", { "text-anchor": "middle", "dominant-baseline": "central", "font-size": fontSize, y: -0.5 }, group);
          text.textContent = label;
          pills.push({ body, group, lastRepelled: -Infinity });
          spawned++;
          return;
        }
      };
      const draw = () => pills.forEach(({ body, group }) => group.setAttribute("transform", `translate(${body.position.x} ${body.position.y}) rotate(${body.angle * 180 / Math.PI})`));
      let elapsed = 0;
      let nextSpawn = 0;
      const step = () => {
        elapsed += 1000 / 120;
        if (spawned < count && elapsed >= nextSpawn) {
          spawn();
          nextSpawn = elapsed + 110;
        }
        Engine.update(engine, 1000 / 120);
      };
      let previous = 0;
      let accumulator = 0;
      let inView = true;
      const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; previous = 0; });
      observer.observe(svg);
      const tick = (now) => {
        frame = 0;
        if (disposed) return;
        if (inView && !document.hidden) {
          accumulator += previous ? Math.min(now - previous, 40) : 1000 / 60;
          while (accumulator >= 1000 / 120) { step(); accumulator -= 1000 / 120; }
          draw();
          if (spawned === count && pills.every(({ body }) => body.isSleeping)) return;
        }
        previous = now;
        frame = requestAnimationFrame(tick);
      };
      let lastPointer = null;
      const repel = (event) => {
        if (reducedMotion || event.pointerType !== "mouse" || document.hidden || !inView) return;
        const matrix = root.getScreenCTM();
        if (!matrix) return;
        const position = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
        const now = performance.now();
        const speed = lastPointer
          ? Math.hypot(position.x - lastPointer.x, position.y - lastPointer.y) / Math.max(16, now - lastPointer.time)
          : 0;
        lastPointer = { x: position.x, y: position.y, time: now };
        let disturbed = false;
        const radius = 110;
        pills.forEach((pill) => {
          const { body } = pill;
          const dx = body.position.x - position.x;
          const dy = body.position.y - position.y;
          const distance = Math.hypot(dx, dy);
          if (distance >= radius || now - pill.lastRepelled < 180) return;
          const strength = (1 - distance / radius) * Math.min(1.5, 0.8 + speed * 0.3);
          const directionX = distance > 1 ? dx / distance : 0;
          // A radial shove plus upward lift makes a sweep toss the pile into
          // the air. Bounded impulses preserve collision stability at the walls.
          Sleeping.set(body, false);
          Body.setVelocity(body, {
            x: Math.max(-13, Math.min(13, body.velocity.x + directionX * strength * 11)),
            y: Math.max(-17, Math.min(body.velocity.y, 0) - strength * (11 + Math.max(0, -dy / Math.max(distance, 1)) * 5)),
          });
          Body.setAngularVelocity(body, Math.max(-0.12, Math.min(0.12, body.angularVelocity + directionX * strength * 0.055)));
          pill.lastRepelled = now;
          disturbed = true;
        });
        // Settled simulations stop rendering; interaction wakes them back up.
        if (disturbed && !frame) {
          previous = 0;
          accumulator = 0;
          frame = requestAnimationFrame(tick);
        }
      };
      const clearPointer = () => { lastPointer = null; };
      svg.addEventListener("pointermove", repel, { passive: true });
      svg.addEventListener("pointerleave", clearPointer);
      if (reducedMotion) {
        // Settle offscreen without displaying movement.
        for (let i = 0; i < 2000; i++) step();
        draw();
      } else frame = requestAnimationFrame(tick);
      teardown = () => {
        svg.removeEventListener("pointermove", repel);
        svg.removeEventListener("pointerleave", clearPointer);
        observer.disconnect();
        Composite.clear(engine.world, false);
        Engine.clear(engine);
        root.replaceChildren();
      };
    });
    return () => { disposed = true; cancelAnimationFrame(frame); teardown(); };
  }, [run, layoutVersion]);

  return <g clipPath="url(#footer-professions-clip)"><g ref={rootRef} className="profession-physics" transform={`scale(${SCALE})`} /></g>;
}
