// ITZRICK XP — procedural dune sea, distant mesas, dust ribbons, and shader-driven sand drift.
import * as THREE from 'three';

// ------------------------------------------------------------------ util
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Three's ACES fit, in JS, so unlit colours (sky, clouds) can be authored in display sRGB.
function acesJS(r, g, b, exposure) {
  const e = exposure / 0.6; r *= e; g *= e; b *= e;
  const i0 = 0.59719 * r + 0.35458 * g + 0.04823 * b;
  const i1 = 0.07600 * r + 0.90834 * g + 0.01566 * b;
  const i2 = 0.02840 * r + 0.13383 * g + 0.83777 * b;
  const f = (v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081);
  const a0 = f(i0), a1 = f(i1), a2 = f(i2);
  const cl = (v) => Math.min(1, Math.max(0, v));
  return [cl(1.60475 * a0 - 0.53108 * a1 - 0.07367 * a2), cl(-0.10208 * a0 + 1.10813 * a1 - 0.00605 * a2), cl(-0.00327 * a0 - 0.07276 * a1 + 1.07602 * a2)];
}
// display sRGB hex -> scene-linear colour that lands on that hex after ACES
export function preTone(hex, exposure = 1) {
  const t = new THREE.Color(hex); // linear
  const target = [t.r, t.g, t.b];
  let x = [...target].map((v) => Math.max(v, 1e-4));
  for (let it = 0; it < 80; it++) {
    const y = acesJS(x[0], x[1], x[2], exposure);
    for (let k = 0; k < 3; k++) x[k] = Math.max(1e-5, x[k] * Math.pow(Math.max(target[k], 1e-5) / Math.max(y[k], 1e-5), 0.7));
  }
  return new THREE.Color(x[0], x[1], x[2]);
}

// ------------------------------------------------------------------ dune terrain height
export const GROUND0=-262;
export function groundY(x,z){
 const d=-z;
 // Three broad dune ranks: steep lee faces, longer windward climbs, and crests that bend across the frame.
 const m=smooth(-1200,4200,d),f=smooth(6500,20500,d);
 const phase=d*0.00066+x*0.00007+0.95*Math.sin(x*0.00012+d*0.000027)+0.22*Math.sin(d*0.00017+x*0.000065);
 const u=((phase/(Math.PI*2))%1+1)%1;
 const h=u<0.70?Math.pow(u/0.70,0.80):Math.pow(Math.max(0,(1-u)/0.30),0.44);
 const base=GROUND0+m*180+f*180;
 const lateral=0.86+0.24*Math.sin(x*0.00016+d*0.00009)+0.10*Math.sin(x*0.00037-d*0.00007);
 const amp=(600+350*m+750*f)*lateral;
 return base+amp*h+(4*Math.sin(x*0.0018+d*0.0024)+2*Math.sin(x*0.0041-d*0.0017))*m;
}

// ------------------------------------------------------------------ dusty sky, sun and two distant moons
export function makeSky(exposure){
 const mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{uTop:{value:preTone('#e7c39b',exposure)},uMid:{value:preTone('#efd4aa',exposure)},uLow:{value:preTone('#f7e0b5',exposure)},uHor:{value:preTone('#ffe3b1',exposure)},uGround:{value:preTone('#c59a72',exposure)},uSun:{value:new THREE.Vector3(-0.25,0.28,-0.93).normalize()},uMoonA:{value:new THREE.Vector3(-0.53,0.24,-0.81).normalize()},uMoonB:{value:new THREE.Vector3(0.46,0.18,-0.87).normalize()},uMoonColor:{value:preTone('#e4e9ef',exposure)},uMoonOpacity:{value:0.48},uTime:{value:0},uShimmer:{value:1}},
  vertexShader:['varying vec3 vDir;','void main(){vDir=normalize((modelMatrix*vec4(position,1.0)).xyz-cameraPosition);vec4 p=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);gl_Position=p.xyww;}'].join('\n'),
  fragmentShader:[
   'uniform vec3 uTop,uMid,uLow,uHor,uGround,uSun,uMoonA,uMoonB,uMoonColor;uniform float uMoonOpacity,uTime,uShimmer;varying vec3 vDir;',
   'void main(){vec3 d=normalize(vDir);float e=d.y;vec3 c=mix(uHor,uLow,smoothstep(0.0,0.055,e));',
   'c=mix(c,uMid,smoothstep(0.04,0.22,e));c=mix(c,uTop,smoothstep(0.20,0.62,e));c=mix(c,uHor,exp(-abs(e)*17.0)*0.12);float horizon=1.0-smoothstep(0.0,0.24,abs(e));float heat=sin(d.x*51.0+uTime*3.8)*0.018*horizon*uShimmer;c=mix(c,uLow,heat);',
   'float sun=pow(max(0.0,dot(d,uSun)),360.0);float halo=pow(max(0.0,dot(d,uSun)),22.0);c+=vec3(1.0,0.72,0.42)*(sun*1.4+halo*0.08);',
   'float da=dot(d,uMoonA),db=dot(d,uMoonB);float ma=smoothstep(0.9989,0.99972,da);float mb=smoothstep(0.99955,0.99992,db);',
   'if(da>0.9987){vec3 r=normalize(cross(uMoonA,vec3(0.0,1.0,0.0)));vec3 q=normalize(cross(r,uMoonA));vec2 p=vec2(dot(d,r),dot(d,q))/0.045;',
   'float cr=1.0-smoothstep(0.075,0.105,length(p-vec2(-0.28,0.18)));cr+=0.72*(1.0-smoothstep(0.055,0.082,length(p-vec2(0.22,-0.24))));cr+=0.48*(1.0-smoothstep(0.035,0.06,length(p-vec2(0.39,0.33))));',
   'c=mix(c,uMoonColor*(1.0-0.24*min(1.0,cr)),ma*uMoonOpacity);}if(db>0.9994){vec3 r=normalize(cross(uMoonB,vec3(0.0,1.0,0.0)));vec3 q=normalize(cross(r,uMoonB));vec2 p=vec2(dot(d,r),dot(d,q))/0.022;',
   'float cr=1.0-smoothstep(0.08,0.12,length(p-vec2(-0.20,0.12)));cr+=0.65*(1.0-smoothstep(0.05,0.078,length(p-vec2(0.24,-0.20))));c=mix(c,uMoonColor*(0.92-0.22*min(1.0,cr)),mb*uMoonOpacity);}',
   'if(e<0.0)c=mix(uGround,uHor,smoothstep(-0.10,0.0,e));gl_FragColor=vec4(c,1.0);}'
  ].join('\n')});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(60000,40,20),mat);sky.renderOrder=-10;sky.frustumCulled=false;return sky;
}
export function makeEnvScene(){
 const scene=new THREE.Scene(),mat=new THREE.ShaderMaterial({side:THREE.BackSide,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying vec3 vP;void main(){float h=normalize(vP).y;vec3 sky=mix(vec3(0.63,0.40,0.25),vec3(0.35,0.25,0.23),smoothstep(0.0,0.75,h));vec3 sand=mix(vec3(0.22,0.095,0.045),vec3(0.57,0.31,0.15),1.0-smoothstep(-0.55,0.0,h));gl_FragColor=vec4(h>0.0?sky:sand,1.0);}'});
 scene.add(new THREE.Mesh(new THREE.SphereGeometry(100,24,12),mat));return scene;
}

// Soft high dust ribbons, animated in their shader.
export function makeCloud({seed=1,aspect=3.2,haze=0,opacity=0.7,exposure=1}){
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,
  uniforms:{uSeed:{value:seed*0.71},uHaze:{value:haze},uOpacity:{value:opacity},uTime:{value:0},uSun:{value:new THREE.Vector3(-0.55,0.55,0.62).normalize()},uLit:{value:preTone('#f4d3a2',exposure)},uShade:{value:preTone('#b97859',exposure)},uHazeCol:{value:preTone('#e9c391',exposure)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:[
   'varying vec2 vUv;uniform float uSeed,uHaze,uOpacity,uTime;uniform vec3 uSun,uLit,uShade,uHazeCol;',
   'void main(){vec2 p=vUv*2.0-1.0;p.x*=0.72;float drift=fract(uTime*0.003+uSeed*0.137);',
   'float warp=0.08*sin(p.x*5.0+uSeed+uTime*0.07)+0.025*sin(p.x*17.0-uTime*0.11);',
   'float centre=warp+0.04*sin(p.x*2.6+uSeed*2.0);float core=1.0-smoothstep(0.025,0.15,abs(p.y-centre));',
   'float wisps=1.0-smoothstep(0.04,0.22,abs(p.y-centre-0.055*sin(p.x*8.0+drift*6.283)));',
   'float alpha=clamp(core*0.52+wisps*0.20,0.0,0.74)*(1.0-smoothstep(0.35,1.0,abs(p.x)))*uOpacity;if(alpha<0.004)discard;',
   'float lit=clamp(dot(normalize(uSun),vec3(0.0,0.3,1.0))*0.5+0.5,0.0,1.0);',
   'vec3 col=mix(uShade,uLit,lit);col=mix(col,uHazeCol,clamp(uHaze+drift*0.08,0.0,0.65));gl_FragColor=vec4(col,alpha);}'
  ].join('\n')});
 const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2*aspect,2),mat);mesh.frustumCulled=false;return mesh;
}

// ------------------------------------------------------------------ terrain
export function makeTerrain(uniforms){
 const NX=330,NZ=230,xs=42000,z0=1800,zspan=30500,pos=new Float32Array((NX+1)*(NZ+1)*3);let k=0;
 for(let j=0;j<=NZ;j++){const z=z0-zspan*Math.pow(j/NZ,1.62);for(let i=0;i<=NX;i++){const v=i/NX*2-1,x=Math.sign(v)*Math.pow(Math.abs(v),1.48)*xs/2;pos[k++]=x;pos[k++]=groundY(x,z);pos[k++]=z;}}
 const idx=[];for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.94,metalness:0,depthWrite:false});
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vDuneWorld;uniform sampler2D uFootprints;uniform vec4 uFootBounds;uniform float uLite;').replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 fuv=(transformed.xz-uFootBounds.xy)/uFootBounds.zw;float foot=texture2D(uFootprints,clamp(fuv,vec2(0.001),vec2(0.999))).r;transformed.y-=foot*145.0*(1.0-uLite);').replace('#include <fog_vertex>','#include <fog_vertex>\nvDuneWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vDuneWorld;uniform float uTime,uLite,uMotion,uFootTime;uniform vec2 uFootWorld;uniform sampler2D uFootprints;uniform vec4 uFootBounds;uniform vec3 uSandNear,uSandMid,uSandFar,uSandTrough;')
   .replace('#include <color_fragment>',[
    '#include <color_fragment>','{','float dist=length(vDuneWorld-cameraPosition);',
    'float nearFade=1.0-smoothstep(7000.0,15500.0,dist);float farFade=smoothstep(17500.0,33000.0,dist);',
   'float wave=(-vDuneWorld.z)*0.00066+vDuneWorld.x*0.00007+0.95*sin(vDuneWorld.x*0.00012+(-vDuneWorld.z)*0.000027)+0.22*sin((-vDuneWorld.z)*0.00017+vDuneWorld.x*0.000065);',
    'float u=fract(wave/6.2831853);float trough=1.0-smoothstep(0.015,0.13,min(u,1.0-u));',
    'vec2 fuv=(vDuneWorld.xz-uFootBounds.xy)/uFootBounds.zw;float footprint=texture2D(uFootprints,clamp(fuv,vec2(0.001),vec2(0.999))).r;float cursorMark=(1.0-smoothstep(55.0,340.0,length(vDuneWorld.xz-uFootWorld)))*exp(-max(0.0,uTime-uFootTime)/8.0);footprint=max(footprint,cursorMark);',
    'vec3 sand=mix(uSandMid,uSandNear,nearFade);sand=mix(sand,uSandFar,farFade);sand=mix(uSandTrough,sand,trough);float footEdge=smoothstep(0.12,0.74,footprint);sand=mix(sand,mix(uSandTrough,vec3(0.32,0.13,0.075),0.28),footEdge*(1.0-uLite));',
    'float phase=vDuneWorld.x*0.041+vDuneWorld.z*0.018+uTime*0.12;float grit=0.5+0.5*sin(phase);',
    'float glint=pow(max(0.0,grit-0.94),6.0)*(1.0-smoothstep(1800.0,9200.0,dist))*uMotion*(1.0-uLite);',
    'sand*=0.975+0.045*grit;sand+=vec3(0.18,0.075,0.022)*glint;diffuseColor.rgb=sand;','}'
   ].join('\n'))
   .replace('#include <normal_fragment_maps>',[
    '#include <normal_fragment_maps>','{','float dist=length(vDuneWorld-cameraPosition);float fade=1.0-smoothstep(900.0,7800.0,dist);',
    'float phase=vDuneWorld.x*0.052+vDuneWorld.z*0.017+uTime*0.10;float ripple=sin(phase)+0.25*sin(phase*2.08);',
    'vec3 faceWorld=normalize(cross(dFdx(vDuneWorld),dFdy(vDuneWorld)));if(!gl_FrontFacing)faceWorld=-faceWorld;',
    'normal=normalize(mat3(viewMatrix)*faceWorld-vec3(dFdx(ripple),dFdy(ripple),0.0)*0.16*fade*uMotion*(1.0-uLite));','}'
   ].join('\n'));
  sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*0.10;');
 };
 const mesh=new THREE.Mesh(g,mat);mesh.receiveShadow=false;mesh.castShadow=false;mesh.frustumCulled=false;mesh.renderOrder=-8;return mesh;
}

export function makeMesas(){
 const geometry=new THREE.CylinderGeometry(0.52,1,1.25,6,1,false),material=new THREE.MeshStandardMaterial({color:'#925e4d',roughness:1,metalness:0}),mesh=new THREE.InstancedMesh(geometry,material,7);
 const rng=mulberry32(137),matrix=new THREE.Matrix4(),pos=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3();
 for(let i=0;i<7;i++){const side=i%2===0?-1:1,x=side*(3600+rng()*6000),z=-11200-rng()*5200,r=520+rng()*350;pos.set(x,groundY(x,z)+r*0.22,z);q.setFromAxisAngle(new THREE.Vector3(0,1,0),rng()*Math.PI);scale.set(r,r*(0.35+rng()*0.16),r*(0.75+rng()*0.4));matrix.compose(pos,q,scale);mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new THREE.Color(['#a16b50','#885b50','#b17a58'][i%3]));}
 mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=false;mesh.castShadow=false;mesh.frustumCulled=false;mesh.renderOrder=-7;material.depthWrite=false;return mesh;
}

export function makeMarkers(){
 const group=new THREE.Group();group.name='Dune scale markers';
 const stone=new THREE.MeshStandardMaterial({color:'#8e614c',roughness:0.96,metalness:0.04,depthWrite:false});
 const ringGeo=new THREE.TorusGeometry(1,0.055,10,72,Math.PI);
 const ringPos=ringGeo.attributes.position;
 for(let i=0;i<ringPos.count;i++){const x=ringPos.getX(i),y=ringPos.getY(i),a=Math.atan2(y,x),wobble=1+0.026*Math.sin(a*7+0.4)+0.015*Math.sin(a*13+1.2);ringPos.setXYZ(i,x*wobble,y*wobble,ringPos.getZ(i));}
 ringPos.needsUpdate=true;ringGeo.computeVertexNormals();
 const ring=new THREE.Mesh(ringGeo,stone);
 ring.scale.setScalar(2050);ring.position.set(5700,groundY(5700,-24200),-24200);ring.rotation.z=0.08;ring.renderOrder=-7;ring.frustumCulled=false;group.add(ring);
 const makeWall=(x,z,w,h,seed)=>{
  const rng=mulberry32(seed),shape=new THREE.Shape();shape.moveTo(-w*0.5,-120);
  const steps=13;for(let i=0;i<=steps;i++){const xx=-w*0.5+w*i/steps,top=h*(0.56+rng()*0.4);shape.lineTo(xx,top);}
  shape.lineTo(w*0.5,-120);shape.closePath();
  const geo=new THREE.ExtrudeGeometry(shape,{depth:260,bevelEnabled:false,curveSegments:1});geo.translate(0,0,-130);
  const mat=new THREE.MeshStandardMaterial({color:seed%2?'#7c5043':'#9b6650',roughness:1,metalness:0,depthWrite:false});
  const mesh=new THREE.Mesh(geo,mat);mesh.position.set(x,groundY(x,z)+120,z);mesh.renderOrder=-7;mesh.frustumCulled=false;group.add(mesh);
 };
 makeWall(-11600,-27400,5200,1180,91);makeWall(14500,-29200,4400,860,127);
 const craft=new THREE.Group();craft.name='Distant sail glider';
 const hullMat=new THREE.MeshStandardMaterial({color:'#b98b61',roughness:0.68,metalness:0.22,depthWrite:false});
 const darkMat=new THREE.MeshStandardMaterial({color:'#44363a',roughness:0.86,metalness:0.08,depthWrite:false});
 const hull=new THREE.Mesh(new THREE.BoxGeometry(560,105,190),hullMat);craft.add(hull);
 const nose=new THREE.Mesh(new THREE.ConeGeometry(100,260,5),darkMat);nose.rotation.z=-Math.PI*0.5;nose.position.x=390;craft.add(nose);
 const sailGeo=new THREE.BufferGeometry();sailGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, 380,220,35, 110,60,320],3));sailGeo.setIndex([0,1,2]);sailGeo.computeVertexNormals();
 const sailMat=new THREE.MeshStandardMaterial({color:'#d5aa73',side:THREE.DoubleSide,roughness:0.78,metalness:0.06,depthWrite:false});
 const leftFin=new THREE.Group(),rightFin=new THREE.Group();leftFin.position.set(-180,35,-40);rightFin.position.set(-180,35,40);
 const lf=new THREE.Mesh(sailGeo,sailMat),rf=new THREE.Mesh(sailGeo,sailMat);lf.scale.set(0.85,0.85,0.85);rf.scale.set(-0.85,0.85,0.85);leftFin.add(lf);rightFin.add(rf);craft.add(leftFin,rightFin);
 const tail=new THREE.Mesh(new THREE.BoxGeometry(150,40,70),darkMat);tail.position.x=-290;craft.add(tail);
 const home={x:-1600,z:-14800};craft.position.set(home.x,groundY(home.x,home.z)+1230,home.z);craft.rotation.y=0.12;craft.scale.setScalar(0.86);craft.renderOrder=-7;craft.frustumCulled=false;group.add(craft);
 const shadowMat=new THREE.MeshBasicMaterial({color:'#211518',transparent:true,opacity:0.28,depthWrite:false,side:THREE.DoubleSide});
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(1,40),shadowMat);shadow.rotation.x=-Math.PI/2;shadow.scale.set(820,250,1);shadow.position.set(home.x+380,groundY(home.x+380,home.z+900)+5,home.z+900);shadow.renderOrder=-6;shadow.frustumCulled=false;
 return {group,craft,leftFin,rightFin,shadow,home};
}export function makeCrestRibbons({count=150,seed=73}={}){
 const rng=mulberry32(seed),origins=new Float32Array(count*3),params=new Float32Array(count*4);
 const period=Math.PI*2/0.00066;
 for(let i=0;i<count;i++){
  const rank=i%3,x=(rng()*2-1)*11000;
  const target=(rank+0.70)*Math.PI*2;
  let d=(target-x*0.00007-0.95*Math.sin(x*0.00012)-0.22*Math.sin(x*0.000065))/0.00066;
  for(let n=0;n<5;n++){const phase=d*0.00066+x*0.00007+0.95*Math.sin(x*0.00012+d*0.000027)+0.22*Math.sin(d*0.00017+x*0.000065);const slope=0.00066+0.95*Math.cos(x*0.00012+d*0.000027)*0.000027+0.22*Math.cos(d*0.00017+x*0.000065)*0.00017;d+=(target-phase)/slope;}
  while(d<1500)d+=period;while(d>28000)d-=period;
  const z=-d,y=groundY(x,z)+32+rng()*82;
  origins.set([x,y,z],i*3);
  params.set([rng(),520+rng()*760,16+rng()*24,rng()*Math.PI*2],i*4);
 }
 const base=new THREE.PlaneGeometry(1,1,10,1),g=new THREE.InstancedBufferGeometry();
 g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('uv',base.attributes.uv);
 g.setAttribute('aOrigin',new THREE.InstancedBufferAttribute(origins,3));
 g.setAttribute('aRibbon',new THREE.InstancedBufferAttribute(params,4));g.instanceCount=count;
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,uniforms:{uTime:{value:0},uGust:{value:0.45},uDpr:{value:1}},
  vertexShader:['attribute vec3 aOrigin;attribute vec4 aRibbon;uniform float uTime,uGust,uDpr;varying vec2 vUv;varying float vAlpha;',
   'void main(){vUv=uv;float gust=0.5+0.5*uGust;float speed=150.0+gust*460.0;',
   'float drift=mod(uTime*speed+aRibbon.x*42000.0,42000.0)-21000.0;',
   'float along=uv.x;float side=uv.y-0.5;float flutter=sin(along*5.5+uTime*1.7+aRibbon.w)*34.0*(0.35+gust);',
   'vec3 p=aOrigin;p.x=mod(p.x+drift+21000.0,42000.0)-21000.0;p.x+=(along-0.5)*aRibbon.y;',
   'p.y+=flutter+side*aRibbon.z*0.45;p.z+=side*aRibbon.z+sin(along*4.0+uTime+aRibbon.w)*22.0;',
   'vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;vAlpha=(0.16+0.24*gust)*sin(3.14159*along);gl_PointSize=1.0*uDpr;gl_Position.z-=0.00002*gl_Position.w;',
   '}'].join('\n'),
  fragmentShader:'varying vec2 vUv;varying float vAlpha;void main(){float edge=1.0-smoothstep(0.22,0.5,abs(vUv.y-0.5));float tail=smoothstep(0.0,0.12,vUv.x)*(1.0-smoothstep(0.84,1.0,vUv.x));float a=vAlpha*edge*tail;if(a<0.004)discard;gl_FragColor=vec4(1.0,0.78,0.52,a);}'});
 const mesh=new THREE.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=-7;return mesh;
}export function makeSandDrift({count=1800,seed=43}={}){
 const rng=mulberry32(seed),positions=new Float32Array(count*3),data=new Float32Array(count*3);
 for(let i=0;i<count;i++){const far=i<count*0.48,x=(rng()*2-1)*(far?11000:7600),z=far?(-9000-rng()*18000):(-1000-rng()*10500);positions.set([x,groundY(x,z)+(far?80+rng()*520:20+rng()*250),z],i*3);data.set([18+rng()*60,4+rng()*19,rng()*Math.PI*2],i*3);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(positions,3));g.setAttribute('aDrift',new THREE.BufferAttribute(data,3));
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,uniforms:{uTime:{value:0},uDpr:{value:1},uBurst:{value:0},uBurstAt:{value:new THREE.Vector3()}},
  vertexShader:['attribute vec3 aDrift;uniform float uTime,uDpr,uBurst;uniform vec3 uBurstAt;varying float vFade;void main(){vec3 p=position;','p.x=mod(p.x+11000.0+uTime*aDrift.x,22000.0)-11000.0;p.y+=sin(uTime*0.7+aDrift.z)*16.0;p.z+=sin(uTime*0.19+aDrift.z)*85.0;float jump=exp(-length(p.xz-uBurstAt.xz)/2600.0)*uBurst;p.y+=abs(sin(uTime*42.0+aDrift.z*9.0))*jump*280.0;','vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aDrift.y*1550.0/max(700.0,-mv.z)*uDpr,1.0,13.0);','vFade=(1.0-smoothstep(27000.0,39000.0,-mv.z))*(0.52+0.48*sin(uTime*0.35+aDrift.z))*(1.0+jump*0.7);}'].join('\n'),
  fragmentShader:'varying float vFade;void main(){vec2 q=gl_PointCoord-0.5;float d=max(abs(q.x)*1.2,abs(q.y)*3.5);float a=(1.0-smoothstep(0.22,0.5,d))*vFade;gl_FragColor=vec4(vec3(1.0,0.58,0.27)*a,a);}'});
 const points=new THREE.Points(g,mat);points.frustumCulled=false;points.renderOrder=1;return points;
}
export function makeDunePulse(z=-15500){
 const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false,uniforms:{uEvent:{value:0},uProgress:{value:0},uTime:{value:0}},
  vertexShader:'varying vec2 vUv;uniform float uEvent,uProgress;void main(){vUv=uv;vec3 p=position;float crest=exp(-abs(vUv.x-uProgress)*95.0)*uEvent;p.y+=crest*24.0;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
  fragmentShader:['varying vec2 vUv;uniform float uEvent,uProgress,uTime;void main(){float front=abs(vUv.x-uProgress);float line=exp(-front*150.0);','float wake=exp(-max(0.0,uProgress-vUv.x)*8.0)*(1.0-smoothstep(uProgress-0.06,uProgress+0.01,vUv.x));','float y=abs(vUv.y-0.5);float arc=1.0-smoothstep(0.008,0.12,y+0.012*sin(vUv.x*45.0+uTime*2.0));float plumeY=0.58+0.055*sin(vUv.x*22.0+uTime*1.7);float plume=exp(-front*34.0)*exp(-abs(vUv.y-plumeY)*10.0);float dust=plume*(0.16+0.11*sin(vUv.x*430.0+uTime*7.0)*sin(vUv.y*79.0));float a=clamp((line*0.75+wake*0.24)*arc*uEvent+dust*uEvent,0.0,0.72);','if(a<0.003)discard;gl_FragColor=vec4(vec3(1.0,0.49,0.19),a);}'].join('\n')});
 const NX=100,NY=2,x0=-360,width=720,z0=z-16500,span=16500,pos=new Float32Array((NX+1)*(NY+1)*3),uv=new Float32Array((NX+1)*(NY+1)*2),idx=[];let k=0,u=0;
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const x=x0+width*j/NY,zz=z0+span*i/NX;pos.set([x,groundY(x,zz)+18,zz-z],k);uv.set([i/NX,j/NY],u);k+=3;u+=2;}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;idx.push(a,b,c,b,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,mat);mesh.visible=false;mesh.renderOrder=2;return mesh;
}

// Original plated desert animal; geometry stays in the background canvas and never intercepts input.
export function makeLeviathan({segments=13}={}){
 const group=new THREE.Group();group.name='Dune leviathan';group.visible=false;group.renderOrder=-4;
 const shell=new THREE.MeshStandardMaterial({color:'#493338',roughness:0.56,metalness:0.15,flatShading:true});
 const edge=new THREE.MeshStandardMaterial({color:'#79503d',roughness:0.48,metalness:0.18,flatShading:true});
 const vent=new THREE.MeshStandardMaterial({color:'#ffae4b',emissive:'#db5d1e',emissiveIntensity:1.6,roughness:0.35});
 const plateGeo=new THREE.SphereGeometry(1,9,7),plates=[];
 for(let i=0;i<segments;i++){
  const shellMesh=new THREE.Mesh(plateGeo,i%3===0?edge:shell);
  shellMesh.scale.set(390-i*8,300-i*9,520-i*20);
  const vents=[];if(i%2===0&&i<10)for(const side of [-1,1]){const v=new THREE.Mesh(new THREE.SphereGeometry(1,7,5),vent);v.scale.set(58,32,88);v.position.set(side*(285-i*5),-5,0);shellMesh.add(v);vents.push(v);}
  const seg=new THREE.Group();seg.add(shellMesh);seg.position.z=-i*360;group.add(seg);plates.push(seg);
 }
 const jaw=new THREE.Group();jaw.position.set(0,70,240);group.add(jaw);
 const upper=new THREE.Mesh(new THREE.ConeGeometry(190,540,7),edge);upper.rotation.x=Math.PI/2;upper.position.z=210;jaw.add(upper);
 const lowerLeft=new THREE.Mesh(new THREE.BoxGeometry(155,110,390),shell),lowerRight=lowerLeft.clone();
 lowerLeft.position.set(-120,-110,260);lowerRight.position.set(120,-110,260);lowerLeft.rotation.y=-0.20;lowerRight.rotation.y=0.20;jaw.add(lowerLeft,lowerRight);
 const throat=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),vent);throat.scale.set(90,50,145);throat.position.set(0,-45,210);jaw.add(throat);
 group.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.renderOrder=-4;}});group.renderOrder=-4;
 return {group,plates,jaw};
}

