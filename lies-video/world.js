import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
let seed=11;export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
export const S=new T.Scene();
export const grp=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p&&p.add(g);return g};
const mc={};export const M=(c,o)=>o?new T.MeshStandardMaterial({color:c,roughness:.62,...o}):(mc[c]??=new T.MeshStandardMaterial({color:c,roughness:.62}));
const gc={};
export const box=(p,c,w,h,d,x=0,y=0,z=0,r)=>{r=r??Math.min(w,h,d)*.12;const k=[w,h,d,r].join();const g=gc[k]??=r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d);const b=new T.Mesh(g,c.isMaterial?c:M(c));b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;p.add(b);return b};
export const cyl=(p,c,a,b,h,x=0,y=0,z=0,n=24)=>{const m=new T.Mesh(new T.CylinderGeometry(a,b,h,n),c.isMaterial?c:M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
export const ball=(p,c,r,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(gc['s'+r]??=new T.SphereGeometry(r,24,16),c.isMaterial?c:M(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=m.receiveShadow=true;p.add(m);return m};
export const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// ---------- sky and light ----------
const skyU={a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},star:{value:0}};
export const sky=new T.Mesh(new T.SphereGeometry(900,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 a,b,c;uniform float star;float h(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.7)))*43758.5);}
void main(){float y=p.y;vec3 k=y>0.?mix(b,a,pow(clamp(y*1.25,0.,1.),.6)):mix(b,c,pow(clamp(-y*2.,0.,1.),.6));vec3 g=p*90.,i=floor(g);float s=step(.987,h(i))*smoothstep(.42,.05,length(fract(g)-.5));gl_FragColor=vec4(k+s*star,1.);
#include <colorspace_fragment>
}`}));S.add(sky);
S.fog=new T.Fog(0xbfe3ff,90,420);
export const hemi=new T.HemisphereLight(0xcfe8ff,0x9fb08a,1);S.add(hemi);
export const sun=new T.DirectionalLight(0xfff1d6,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.radius=3;S.add(sun,sun.target);
export const fill=new T.PointLight(0xffffff,0,30,1.6);S.add(fill);
export const winM=new T.MeshStandardMaterial({color:0x9fd4f5,roughness:.15,metalness:.1,emissive:0xffc766,emissiveIntensity:0});
export const lampM=new T.MeshStandardMaterial({color:0xfff3c9,emissive:0xffd98a,emissiveIntensity:.3});
const moon=ball(S,new T.MeshBasicMaterial({color:0xfff6dd,fog:false}),1,0,0,0);moon.castShadow=false;export {moon};
export function env(R){const p=new T.PMREMGenerator(R);S.environment=p.fromScene(new RoomEnvironment(),.04).texture}
export function mood(m,focus,size=26){const P={day:['#1f7fe0','#bfe6ff','#8fc3e8','#fff0d2',3.1,.95,.38,'#cfe8ff',0,0],
 sunset:['#5a55b8','#ffb27a','#e88f7a','#ffb070',3,.75,.3,'#ffc9b0',.6,.1],night:['#050824','#1c2a63','#10173c','#a9bcff',1.35,.6,.11,'#6f86e0',1.15,1]}[m];
 skyU.a.value.set(P[0]);skyU.b.value.set(P[1]);skyU.c.value.set(P[2]);skyU.star.value=P[9];S.fog.color.set(P[1]);sun.color.set(P[3]);sun.intensity=P[4];hemi.intensity=P[5];S.environmentIntensity=P[6];hemi.color.set(P[7]);winM.emissiveIntensity=P[8];lampM.emissiveIntensity=.3+P[8]*1.5;moon.visible=m=='night';
 const d=m=='sunset'?[-30,22,26]:m=='night'?[-24,40,20]:[-26,44,30];sun.target.position.copy(focus);sun.position.set(focus.x+d[0],focus.y+d[1],focus.z+d[2]);const c=sun.shadow.camera;c.left=c.bottom=-size;c.right=c.top=size;c.near=1;c.far=170;c.updateProjectionMatrix();sun.target.updateMatrixWorld()}
// ---------- faces ----------
const F={};function face(n){return F[n]??=tex(512,512,g=>{g.lineCap=g.lineJoin='round';const K='#1c1722';
 const eye=(x,y,rx,ry,o={})=>{if(o.w){g.fillStyle='#fff';g.strokeStyle=K;g.lineWidth=9;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.stroke();g.fillStyle=K;g.beginPath();g.ellipse(x+(o.dx||0),y+(o.dy||0),o.p||17,(o.p||17)*1.15,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+(o.dx||0)+6,y+(o.dy||0)-8,6,0,7);g.fill()}
  else{g.fillStyle=K;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x+rx*.3,y-ry*.38,rx*.36,0,7);g.fill();g.beginPath();g.arc(x-rx*.3,y+ry*.4,rx*.18,0,7);g.fill()}};
 const line=(w,...p)=>{g.strokeStyle=K;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);p.length>4?g.bezierCurveTo(...p.slice(2)):g.lineTo(p[2],p[3]);g.stroke()};
 const open=(y,w,h,flat)=>{const p=new Path2D();if(flat){p.moveTo(256-w,y);p.quadraticCurveTo(256,y-6,256+w,y);p.bezierCurveTo(256+w,y+h*1.4,256-w,y+h*1.4,256-w,y)}else p.ellipse(256,y,w,h,0,0,7);g.fillStyle='#7c1428';g.fill(p);g.save();g.clip(p);g.fillStyle='#ff7387';g.beginPath();g.ellipse(256,y+h*(flat?1.05:.75),w*.7,h*.5,0,0,7);g.fill();if(flat){g.fillStyle='#fff';g.fillRect(256-w,y-8,w*2,20)}g.restore();g.strokeStyle=K;g.lineWidth=9;g.stroke(p)};
 const blush=()=>{g.fillStyle='rgba(255,110,110,.35)';for(const x of[98,414]){g.beginPath();g.ellipse(x,300,34,20,0,0,7);g.fill()}};
 const L=162,R=350,E=218;
 ({neutral(){eye(L,E,25,36);eye(R,E,25,36);line(14,130,148,186,146);line(14,326,146,382,148);line(14,214,338,238,352,274,352,298,338)},
 talk(){eye(L,E,25,36);eye(R,E,25,36);line(14,130,146,186,144);line(14,326,144,382,146);open(338,32,24)},
 happy(){eye(L,E,28,40);eye(R,E,28,40);line(14,124,138,190,132);line(14,322,132,388,138);open(312,66,48,1);blush()},
 grin(){line(17,124,228,140,176,184,176,200,228);line(17,312,228,328,176,372,176,388,228);line(14,124,132,190,126);line(14,322,126,388,132);open(304,74,58,1);blush()},
 shock(){eye(L,E,50,56,{w:1,p:15});eye(R,E,50,56,{w:1,p:15});line(14,112,128,190,108);line(14,322,108,400,128);open(368,38,50)},
 up(){eye(L,E,46,50,{w:1,p:20,dy:-20});eye(R,E,46,50,{w:1,p:20,dy:-20});line(14,112,130,190,112);line(14,322,112,400,130);open(360,26,28)},
 down(){line(16,128,222,144,250,180,250,196,222);line(16,316,222,332,250,368,250,384,222);line(14,130,160,188,154);line(14,324,154,382,160);line(13,226,340,286,340)},
 sad(){eye(L,E+6,26,34);eye(R,E+6,26,34);line(15,116,176,192,134);line(15,320,134,396,176);line(15,204,364,226,330,286,330,308,364);g.fillStyle='#69c6ff';g.beginPath();g.moveTo(120,268);g.quadraticCurveTo(92,322,120,328);g.quadraticCurveTo(148,322,120,268);g.fill()},
 worry(){eye(L,E,46,50,{w:1,p:17});eye(R,E,46,50,{w:1,p:17});line(15,112,152,190,114);line(15,322,114,400,152);line(15,196,350,226,322,286,378,316,346);g.fillStyle='#69c6ff';g.beginPath();g.moveTo(440,110);g.quadraticCurveTo(412,166,440,172);g.quadraticCurveTo(468,166,440,110);g.fill()},
 serious(){eye(L,E+4,24,28);eye(R,E+4,24,28);line(18,116,168,196,176);line(18,316,176,396,168);line(15,214,348,298,348)},
 shades(){g.fillStyle='#15131c';for(const x of[92,284]){g.beginPath();g.roundRect(x,172,136,86,26);g.fill()}g.fillRect(40,180,432,20);g.fillStyle='rgba(255,255,255,.35)';for(const x of[116,308]){g.beginPath();g.moveTo(x,240);g.lineTo(x+44,184);g.lineTo(x+66,184);g.lineTo(x+22,240);g.fill()}open(322,60,40,1)}})[n]()})}
// ---------- avatars ----------
const HB={spiky(h,c){box(h,c,.9,.3,.88,0,.42,-.02,.08);box(h,c,.92,.62,.26,0,.16,-.36,.08);for(const s of[-1,1])box(h,c,.14,.34,.5,s*.42,.2,-.1,.05);for(let i=0;i<9;i++){const a=box(h,c,.24,.4,.24,(i%3-1)*.28,.6-(i%3==1?0:.05),(Math.floor(i/3)-1)*.28,.06);a.rotation.set((1-Math.floor(i/3))*-.35-.15,0,-(i%3-1)*.4)}},
 long(h,c){box(h,c,.92,.3,.9,0,.42,-.02,.1);box(h,c,.94,1.05,.3,0,-.02,-.36,.1);for(const s of[-1,1])box(h,c,.17,.95,.5,s*.44,0,-.12,.07)},
 cap(h,c){box(h,c,.92,.32,.9,0,.4,-.01,.12);box(h,c,.8,.09,.45,0,.3,.6,.04)},
 bun(h,c){box(h,c,.92,.28,.9,0,.42,-.02,.1);box(h,c,.92,.6,.24,0,.16,-.37,.08);ball(h,c,.24,0,.72,-.2)},
 short(h,c){box(h,c,.9,.24,.88,0,.44,-.02,.09);box(h,c,.9,.46,.22,0,.22,-.37,.08);for(const s of[-1,1])box(h,c,.12,.26,.6,s*.42,.28,-.08,.05)},
 bald(h,c){for(const s of[-1,1])box(h,c,.14,.3,.5,s*.41,.02,-.14,.05);box(h,c,.86,.3,.14,0,.02,-.4,.05)}};
export const people=[];
export function avatar(p,o){const g=grp(p),b=grp(g,0,1.6,0),c=o.shirt,sk=o.skin||0xffcf9f;
 box(b,c,1.12,1.16,.6,0,0,0,.08);if(o.trim){box(b,o.trim,1.14,.16,.62,0,-.2,0,.03);if(o.hood){box(b,c,.8,.2,.5,0,.56,-.18,.08);for(const s of[-1,1])box(b,o.trim,.05,.38,.05,s*.13,.32,.31,.02);box(b,o.pocket||o.trim,.62,.28,.06,0,-.38,.31,.03)}}
 if(o.flowers)for(let i=0;i<8;i++)ball(b,o.flowers,.09,-.4+(i%4)*.27,-.35+Math.floor(i/4)*.55+(i%2)*.18,.3,1,1,.25);if(o.apron)box(b,o.apron,.8,.8,.06,0,-.16,.31,.03);
 const h=grp(b,0,.6,0);h.userData.k=1;const hh=grp(h,0,.44,0);box(hh,sk,.82,.82,.8,0,0,0,.11);HB[o.hs||'short'](hh,o.hair??0x33231d);
 const fm=new T.MeshStandardMaterial({transparent:true,roughness:.7,map:face('neutral'),polygonOffset:true,polygonOffsetFactor:-2});const f=new T.Mesh(new T.PlaneGeometry(.72,.72),fm);f.position.set(0,-.05,.405);hh.add(f);
 if(o.stache)for(const s of[-1,1]){const m=box(hh,o.stache,.27,.12,.09,s*.12,-.16,.43,.04);m.rotation.z=-s*.28}
 const A=[],Lg=[];for(const s of[-1,1]){const a=grp(b,s*.8,.44,0);box(a,c,.46,.72,.5,0,-.22,0,.07);if(o.trim)box(a,o.trim,.48,.12,.52,0,-.5,0,.03);box(a,sk,.42,.46,.46,0,-.76,0,.07);A.push(a);const l=grp(b,s*.28,-.56,0);box(l,o.pants||0x3a4a78,.52,.84,.56,0,-.4,0,.05);box(l,o.shoes||0xffffff,o.boots?.7:.54,.24,o.boots?.9:.66,0,-.92,.05,.05);Lg.push(l)}
 const me={g,b,h:hh,A,L:Lg,face:n=>{fm.map=face(n);fm.needsUpdate=true},reset(){g.visible=false;g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(o.scale||1);b.position.set(0,1.6,0);b.rotation.set(0,0,0);hh.rotation.set(0,0,0);A.forEach((a,i)=>a.rotation.set(0,0,i?.08:-.08));Lg.forEach(l=>l.rotation.set(0,0,0));me.face(o.face||'neutral')},
 at(x,y,z,ry=0){g.visible=true;g.position.set(x,y,z);g.rotation.y=ry;return me},
 walk(t,s=1){const q=Math.sin(t*9*s);A[0].rotation.x=q*.8;A[1].rotation.x=-q*.8;Lg[0].rotation.x=-q*.75;Lg[1].rotation.x=q*.75;b.position.y=1.6+Math.abs(Math.cos(t*9*s))*.09;return me},
 flail(t,a=1){A[0].rotation.set(-1.6+Math.sin(t*9)*.7*a,0,-1.1);A[1].rotation.set(-1.6+Math.cos(t*8)*.7*a,0,1.1);Lg[0].rotation.x=Math.sin(t*7)*.6*a;Lg[1].rotation.x=-Math.sin(t*7+.6)*.6*a;return me}};people.push(me);me.reset();return me}
// ---------- props ----------
export function car(p,c){const g=grp(p);box(g,c,2.1,.75,4.4,0,.75,0,.16);box(g,c,1.85,.7,2.3,0,1.4,-.2,.16);box(g,winM,1.9,.46,2.05,0,1.42,-.2,.06);box(g,winM,1.6,.46,2.36,0,1.42,-.2,.06);for(const x of[-1,1])for(const z of[-1.4,1.4]){const w=cyl(g,0x1d1d26,.45,.45,.34,x*.95,.45,z);w.rotation.z=Math.PI/2;const q=cyl(g,0xd9dde4,.22,.22,.36,x*.95,.45,z);q.rotation.z=Math.PI/2}for(const x of[-.7,.7]){box(g,lampM,.4,.2,.1,x,.82,2.2,.04);box(g,0xe03a3a,.4,.2,.1,x,.82,-2.2,.04)}return g}
export function tree(p,x,z,s=1,c=0x4fb84a){const g=grp(p,x,0,z);g.scale.setScalar(s);cyl(g,0x8a5a3a,.2,.28,2,0,1,0,10);for(const[a,b,d,r]of[[0,2.9,0,1.15],[.7,2.4,.2,.8],[-.7,2.5,-.1,.85],[.1,2.4,.7,.8],[0,2.5,-.7,.75]])ball(g,c,1,a,b,d,r,r*.92,r);return g}
export function lamp(p,x,z,s=1){const g=grp(p,x,0,z);cyl(g,0x2b3148,.13,.18,5.4,0,2.7,0,14);cyl(g,0x2b3148,.3,.34,.4,0,.2,0,14);box(g,0x2b3148,1.4,.13,.13,s*.6,5.35,0);box(g,lampM,.6,.24,.4,s*1.15,5.2,0,.08);return g}
export const billT=tex(256,128,g=>{g.fillStyle='#7ccf7e';g.fillRect(0,0,256,128);g.strokeStyle='#2c7a3c';g.lineWidth=8;g.strokeRect(12,12,232,104);g.fillStyle='#d6f5cf';g.beginPath();g.arc(128,64,36,0,7);g.fill();g.fillStyle='#2c7a3c';g.font='900 52px Rubik';g.textAlign='center';g.textBaseline='middle';g.fillText('1',128,67);g.font='900 26px Rubik';g.fillText('1',36,38);g.fillText('1',220,94)});
export function bill(p){const m=new T.Mesh(new T.BoxGeometry(1,.5,.02),new T.MeshStandardMaterial({map:billT,roughness:.8}));m.castShadow=true;p.add(m);return m}
const pzT=tex(256,256,g=>{g.fillStyle='#fff4e0';g.fillRect(0,0,256,256);g.fillStyle='#e0392f';g.fillRect(0,0,256,34);g.fillRect(0,222,256,34);g.font='900 62px Rubik';g.textAlign='center';g.textBaseline='middle';g.fillText('PIZZA',128,130)});
export function pizza(p){const g=grp(p);const m=M(0xfff4e0),t=new T.MeshStandardMaterial({map:pzT,roughness:.8});const b=new T.Mesh(new T.BoxGeometry(1.3,.2,1.3),[m,m,t,t,m,m]);b.castShadow=true;g.add(b);return g}
export function bird(p){const g=grp(p);box(g,0xffffff,.4,.36,.8,0,0,0,.12);box(g,0xffffff,.34,.34,.34,0,.22,.45,.1);box(g,0xffa02e,.12,.1,.22,0,.2,.7,.03);for(const s of[-1,1])box(g,0x1c1722,.05,.08,.06,s*.17,.27,.5,.02);const w=[-1,1].map(s=>{const a=grp(g,s*.18,.1,0);box(a,0xdfe8f5,.9,.07,.45,s*.45,0,0,.03);return a});return{g,flap:t=>w.forEach((a,i)=>a.rotation.z=(i?1:-1)*Math.sin(t*14)*.6)}}
// ---------- town ----------
export const town=grp(S),float=[],props=[];
{const G=0x7ecb62;const gr=box(town,G,900,1,900,0,-.56,0,0);gr.castShadow=false;box(town,0x4a5063,11,.1,300,0,-.04,-40,0);for(let z=-180;z<90;z+=6)box(town,0xffe08a,.24,.04,2.6,0,.03,z,0);
 for(const s of[-1,1]){box(town,0xd5d8e0,4.6,.3,300,s*7.8,.05,-40,.04);for(let z=-60;z<50;z+=2.3)box(town,0xbfc4cf,4.5,.02,.06,s*7.8,.205,z,0)}for(let i=-4;i<=4;i++)box(town,0xffffff,.7,.04,3.4,i*1.18,.035,14,0);
 const C=[0xff7a6b,0x35b8b0,0xffc64a,0x6c7bea,0xff9ac0,0x57b6f2,0xf58b3c,0x9a6fe0,0x6fcf7a];let n=0;
 for(const s of[-1,1])for(let z=36;z>-118;z-=8.2){const c=C[(n++*4+(s>0?2:0))%9],h=8+(n*7%4)*1.3,g=grp(town,s*13.6,0,z);box(g,c,7,h,8,0,h/2,0,.08);box(g,0xffffff,7.4,.45,8.3,0,h+.1,0,.08);box(g,0xffffff,.16,.24,8.02,-s*3.5,3.55,0,.03);
  if(z>-50){for(let y=5.1;y<h-1;y+=2.7)for(const k of[-2.2,2.2]){box(g,0xffffff,.16,1.9,1.7,-s*3.5,y,k,.04);box(g,winM,.2,1.55,1.35,-s*3.52,y,k,.03);box(g,0xffffff,.24,1.6,.09,-s*3.53,y,k,.02);box(g,0xffffff,.45,.16,2,-s*3.65,y-1,k,.04)}
  box(g,winM,.2,2,3.4,-s*3.52,1.9,1.4,.04);box(g,0x7a4a34,.2,2.6,1.4,-s*3.52,1.45,-2.4,.05);ball(g,0xffd35a,.09,-s*3.68,1.4,-1.95);
  for(let i=0;i<8;i++){const a=box(g,i%2?0xffffff:C[(n+3)%9],1.9,.1,.98,-s*4.25,3.15,-3.43+i*.98,.02);a.rotation.z=s*.34}}else{for(let y=2;y<h-1;y+=2.7)for(const k of[-2.2,2.2])box(g,winM,.2,1.5,1.35,-s*3.52,y,k,0)}}
 for(let z=28;z>-60;z-=12)for(const s of[-1,1]){props.push(lamp(town,s*6,z,-s));if(z<20)props.push(tree(town,s*6.3,z-6,.95,[0x4fb84a,0x3fa85a,0x7cc94f][Math.abs(z)%3]))}
 // suburbs + skyline, instanced
 const inst=(geo,mat,list)=>{const m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D(),c=new T.Color();list.forEach((l,i)=>{o.position.set(l[0],l[1],l[2]);o.scale.set(l[3],l[4],l[5]);o.rotation.y=l[7]||0;o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(l[6]))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;town.add(m)};
 const hs=[],rf=[],w=[],tr=[],rd=[],tw=[],tww=[];for(let gx=-8;gx<=8;gx++)for(let gz=-9;gz<=4;gz++){if(Math.abs(gx)<1)continue;const X=gx*30+(gx>0?-2:2),Z=gz*26;for(let i=0;i<4;i++){const x=X+(i%2?6:-6)+rnd()*2,z=Z+(i>1?6:-6)+rnd()*2;if(Math.abs(x)<22)continue;const c=C[Math.floor(rnd()*9)],h=3.4+rnd()*1.6;hs.push([x,h/2,z,6,h,5.5,c]);rf.push([x,h+1.1,z,4.9,2.3,4.6,[0xb5473c,0x5a6480,0x8c5a44][i%3],Math.PI/4]);w.push([x,h*.55,z+2.78,3.6,1.1,.12,0xffffff]);w.push([x,h*.55,z-2.78,3.6,1.1,.12,0xffffff]);tr.push([x+4.6,1.9,z+2,1.5,1.9,1.5,[0x4fb84a,0x3f9f50,0x86cf58][Math.floor(rnd()*3)]])}rd.push([X+15,.0,Z,5,.06,26,0x596074],[X,.01,Z+13,30,.06,5,0x596074])}
 for(let i=0;i<46;i++){const x=(rnd()-.5)*190,z=-150-rnd()*70,h=22+rnd()*46*(1-Math.abs(x)/150),b=9+rnd()*5;tw.push([x,h/2,z,b,h,b,[0x8fb4d9,0xa9c4e4,0x7f9fc9,0xc7d7ea][i%4]]);for(let y=3;y<h-2;y+=3.4)tww.push([x,y,z+b/2,b*.86,1.5,.2,0xffffff])}
 const B=new T.BoxGeometry(1,1,1),V=()=>new T.MeshStandardMaterial({roughness:.7}),cone=new T.ConeGeometry(1,1,4);inst(B,V(),hs);inst(cone,V(),rf);inst(B,winM,w);inst(new T.SphereGeometry(1,12,9),V(),tr);inst(B,V(),rd);inst(B,V(),tw);inst(B,winM,tww);
 // floaters
 const F=(o,x,y,z,ry,v,d=0)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);float.push({o,x,y,z,ry,v,d,r:[rnd()-.5,rnd()-.5,rnd()-.5]})};
 F(car(town,0xffc93c),-2.8,0,6,0,1.5,.1);F(car(town,0xe8483f),2.8,0,-4,Math.PI,1.2,.2);F(car(town,0x46a5f0),-2.8,0,-14,0,1.7);F(car(town,0xffffff),2.8,0,-24,Math.PI,1.3,.3);F(car(town,0x59c27a),-2.8,0,-36,0,1.5);F(car(town,0xf58b3c),2.8,0,14.5,Math.PI,1.05,.25);
 for(let i=0;i<7;i++){const t=grp(town);cyl(t,0x5b6b7d,.38,.32,1,0,.5,0,14);cyl(t,0x3d4a5a,.42,.42,.1,0,1.02,0,14);F(t,(i%2?1:-1)*9,.2,16-i*8,0,1.9+rnd())}
 for(let i=0;i<4;i++){const b=grp(town);for(const y of[.55,.95])box(b,0xb97a4a,.5+.2*(y>.6?-1:1),.12,2.2,y>.6?.3:0,y,0);for(const z of[-.8,.8])box(b,0x3a4058,.5,.55,.14,0,.3,z);F(b,9.2,.2,10-i*13,0,1.4+rnd()*.5)}
 for(let i=0;i<9;i++){const b=ball(town,[0xe8483f,0xffc93c,0x46a5f0][i%3],.35);F(b,(rnd()-.5)*15,.4,18-i*6,0,2.4+rnd())}}
export const gravity=T0=>float.forEach(f=>{const t=Math.max(0,T0-f.d),e=t*t/(t+.7);f.o.position.set(f.x+f.r[0]*e*.5,f.y+f.v*e,f.z+f.r[2]*e*.5);f.o.rotation.set(f.r[0]*e*.55,f.ry+f.r[1]*e*.5,f.r[2]*e*.55)});
export const siren=grp(town,-6,5.7,16);{cyl(siren,0x2b3148,.34,.4,.3,0,-.1,0)}export const sirenM=new T.MeshStandardMaterial({color:0xff3b30,emissive:0xff2418,emissiveIntensity:.4,transparent:true,opacity:.92});cyl(siren,sirenM,.26,.3,.6,0,.32,0);ball(siren,sirenM,.26,0,.62,0);
export const sirenP=grp(town,-6,0,16);cyl(sirenP,0x2b3148,.13,.18,5.6,0,2.8,0,14);cyl(sirenP,0x2b3148,.3,.34,.4,0,.2,0,14);
// ---------- clouds ----------
const cm=new T.MeshStandardMaterial({color:0xffffff,roughness:1,emissive:0xcfe4ff,emissiveIntensity:.12});
function puff(p,list){const geos=list.map(([x,y,z,a,b,c])=>{const g=new T.SphereGeometry(1,20,14);g.scale(a,b,c);g.translate(x,y,z);return g});const m=new T.Mesh(mergeGeometries(geos),cm);m.receiveShadow=m.castShadow=true;p.add(m);return m}
export const sc=grp(S);for(let i=0;i<34;i++){const g=grp(sc,(rnd()-.5)*300,34+rnd()*60,-150+rnd()*220);const k=2+rnd()*3;puff(g,[[0,0,0,2*k,k*.8,k],[1.6*k,-.2*k,0,1.2*k,k*.55,k*.8],[-1.7*k,-.2*k,0,1.3*k,k*.5,k*.8],[.5*k,.4*k,0,k,k*.7,k*.8]])}
export const CY=140,cloud=grp(S,0,CY,0),cfl=[];
{const l=[];const R=34;l.push([0,-5,0,R,5.02,R]);for(let i=0;i<46;i++){const a=i/46*6.283,r=R*(.86+rnd()*.12),k=3+rnd()*2.6;if(Math.abs(Math.atan2(Math.sin(a-1.57),Math.cos(a-1.57)))<.5)continue;l.push([Math.cos(a)*r,-2.4,Math.sin(a)*r,k*1.35,k*.85,k*1.2])}for(let i=0;i<40;i++){const a=rnd()*6.3,r=rnd()*R*.8;l.push([Math.cos(a)*r,-7-rnd()*3,Math.sin(a)*r,7,4.5,7])}for(let i=0;i<16;i++){const a=rnd()*6.3,r=8+rnd()*18;l.push([Math.cos(a)*r,-.45,Math.sin(a)*r,2+rnd()*2,.75,1.6+rnd()])}for(let i=-6;i<=6;i++)l.push([i*2.9,-1.62-Math.abs(i%2)*.25,28.2-i*i*.16,2.9,1.62,2.3],[i*3+1,-3.6,27-i*i*.16,3.4,2.4,2.8]);puff(cloud,l);
 const flat=cyl(cloud,cm,29,29,.4,0,-.2,0,60);flat.castShadow=false;
 const C=[0xffd166,0xff8fa3,0x7bdff2,0xb79cf0,0x8be08b,0xffa45c];const H=[[-14,-8,.5],[-6,-15,.2],[5,-16,-.1],[14,-9,-.5],[-19,2,1.1],[19,2,-1.1]];
 H.forEach(([x,z,r],i)=>{const g=grp(cloud,x,0,z);g.rotation.y=r;box(g,C[i],5.4,4.2,4.6,0,2.1,0,.14);const f=cyl(g,[0xe05a4e,0x4a6fd0,0x7a4fc0][i%3],.1,4.5,2.6,0,5.5,0,4);f.rotation.y=Math.PI/4;box(g,0x7a4a34,1.2,2.3,.2,-1.2,1.15,2.3,.05);box(g,0xffffff,1.8,1.6,.16,1.2,2.4,2.3,.05);box(g,winM,1.5,1.3,.2,1.2,2.4,2.32,.03);box(g,0x9b6b4c,.5,1.4,.5,1.5,5.6,-.6,.05)});
 for(const[x,z,s]of[[-10,2,1],[10,1,1.1],[0,-11,1.1],[-22,-6,1.2],[22,-5,1]]){const g=grp(cloud,x,0,z);g.scale.setScalar(s);for(let i=0;i<6;i++)cyl(g,0xa9754c,.17,.21,.75,Math.sin(i*.25)*.55,.35+i*.68,0,10);const h=grp(g,.55,4.2,0);for(let i=0;i<8;i++){const a=grp(h);a.rotation.y=i*.785;const q=box(a,0x3fb163,.5,.08,1.5,0,.12,.75,.03);q.rotation.x=.1;const w=box(a,0x36a057,.42,.08,1.2,0,-.18,1.85,.03);w.rotation.x=.6}for(const d of[0,2,4])ball(h,0x7a4a2c,.2,Math.cos(d)*.25,-.15,Math.sin(d)*.25)}
 cyl(cloud,0xffffff,4.3,4.3,.3,3,.1,-3,48);cyl(cloud,new T.MeshStandardMaterial({color:0x2fc4f2,roughness:.08,metalness:.1}),3.8,3.8,.34,3,.12,-3,48)}
export const chair=grp(cloud);{box(chair,0xffffff,1.6,.2,2.4,0,.6,.7,.06);const b=box(chair,0xffffff,1.6,.2,1.9,0,1.25,-1,.06);b.rotation.x=.9;for(let i=0;i<3;i++)box(chair,0xff7a6b,1.62,.05,.3,0,.7,.1+i*.7,.02);for(const x of[-.6,.6])for(const z of[-.2,1.6])box(chair,0xd8dde6,.14,.55,.14,x,.28,z);
 const u=grp(chair,1.7,0,-.6);cyl(u,0xffffff,.07,.07,4.4,0,2.2,0,10);const c=new T.Mesh(new T.ConeGeometry(2.3,.9,8,1,true),new T.MeshStandardMaterial({color:0xff7a6b,side:T.DoubleSide}));c.position.y=4.3;c.castShadow=true;u.add(c)}
export const drink=()=>{const g=grp(null);cyl(g,new T.MeshStandardMaterial({color:0xffe25a,roughness:.1}),.17,.13,.5,0,0,0,18);const s=cyl(g,0xff4f7a,.025,.025,.6,.05,.3,0,8);s.rotation.z=-.25;const o=cyl(g,0xffa02e,.15,.15,.04,-.14,.27,0,18);o.rotation.x=1.57;return g};
