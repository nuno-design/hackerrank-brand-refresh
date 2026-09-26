// Analytic optical rendering: rays travel through solid glass, including the
// panes behind it. This avoids the missing layers in screen-space transmission.
export const glassFragmentShader = /* glsl */ `
precision highp float;
uniform vec2 resolution;
uniform vec2 pixelSize;
uniform float rotation;
uniform float dark;
uniform float splitLayout;
// Fixed pane transforms and dye concentrations are computed once on the CPU.
uniform vec3 paneData[18];
varying vec2 vUv;
const int COUNT=18;
const vec3 HALF=vec3(.80,1.70,.075);
const float RADIUS=5.10;
const float BEVEL=.025;
const vec3 ABSORPTION=vec3(14.0,1.2,5.0);
float tintWeight(int pane){return paneData[pane].z;}
// Dye concentration fades vertically through the solid glass: almost clear
// at the top, emerald at the base. Sample along each optical segment so the
// same gradient is visible in transmission, reflections, and cast shadows.
float tintGradient(float height){
 float y=clamp((height-.025)/3.4,0.0,1.0);
 return mix(1.65,.025,smoothstep(0.0,1.0,y));
}
float segmentTint(float startY,float endY){
 return (tintGradient(mix(startY,endY,.1127))*5.0
       + tintGradient(mix(startY,endY,.5))*8.0
       + tintGradient(mix(startY,endY,.8873))*5.0)/18.0;
}
mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
void localRay(vec3 ro,vec3 rd,int i,out vec3 o,out vec3 d){
 vec2 radial=paneData[i].xy;
 mat2 inverseTurn=mat2(radial.y,radial.x,-radial.x,radial.y);
 o=ro-vec3(radial.x*RADIUS,1.725,radial.y*RADIUS);
 o.xz=inverseTurn*o.xz;d=rd;d.xz=inverseTurn*d.xz;
}
vec2 slab(vec3 o,vec3 d){
 vec3 inv=1.0/(d+vec3(1e-8));
 vec3 a=(-HALF-o)*inv,b=(HALF-o)*inv;
 vec3 lo=min(a,b),hi=max(a,b);
 return vec2(max(max(lo.x,lo.y),lo.z),min(min(hi.x,hi.y),hi.z));
}
// Clip against a closed, beveled solid. The old seven-step distance march
// could report a hit before reaching an edge, causing sparkling false normals.
void clipPlane(vec3 o,vec3 d,vec3 normal,float limit,inout vec2 interval){
 float origin=dot(o,normal)-limit, direction=dot(d,normal);
 if(abs(direction)<1e-7){if(origin>0.0)interval=vec2(1.0,-1.0);return;}
 float t=-origin/direction;
 if(direction<0.0)interval.x=max(interval.x,t);
 else interval.y=min(interval.y,t);
}
vec2 beveledSlab(vec3 o,vec3 d,vec2 h){
 float edge=BEVEL*(2.0-sqrt(2.0));
 float corner=BEVEL*(3.0-sqrt(3.0));
 for(int x=0;x<2;x++)for(int y=0;y<2;y++){
  float a=float(x)*2.0-1.0,b=float(y)*2.0-1.0;
  clipPlane(o,d,vec3(a,b,0),HALF.x+HALF.y-edge,h);
  clipPlane(o,d,vec3(a,0,b),HALF.x+HALF.z-edge,h);
  clipPlane(o,d,vec3(0,a,b),HALF.y+HALF.z-edge,h);
  for(int z=0;z<2;z++)clipPlane(o,d,vec3(a,b,float(z)*2.0-1.0),HALF.x+HALF.y+HALF.z-corner,h);
 }
 return h;
}
vec3 normalAt(vec3 p){
 vec3 q=max(abs(p)-(HALF-BEVEL),0.0);
 return normalize(sign(p)*q);
}
vec3 rayOrigin(vec3 point,vec3 normal,vec3 direction){
 // Offset across the interface, rather than along a nearly tangent ray.
 return point+normal*(dot(normal,direction)>0.0?.0004:-.0004);
}
// A conservative box contains every pane and bevel. Rays outside it cannot
// hit glass, so avoid all 18 detailed pane tests for those rays.
bool missesGlassBounds(vec3 ro,vec3 rd){
 vec3 inv=1.0/(rd+vec3(1e-8));
 vec3 a=(vec3(-6.0,0.0,-6.0)-ro)*inv;
 vec3 b=(vec3(6.0,3.45,6.0)-ro)*inv;
 vec3 lo=min(a,b),hi=max(a,b);
 return min(min(hi.x,hi.y),hi.z)<max(max(max(lo.x,lo.y),lo.z),0.0);
}
bool hitGlass(vec3 ro,vec3 rd,out float t,out vec3 n,out bool inside,out int pane){
 t=1e4;pane=-1;vec3 bestO=vec3(0),bestD=vec3(0);
 if(missesGlassBounds(ro,rd))return false;
 for(int i=0;i<COUNT;i++){
  vec3 o,d;localRay(ro,rd,i,o,d);vec2 h=slab(o,d);
  if(h.y<=max(h.x,0.0)||h.x>=t)continue;
  h=beveledSlab(o,d,h);
  if(h.y<=max(h.x,0.0))continue;
  bool inPane=h.x<0.0;
  float candidate=inPane?h.y:h.x;
  if(candidate>.00001&&candidate<t){t=candidate;pane=i;bestO=o;bestD=d;inside=inPane;}
 }
 if(pane<0)return false;
 n=normalAt(bestO+bestD*t);
 vec2 radial=paneData[pane].xy;
 n.xz=mat2(radial.y,-radial.x,radial.x,radial.y)*n.xz;
 return true;
}
vec3 studio(vec3 d){
 d.xz=turn(rotation)*d.xz;
 vec3 base=mix(vec3(.50,.57,.53),vec3(.99),smoothstep(-.2,.65,d.y));
 // Real directional softboxes: their reflections follow the surface normals.
 float window=pow(max(dot(d,normalize(vec3(-.7,.65,.8))),0.0),14.0);
 float strip=pow(max(dot(d,normalize(vec3(.9,.35,.25))),0.0),90.0);
 float flag=pow(max(dot(d,normalize(vec3(.3,.1,-1.0))),0.0),10.0);
 float sheet=(1.0-smoothstep(.32,.40,abs(d.x/max(abs(d.z),.01)+.35)))*smoothstep(-.3,.1,d.y)*smoothstep(.0,.2,d.z);
 return mix(base+window*1.4+strip*2.2+sheet*2.4-flag*.65,base*.25+window*1.8+strip*2.0+sheet*1.8,dark);
}
vec3 shadow(vec3 p,vec3 light){
 vec3 transmission=vec3(1);
 if(missesGlassBounds(p+vec3(0,.005,0),light))return transmission;
 for(int i=0;i<COUNT;i++){
  vec3 o,d;localRay(p+vec3(0,.005,0),light,i,o,d);vec2 h=slab(o,d);
  float distance=max(0.0,h.y-max(h.x,0.0));
  // A missed pane contributes exactly 1: skip its tint integration and exp.
  if(distance<=0.0)continue;
  transmission*=exp(-ABSORPTION*distance*.7*tintWeight(i)*segmentTint(p.y+max(h.x,0.0)*light.y,p.y+h.y*light.y));
 }
 return transmission;
}
vec3 ground(vec3 p){
 vec3 l=normalize(vec3(.85,1.3,-.65));l.xz=turn(-rotation)*l.xz;
 vec3 light=vec3(0);
 for(int s=0;s<5;s++){
  vec3 offset=vec3(float(s-2)*.065,0,float(s-2)*.045);
  light+=shadow(p,normalize(l+offset))/5.0;
 }
 float contact=0.0;
 for(int i=0;i<COUNT;i++){
  vec3 o,d;localRay(p,vec3(0,1,0),i,o,d);
  vec2 distance=max(abs(o.xz)-HALF.xz,0.0);
  contact+=exp(-length(distance)*13.0)*.08;
 }
 vec3 white=vec3(1.0);
 return mix(white*(.42+.58*light)*(1.0-min(contact,.22)),vec3(.018,.024,.022)*(.5+.5*light),dark);
}
// Secondary rays provide reflections of neighboring panes and the white set.
vec3 reflectionScene(vec3 ro,vec3 rd){
 vec3 weight=vec3(1);
 for(int j=0;j<6;j++){
  float t;vec3 n;bool inside;int pane;
  bool hit=hitGlass(ro,rd,t,n,inside,pane);
  float floorT=rd.y<-.0001?-ro.y/rd.y:1e5;
  if(floorT>0.0&&(!hit||floorT<t))return weight*mix(vec3(1.0),vec3(.025),dark);
  if(!hit)return weight*studio(rd);
  vec3 point=ro+rd*t;
  if(inside)weight*=exp(-ABSORPTION*t*tintWeight(pane)*segmentTint(ro.y,point.y));
  vec3 nr=inside?-n:n;
  vec3 next=refract(rd,nr,inside?1.48:1.0/1.48);
  rd=dot(next,next)<.01?reflect(rd,nr):normalize(next);
  ro=rayOrigin(point,n,rd);
 }
 return weight*studio(rd);
}
vec3 trace(vec3 ro,vec3 rd){
 vec3 throughput=vec3(1),radiance=vec3(0);
 for(int bounce=0;bounce<14;bounce++){
  float t;vec3 n;bool inside;int pane;
  bool hit=hitGlass(ro,rd,t,n,inside,pane);
  float floorT=rd.y<-.00001?-ro.y/rd.y:1e5;
  if(floorT>0.0&&(!hit||floorT<t)){
   vec3 p=ro+rd*floorT;
   vec3 base=ground(p);
   vec3 reflection=reflectionScene(p+vec3(0,.002,0),reflect(rd,vec3(0,1,0)));
   radiance+=throughput*mix(base,reflection,.11*exp(-max(length(p.xz)-5.2,0.0)*.8));return radiance;
  }
  if(!hit){return radiance+throughput*studio(rd);}
  vec3 p=ro+rd*t;
  if(inside)throughput*=exp(-ABSORPTION*t*tintWeight(pane)*segmentTint(ro.y,p.y));
  vec3 facing=inside?-n:n;
  float cosine=clamp(dot(-rd,facing),0.0,1.0);
  float fresnel=.04+.96*pow(1.0-cosine,5.0);
  vec3 reflected=reflect(rd,facing);
  vec3 refracted=refract(rd,facing,inside?1.48:1.0/1.48);
  if(dot(refracted,refracted)<.01){rd=reflected;ro=rayOrigin(p,n,rd);continue;}
  radiance+=throughput*fresnel*reflectionScene(rayOrigin(p,n,reflected),reflected);
  throughput*=1.0-fresnel;
  rd=normalize(refracted);ro=rayOrigin(p,n,rd);
 }
 return radiance+throughput*studio(rd);
}
vec3 sampleScene(vec2 uv){
 float aspect=resolution.x/resolution.y;
 vec3 camera=vec3(8.0,6.4,15.0),target=vec3(0,1.65,0);
 vec3 forward=normalize(target-camera),right=normalize(cross(forward,vec3(0,1,0))),up=cross(right,forward);
 // Fit the ring's outer radius to the container width at every breakpoint.
 float size=mix(5.3,3.6,splitLayout)/aspect;
 vec3 ro=camera+right*(uv.x*size*aspect-2.5*splitLayout)+up*uv.y*size;
 vec3 rd=forward;ro.xz=turn(-rotation)*ro.xz;rd.xz=turn(-rotation)*rd.xz;
 return min(trace(ro,rd),vec3(1.0));
}
void main(){
 vec2 uv=vUv*2.0-1.0;
 vec3 center=sampleScene(uv);
 // Resolve fine bevels with actual subpixel rays. A fixed sampling pattern
 // stays attached to each pixel; no random jitter or trailing frame history.
 vec3 contrast=fwidth(center);
 float edge=smoothstep(.018,.065,max(contrast.r,max(contrast.g,contrast.b)));
 vec3 color=center;
 if(edge>0.0){
  vec2 stepSize=pixelSize*.5;
  vec3 samples=sampleScene(uv+stepSize*vec2(-1.0,-1.0))
              +sampleScene(uv+stepSize*vec2(1.0,-1.0))
              +sampleScene(uv+stepSize*vec2(-1.0,1.0))
              +sampleScene(uv+stepSize*vec2(1.0,1.0));
  color=mix(center,samples*.25,edge);
 }
 gl_FragColor=vec4(color,1.0);
 #include <colorspace_fragment>
}
`;
