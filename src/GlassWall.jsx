import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export default function GlassWall() {
  const hostRef = useRef(null);
  const pauseRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const host = hostRef.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-9, 9, 5, -5, 0.1, 100);
    camera.position.set(10, 8, 18); camera.lookAt(3, 2.1, 0);

    // Large photographic softboxes, rather than a room full of tiny reflections.
    const studio = new THREE.Scene(); studio.background = new THREE.Color('#b7c4be');
    const softboxGeometry = new THREE.PlaneGeometry(1, 1);
    const softboxMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 5, 5), side: THREE.DoubleSide });
    for (const [x,y,z,w,h] of [[-8,8,6,4,14],[5,10,-4,10,5],[9,3,8,1.5,12]]) {
      const box = new THREE.Mesh(softboxGeometry, softboxMaterial); box.position.set(x,y,z); box.scale.set(w,h,1); box.lookAt(0,2,0); studio.add(box);
    }
    const pmrem = new THREE.PMREMGenerator(renderer);
    const environment = pmrem.fromScene(studio, 0.025);
    scene.environment = environment.texture;
    pmrem.dispose(); softboxGeometry.dispose(); softboxMaterial.dispose();

    const ring = new THREE.Group(); ring.rotation.y = 0.15; scene.add(ring);
    const panelWidth = 1.78, panelHeight = 5.5, radius = 7.3, count = 22;
    const geometry = new RoundedBoxGeometry(panelWidth, panelHeight, 0.16, 5, 0.045);
    // Alpha layering makes the panels behind each pane visible. A single
    // transmission pass would omit other glass panes from the refraction buffer.
    const face = new THREE.MeshPhysicalMaterial({
      color: '#53d78f', transparent: true, opacity: 0.18, depthWrite: false,
      roughness: 0.075, metalness: 0, ior: 1.5,
      clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.8,
      side: THREE.DoubleSide,
    });
    const edge = new THREE.MeshPhysicalMaterial({
      color: '#008f40', transparent: true, opacity: 0.73, depthWrite: false,
      roughness: 0.12, metalness: 0.08, clearcoat: 1, envMapIntensity: 1.25,
    });
    const panels = [];
    for (let i=0; i<count; i++) {
      const angle = i/count*Math.PI*2;
      const panel = new THREE.Mesh(geometry, [edge,edge,edge,edge,face,face]);
      panel.position.set(Math.sin(angle)*radius, panelHeight/2+0.025, Math.cos(angle)*radius);
      panel.rotation.y = angle; ring.add(panel); panels.push(panel);
    }
    const floorGeometry = new THREE.PlaneGeometry(200,200);
    const floorMaterial = new THREE.MeshBasicMaterial({color:'#f1f1ef'});
    const floor = new THREE.Mesh(floorGeometry,floorMaterial); floor.rotation.x=-Math.PI/2; scene.add(floor);
    scene.add(new THREE.HemisphereLight(0xffffff,0x719a80,1.4));
    const key=new THREE.DirectionalLight(0xffffff,2.2); key.position.set(-6,10,5); scene.add(key);

    // Project each pane onto the floor with one consistent light direction.
    const shadowMaterial = new THREE.ShaderMaterial({ transparent:true, depthWrite:false, side:THREE.DoubleSide,
      uniforms:{ tint:{value:new THREE.Color('#00944b')}, strength:{value:0.15} },
      vertexShader:'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:'varying vec2 vUv; uniform vec3 tint; uniform float strength; void main(){float edge=smoothstep(0.0,0.1,vUv.x)*smoothstep(0.0,0.1,1.0-vUv.x);float lengthFade=smoothstep(0.0,0.06,vUv.y)*(1.0-smoothstep(0.45,1.0,vUv.y));gl_FragColor=vec4(tint,edge*lengthFade*strength);}',
    });
    const shadows=panels.map(()=>{
      const g=new THREE.PlaneGeometry(1,1); const mesh=new THREE.Mesh(g,shadowMaterial); mesh.frustumCulled=false; scene.add(mesh); return mesh;
    });
    const left=new THREE.Vector3(),right=new THREE.Vector3();
    function projectShadows(){
      ring.updateMatrixWorld(true);
      panels.forEach((panel,i)=>{
        left.set(-panelWidth/2,-panelHeight/2,0).applyMatrix4(panel.matrixWorld);
        right.set(panelWidth/2,-panelHeight/2,0).applyMatrix4(panel.matrixWorld);
        const p=shadows[i].geometry.attributes.position;
        p.setXYZ(0,left.x+3.8,0.014,left.z-4.4); p.setXYZ(1,right.x+3.8,0.014,right.z-4.4);
        p.setXYZ(2,left.x,0.014,left.z); p.setXYZ(3,right.x,0.014,right.z); p.needsUpdate=true;
      });
    }
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let raf=0,previous=0,visible=false,disposed=false;
    const draw=()=>{projectShadows();renderer.render(scene,camera);};
    const tick=time=>{
      if(previous && !pauseRef.current)ring.rotation.y+=Math.min((time-previous)/1000,0.05)*0.035;
      previous=time;draw();raf=requestAnimationFrame(tick);
    };
    const playback=()=>{cancelAnimationFrame(raf);previous=0;if(visible&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(tick);else draw();};
    const resize=()=>{
      const {width,height}=host.getBoundingClientRect(); if(!width||!height)return;
      const halfHeight=width<680?5.6:4.5;
      camera.left=-halfHeight*width/height;camera.right=-camera.left;camera.top=halfHeight;camera.bottom=-halfHeight;
      // Offset the cylinder so the near arc sweeps across the frame like the reference.
      camera.position.set(11,8.5,18);camera.lookAt(width<680?3.2:4.2,2.2,0);
      camera.updateProjectionMatrix();renderer.setSize(width,height);draw();
    };
    const theme=()=>{
      const dark=document.documentElement.dataset.theme==='dark';
      floorMaterial.color.set(dark?'#0c0e13':'#f1f1ef');scene.background=floorMaterial.color.clone();
      face.opacity=dark?0.25:0.18;shadowMaterial.uniforms.strength.value=dark?0.06:0.15;draw();
    };
    const observer=new ResizeObserver(resize);observer.observe(host);
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback();});intersection.observe(host);
    const themeObserver=new MutationObserver(theme);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    motion.addEventListener('change',playback);document.addEventListener('visibilitychange',playback);
    const contextLost=e=>{e.preventDefault();cancelAnimationFrame(raf);setReady(false);};renderer.domElement.addEventListener('webglcontextlost',contextLost);
    resize();theme();setReady(true);
    return()=>{
      disposed=true;cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();themeObserver.disconnect();
      motion.removeEventListener('change',playback);document.removeEventListener('visibilitychange',playback);
      renderer.domElement.removeEventListener('webglcontextlost',contextLost);
      geometry.dispose();face.dispose();edge.dispose();floorGeometry.dispose();floorMaterial.dispose();
      shadows.forEach(s=>s.geometry.dispose());shadowMaterial.dispose();environment.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    };
  },[]);
  return <div className="glass-wall"><div className="glass-wall-scene" style={{opacity:ready?1:0}} ref={hostRef} role="img" aria-label="A slowly rotating wall of polished emerald glass panels" />{ready&&<button type="button" aria-pressed={paused} onClick={()=>{pauseRef.current=!paused;setPaused(!paused);}}>{paused?'Play animation':'Pause animation'}</button>}</div>;
}
