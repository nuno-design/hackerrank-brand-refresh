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
    renderer.toneMapping = THREE.NoToneMapping;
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
    const panelWidth = 2.12, panelHeight = 5.5, radius = 7.3, count = 18;
    const geometry = new RoundedBoxGeometry(panelWidth, panelHeight, 0.16, 5, 0.045);
    // Alpha layering makes the panels behind each pane visible. A single
    // transmission pass would omit other glass panes from the refraction buffer.
    const face = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
      uniforms: { tint: { value: new THREE.Color('#00b751') }, density: {value: 0.16} },
      vertexShader: `varying vec3 vNormal; varying vec3 vView;
        void main(){vec4 p=modelViewMatrix*vec4(position,1.0);vView=-p.xyz;vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec3 vNormal; varying vec3 vView; uniform vec3 tint; uniform float density;
        void main(){
          vec3 n=normalize(vNormal);vec3 v=normalize(vView);if(!gl_FrontFacing)n=-n;
          float fresnel=pow(1.0-abs(dot(n,v)),3.0);
          vec3 r=reflect(-v,n);
          float softbox=pow(max(0.0,dot(r,normalize(vec3(-0.6,0.8,1.0)))),28.0);
          float strip=pow(max(0.0,dot(r,normalize(vec3(0.85,0.15,1.0)))),100.0);
          float shine=clamp(softbox*0.8+strip*0.9,0.0,1.0);
          vec3 color=mix(tint,vec3(1.0),shine);
          gl_FragColor=vec4(color,clamp(density+fresnel*0.48+shine*0.55,0.0,0.85));
          #include <colorspace_fragment>
        }`,
    });
    const edge = new THREE.MeshPhysicalMaterial({
      color: '#008f40', transparent: true, opacity: 0.95, depthWrite: false,
      roughness: 0.12, metalness: 0.08, clearcoat: 1, envMapIntensity: 1.25,
    });
    const railVertical = new RoundedBoxGeometry(0.032, panelHeight - 0.05, 0.17, 2, 0.012);
    const railHorizontal = new RoundedBoxGeometry(panelWidth - 0.05, 0.032, 0.17, 2, 0.012);
    const railMaterial = new THREE.MeshPhysicalMaterial({ color: '#009e48', metalness: 0.65, roughness: 0.13, clearcoat: 1, envMapIntensity: 1.3, transparent:true, opacity:0.75 });
    const panels = [];
    for (let i=0; i<count; i++) {
      const angle = i/count*Math.PI*2;
      const panel = new THREE.Mesh(geometry, [edge,edge,edge,edge,face,face]);
      panel.position.set(Math.sin(angle)*radius, panelHeight/2+0.025, Math.cos(angle)*radius);
      panel.rotation.y = angle; ring.add(panel); panels.push(panel);
      for (const sign of [-1,1]) {
        const v = new THREE.Mesh(railVertical,railMaterial);v.position.x=sign*(panelWidth/2-0.02);panel.add(v);
        const h = new THREE.Mesh(railHorizontal,railMaterial);h.position.y=sign*(panelHeight/2-0.02);panel.add(h);
      }
    }
    const floorGeometry = new THREE.PlaneGeometry(200,200);
    const floorMaterial = new THREE.MeshBasicMaterial({color:'#f1f1ef',toneMapped:false});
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
    let raf=0,previous=0,visible=false;
    const draw=()=>{projectShadows();renderer.render(scene,camera);};
    const tick=time=>{
      if(previous && !pauseRef.current)ring.rotation.y+=Math.min((time-previous)/1000,0.05)*0.035;
      previous=time;draw();raf=requestAnimationFrame(tick);
    };
    const playback=()=>{cancelAnimationFrame(raf);previous=0;if(visible&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(tick);else draw();};
    const resize=()=>{
      const {width,height}=host.getBoundingClientRect(); if(!width||!height)return;
      const halfHeight=width<680?4.6:3.9;
      camera.left=-halfHeight*width/height;camera.right=-camera.left;camera.top=halfHeight;camera.bottom=-halfHeight;
      // Offset the cylinder so the near arc sweeps across the frame like the reference.
      camera.position.set(2,8.5,18);camera.lookAt(-5.2,2.2,0);
      camera.updateProjectionMatrix();renderer.setSize(width,height);draw();
    };
    const theme=()=>{
      const dark=document.documentElement.dataset.theme==='dark';
      floorMaterial.color.set(dark?'#0c0e13':'#f1f1ef');scene.background=floorMaterial.color.clone();
      face.uniforms.density.value=dark?0.22:0.16;shadowMaterial.uniforms.strength.value=dark?0.06:0.15;draw();
    };
    const observer=new ResizeObserver(resize);observer.observe(host);
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback();});intersection.observe(host);
    const themeObserver=new MutationObserver(theme);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    motion.addEventListener('change',playback);document.addEventListener('visibilitychange',playback);
    const contextLost=e=>{e.preventDefault();cancelAnimationFrame(raf);setReady(false);};renderer.domElement.addEventListener('webglcontextlost',contextLost);
    resize();theme();setReady(true);
    return()=>{
      cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();themeObserver.disconnect();
      motion.removeEventListener('change',playback);document.removeEventListener('visibilitychange',playback);
      renderer.domElement.removeEventListener('webglcontextlost',contextLost);
      geometry.dispose();railVertical.dispose();railHorizontal.dispose();railMaterial.dispose();face.dispose();edge.dispose();floorGeometry.dispose();floorMaterial.dispose();
      shadows.forEach(s=>s.geometry.dispose());shadowMaterial.dispose();environment.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    };
  },[]);
  return <div className="glass-wall"><div className="glass-wall-scene" style={{opacity:ready?1:0}} ref={hostRef} role="img" aria-label="A slowly rotating wall of polished emerald glass panels" />{ready&&<button type="button" aria-pressed={paused} onClick={()=>{pauseRef.current=!paused;setPaused(!paused);}}>{paused?'Play animation':'Pause animation'}</button>}</div>;
}
