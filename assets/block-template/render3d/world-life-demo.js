import {T,V,group,box,material,tex,plane,sm} from './common.js';
import {makeActor} from './actors.js';
import {footShadows,plantFeet} from './rig.js';
import {addWalker,ellipsePath,addMarketStall,makeParcel,reachGrip} from './world-life.js';

// A small reusable demonstration of a street-side parcel handoff.
export async function start(){
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(720,1280,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,9/16,.1,65);
 scene.background=new T.Color(0x91bbcb);scene.fog=new T.Fog(0x91bbcb,15,34);
 scene.add(new T.HemisphereLight(0xffe8d0,0x7285a5,1.65));
 const sun=new T.DirectionalLight(0xffdfaa,2.6);sun.position.set(-4,8,5);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:24});
 sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun,sun.target);
 const fill=new T.DirectionalLight(0xb5dcff,.7);fill.position.set(4,4,-5);scene.add(fill);
 const ground=material(0xab9e90),wood=material(0x86624f),trim=material(0x604a43);
 box(scene,ground,0,-.13,-2,32,.24,27);
 const paving=material(0xc2b3a0,{map:tex(256,256,(c,w,h)=>{
  c.fillStyle='#d5c7b7';c.fillRect(0,0,w,h);c.strokeStyle='#a29488';c.lineWidth=4;
  for(let y=0;y<=h;y+=64){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();
   for(let x=(y/64%2)*32;x<w;x+=64){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+64);c.stroke()}}
 })});
 const floor=plane(scene,paving,0,.001,-1,12,12);floor.rotation.x=-Math.PI/2;
 const colors=[0xa96d5b,0x70928b,0xb59068];
 for(let i=0;i<3;i++){
  const x=(i-1)*3.2,z=-5.5-(i%2)*.35,g=group(scene);g.position.set(x,0,z);
  const wall=material(colors[i]);
  box(g,wall,0,1.65,0,3.1,3.3,1.2,.03,true);
  box(g,trim,0,3.3,0,3.3,.2,1.45,.025,true);
  box(g,wood,0,3.55,0,3.4,.3,1.5,.025,true);
  box(g,trim,-.72,1.18,.615,.85,2.3,.08,.01);
  box(g,wood,-.72,1.17,.67,.72,2.14,.05,.01);
  box(g,trim,.66,1.85,.64,1.12,1.15,.12,.02);
  box(g,material(0x83b6c4),.66,1.85,.72,.96,.98,.04,.01);
  box(g,trim,.66,1.85,.75,.05,.98,.04);box(g,trim,.66,1.85,.75,.96,.05,.04);
  box(g,trim,0,2.80,.67,2.65,.39,.08,.02);
  const label=tex(512,80,(c,w,h)=>{c.fillStyle='#604a43';c.fillRect(0,0,w,h);c.fillStyle='#f7d79c';c.textAlign='center';c.textBaseline='middle';c.font='bold 43px sans-serif';c.fillText(['PANADERIA','KAPEHAN','TINDANG PRUTAS'][i],w/2,h/2)});
  plane(g,new T.MeshBasicMaterial({map:label}),0,2.80,.721,2.52,.32);
 }
 addMarketStall(scene,-2.9,-1.5);
 const walkers=[
  addWalker(scene,ellipsePath({x:1.9,z:-2.8,rx:1.65,rz:.55,speed:.48}),{id:2,scale:.76}),
  addWalker(scene,ellipsePath({x:-.8,z:-3.5,rx:1.4,rz:.42,speed:.52,phase:2}),{id:1,scale:.79,phase:.25})
 ];
 const a=makeActor(scene,0),b=makeActor(scene,1);
 for(const actor of [a,b])actor.root.scale.setScalar(.9);
 a.root.position.set(-.79,0,.06);b.root.position.set(.79,0,.06);
 a.root.rotation.y=.42;b.root.rotation.y=-.42;
 const sa=footShadows(scene),sb=footShadows(scene);
 function feet(actor,shadow,yaw){let pts=[-1,1].map(s=>V(s*.19*.9,.103*.9,.06*.9).applyAxisAngle(V(0,1,0),yaw).add(V(actor.root.position.x,0,actor.root.position.z)));plantFeet(actor,pts,yaw);shadow(pts,yaw)}
 const parcel=makeParcel(scene);
 window.__renderAt=t=>{
  const offer=sm(t,.65,3.1),accept=sm(t,2,4.1),release=sm(t,4.25,5.4),draw=sm(t,4.5,6.6);
  a.pose(t,{smile:.26+.25*release,turn:.32,lean:.12*offer});
  b.pose(t,{smile:.20+.55*draw,turn:-.35,lean:.10*accept});
  feet(a,sa,.42);feet(b,sb,-.42);
  const p=V(-.47,1.02,.48).lerp(V(0,1.13,.49),offer).lerp(V(.46,1.09,.47),draw);
  parcel.position.copy(p);parcel.rotation.z=.025*Math.sin(t*2);
  reachGrip(a,1,p.clone().add(V(-.15,-.09,-.06)),1-release);
  reachGrip(b,0,p.clone().add(V(.15,-.09,-.06)),accept);
  walkers.forEach(w=>w.update(t));
  if(t<2.5){cam.position.set(.5-t*.14,2.05,7.4-t*.14);cam.lookAt(V(0,1.12,-.45))}
  else if(t<5.4){cam.position.set(-1.2+(t-2.5)*.13,1.6,5.5);cam.lookAt(V(0,1.12,.04))}
  else{cam.position.set(1.15-(t-5.4)*.2,1.9,6.7);cam.lookAt(V(.15,1.12,-.2))}
  renderer.render(scene,cam);
 };
 window.__renderAt(0);
}
