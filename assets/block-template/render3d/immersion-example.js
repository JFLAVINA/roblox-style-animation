import {T,V,box,add,group,material,tex,plane,tube,rng,sm} from './common.js';
import {makeActor} from './actors.js';
import {solveTwoBone,plantFeet,stepTargets,footShadows} from './rig.js';

const mix=(a,b,u)=>a+(b-a)*u;
function sign(parent,text,x,y,z,w,h,bg,fg,size=65){
 const map=tex(768,Math.max(64,Math.round(768*h/w)),(c,a,b)=>{c.fillStyle=bg;c.fillRect(0,0,a,b);c.fillStyle=fg;c.font=`800 ${Math.round(b*.61)}px Segoe UI,Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,a/2,b/2,a-28)});
 return plane(parent,new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z,w,h);
}
function ground(parent,base,accent){
 const grain=tex(256,256,(c,w,h)=>{let r=rng(45);c.fillStyle='#eee5dc';c.fillRect(0,0,w,h);for(let i=0;i<12500;i++){c.fillStyle=r()<.5?'rgba(80,66,63,.08)':'rgba(255,255,255,.16)';c.fillRect(r()*w,r()*h,1+r()*2,1)}});
 const mat=material(base,{map:grain,roughness:.93}),alt=material(accent,{map:grain,roughness:.93});
 box(parent,material(0x655b5a),0,-.28,-3,24,.48,30,.02,true);
 for(let z=5;z>-11;z-=1.25)for(let x=-8;x<8;x+=1.5){let index=Math.round((z+11)/1.25)+Math.round((x+8)/1.5);box(parent,index%4===0?alt:mat,x,-.025,z,1.47,.05,1.22,.015,true)}
}
function courtyard(parent){
 const wood=material(0x65434a),plaster=material(0xc69a80),trim=material(0x754b52),gold=material(0xe5b570,{metalness:.18}),leaf=material(0x55755e),leaf2=material(0x78936d),glow=material(0xffdc9b,{emissive:0xffb361,emissiveIntensity:.9});
 ground(parent,0xc89e89,0xb28c81);
 box(parent,plaster,0,2.15,-7.2,15,5.2,.4,.06,true);box(parent,trim,0,4.85,-7.0,15.4,.42,.7,.07,true);
 for(let r=0;r<7;r++)for(let j=0;j<15;j++)box(parent,r%3?plaster:trim,-7.2+j*1.03+(r%2)*.4,.15+r*.23,-6.987,.92,.012,.024,.003);
 for(const x of [-4.65,-2.75,2.75,4.65]){
  box(parent,wood,x,2.66,-6.92,1.82,2.14,.20,.04,true);
  box(parent,material(0xc98f67,{emissive:0x9e5935,emissiveIntensity:.27}),x,2.65,-6.79,1.59,1.87,.04,.015);
  for(const y of [2.10,2.66]){box(parent,wood,x,y,-6.70,1.6,.07,.19,.012,true);for(let j=0;j<3;j++)add(parent,new T.CylinderGeometry(.10,.07,.19,12),j%2?gold:plaster,x-.48+j*.48,y+.13,-6.65,true)}
  box(parent,wood,x,1.60,-6.70,1.88,.13,.34,.02,true);
 }
 box(parent,wood,0,2.20,-6.88,2.15,3.72,.25,.04,true);box(parent,gold,0,2.2,-6.72,1.85,3.46,.05,.01);
 sign(parent,'KAPE • TSOKOLATE',0,4.17,-6.62,4.5,.53,'#553c4a','#ffe2ab',66);
 for(let x of [-5,-3.9,3.9,5]){
  box(parent,wood,x,.34,-2.8,.12,.68,.12,.018,true);
  for(let j=0;j<4;j++){let o=add(parent,new T.SphereGeometry(1,12,9),j%2?leaf:leaf2,x+Math.cos(j*1.7)*.46,1.05+j*.13,-2.8+Math.sin(j*1.7)*.34,true);o.scale.set(.65,.65,.56)}
 }
 for(const x of [-3.15,3.15]){
  box(parent,trim,x,.24,-.7,.75,.48,.72,.07,true);
  for(let j=0;j<6;j++){let dx=x+(j-2.5)*.13;let o=add(parent,new T.SphereGeometry(.19,10,8),j%2?leaf:leaf2,dx,.67,-.7+Math.sin(j)*.13,true);o.scale.set(.75,1.5,.75);add(parent,new T.SphereGeometry(.07,10,8),gold,dx,.95+Math.sin(j)*.05,-.7)}
 }
 const wire=[];for(let i=0;i<=8;i++){let x=-5+i*1.25,y=3.65-.26*Math.sin(i/8*Math.PI);wire.push([x,y,-3.8]);let bulb=add(parent,new T.SphereGeometry(.09,12,9),glow,x,y-.11,-3.8);bulb.scale.y=1.35}
 tube(parent,wood,wire,.018);
 const motes=[];for(let i=0;i<12;i++){let o=add(parent,new T.SphereGeometry(.018,8,6),glow,-3+(i*1.37)%6,.55+(i%4)*.47,-1.3-(i%3)*.7);motes.push(o)}
 return t=>motes.forEach((o,i)=>{o.position.y=.55+(i%4)*.47+.06*Math.sin(t*.9+i);o.position.x=-3+(i*1.37)%6+.10*Math.sin(t*.5+i)});
}
function classroom(parent){
 const wall=material(0xacc2c1),wood=material(0x76564d),trim=material(0x405967),cream=material(0xf0d9a7),blue=material(0x33677a),gold=material(0xf5bb58,{emissive:0xe8912b,emissiveIntensity:.4});
 ground(parent,0xb3aaa0,0xa59a8e);
 box(parent,wall,0,2.3,-4.3,16,5.5,.35,.04,true);
 box(parent,trim,0,3.13,-4.04,16,.15,.18,.025,true);
 box(parent,wood,0,.38,-4.06,16,.60,.12,.018,true);
 for(let x=-7.2;x<7.4;x+=1.6){
  box(parent,trim,x,4.05,-4.05,1.42,1.30,.12,.024,true);
  box(parent,material(0x8eb6c1,{emissive:0x507d8e,emissiveIntensity:.18}),x,4.05,-3.975,1.25,1.13,.04,.016);
  box(parent,trim,x,4.05,-3.94,.045,1.12,.04,.008);
 }
 for(const x of [-5.6,-4.1,3.8,5.4]){
  box(parent,wood,x,2.4,-4.06,1.35,2.25,.15,.035,true);box(parent,material(0x83b3c4,{emissive:0x39728c,emissiveIntensity:.2}),x,2.4,-3.95,1.18,2.05,.06,.02);
  box(parent,trim,x,2.4,-3.90,.055,2.04,.07,.01);box(parent,trim,x,2.4,-3.89,1.19,.055,.07,.01);
 }
 box(parent,wood,-.72,1.66,-.72,2.28,2.12,.18,.045,true);
 box(parent,trim,-.72,1.66,-.61,2.18,2.02,.08,.025,true);
 box(parent,material(0xf0e1bd),-.72,1.66,-.554,2.07,1.90,.035,.015);
 for(const x of [-1.38,-.06])box(parent,trim,x,.43,-.73,.09,.86,.13,.015,true);
 sign(parent,'HOW SHADOWS FORM',-.72,2.46,-.521,1.93,.23,'#34596a','#fff2d2',55);
 sign(parent,'LIGHT',-1.43,1.02,-.519,.40,.16,'#f0e1bd','#66433d',54);
 sign(parent,'BLOCK',-.73,1.02,-.519,.42,.16,'#f0e1bd','#66433d',54);
 sign(parent,'SHADOW',.02,1.02,-.519,.51,.16,'#f0e1bd','#66433d',54);
 const source=add(parent,new T.SphereGeometry(.125,18,14),gold,-1.48,1.57,-.40,true);
 const block=box(parent,blue,-.74,1.62,-.40,.30,.38,.18,.025,true);
 const screen=box(parent,cream,.17,1.63,-.43,.055,1.05,.15,.012,true);
 source.castShadow=false;block.castShadow=false;screen.castShadow=false;
 const rays=[0,1].map(()=>{let o=add(parent,new T.CylinderGeometry(.012,.012,1,8),gold);return o});
 const shadeGeo=new T.BufferGeometry();shadeGeo.setAttribute('position',new T.Float32BufferAttribute(new Array(12).fill(0),3));shadeGeo.setIndex([0,1,2,0,2,3]);
 const shade=add(parent,shadeGeo,new T.MeshBasicMaterial({color:0x35465c,transparent:true,opacity:.52,side:T.DoubleSide}));
 function segment(o,a,b){let d=b.clone().sub(a);o.position.copy(a).addScaledVector(d,.5);o.scale.y=d.length();o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 return t=>{
  let u=sm(t,11.8,14.6),sy=mix(1.52,1.79,u);source.position.y=sy;
  let sx=-1.48,bx=-.89,ex=.14,ratio=(ex-sx)/(bx-sx),top=sy+(1.81-sy)*ratio,bot=sy+(1.43-sy)*ratio;
  segment(rays[0],V(sx,sy,-.39),V(ex,top,-.39));segment(rays[1],V(sx,sy,-.39),V(ex,bot,-.39));
  let p=shadeGeo.attributes.position;p.setXYZ(0,bx,1.81,-.49);p.setXYZ(1,ex,top,-.49);p.setXYZ(2,ex,bot,-.49);p.setXYZ(3,bx,1.43,-.49);p.needsUpdate=true;shadeGeo.computeBoundingSphere();
 };
}

export async function start(){
 const renderer=new T.WebGLRenderer({canvas:document.getElementById('world'),antialias:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(1080,1920,false);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,9/16,.1,70);scene.background=new T.Color(0x987687);scene.fog=new T.Fog(0x987687,17,38);
 const hemi=new T.HemisphereLight(0xffe7d4,0x565b70,1.35);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffd3a0,2.2);sun.position.set(-4,7,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-8;sun.shadow.camera.right=8;sun.shadow.camera.top=8;sun.shadow.camera.bottom=-8;sun.shadow.bias=-.00035;scene.add(sun);
 const fill=new T.DirectionalLight(0xc5dfff,.72);fill.position.set(5,4,-4);scene.add(fill);
 const story=group(scene),lesson=group(scene),ambient=courtyard(story),diagram=classroom(lesson);
 const boy=makeActor(story,0),girl=makeActor(story,1),teacher=makeActor(lesson,2);
 for(const a of [boy,girl,teacher])a.root.scale.setScalar(.9);
 const bs=footShadows(story),gs=footShadows(story),ts=footShadows(lesson);
 const gift=group(story),paper=material(0xf0d3a0),red=material(0xad5354),cocoa=material(0x57332e);
 box(gift,cocoa,0,0,0,.40,.22,.14,.03,true);box(gift,paper,0,.004,.025,.36,.23,.12,.023,true);
 for(const x of [-.195,.195])box(gift,red,x,0,0,.045,.25,.16,.012,true);
 sign(gift,'CACAO',0,.005,.088,.31,.17,'#f2d19e','#783e40',64);
 const pointer=group(lesson),pointerWood=material(0x9d603e),pointerTip=material(0xe7ad59);
 add(pointer,new T.CylinderGeometry(.018,.018,.60,10),pointerWood,0,.27,0,true);
 add(pointer,new T.SphereGeometry(.029,10,8),pointerTip,0,.57,0);
 const blink=(t,a)=>Math.max(0,1-Math.abs(t-a)/.095);
 function arms(actor,index,target,weight){const j=actor.armJoints[index];solveTwoBone(actor.root,j.shoulder,j.elbow,target,V(index?1:-1,-1,-.15),.31,.3901,weight)}
 window.__renderAt=t=>{
  const isStory=t<8;story.visible=isStory;lesson.visible=!isStory;
  scene.background.setHex(isStory?0x987687:0x9ab9bf);scene.fog.color.copy(scene.background);sun.color.setHex(isStory?0xffd3a0:0xffe4bd);hemi.intensity=isStory?1.35:1.55;
  if(isStory){
   const yawB=.35,yawG=-.35,startB=V(-1.10,0,.03),endB=V(-.86,0,.13),startG=V(1.10,0,.03),endG=V(.86,0,.13);
   const bstep=stepTargets(startB,endB,yawB,.9,t,.65,2.55),gstep=stepTargets(startG,endG,yawG,.9,t,.8,2.7);
   boy.root.position.copy(startB).lerp(endB,bstep.progress);girl.root.position.copy(startG).lerp(endG,gstep.progress);boy.root.rotation.y=yawB;girl.root.rotation.y=yawG;
   let offer=sm(t,2.5,4.7),accept=sm(t,3.4,5.12),release=sm(t,5.6,6.9),draw=sm(t,5.6,7.3);
   boy.pose(t,{smile:.18+.26*sm(t,5.8,7.1),turn:.28*(1-sm(t,7.1,7.9)),gaze:.30,lookY:-.13,lean:.16*offer,performance:{blink:blink(t,1.2)+blink(t,6.7)}});
   girl.pose(t,{smile:.18+.60*sm(t,5.5,6.8),turn:-.28*(1-sm(t,7.1,7.9)),gaze:-.30,lookY:-.15,lean:.10*accept,performance:{blink:blink(t,2.7)+blink(t,6.2)}});
   plantFeet(boy,bstep.targets,yawB,bstep.pitches);plantFeet(girl,gstep.targets,yawG,gstep.pitches);bs(bstep.targets,yawB,bstep.lifts);gs(gstep.targets,yawG,gstep.lifts);
   const giftX=mix(boy.root.position.x+.28,0,offer),giftY=mix(1.15,1.20,offer),giftZ=mix(.42,.48,offer);
   const center=V(giftX,giftY,giftZ).lerp(V(.57,1.20,.40),draw);
   const giverTarget=(t<5.6?center.clone():V(0,1.20,.48)).add(V(-.16,-.10,-.075));
   const receiverTarget=center.clone().add(V(.16,-.10,-.075));
   arms(boy,1,giverTarget,1-release);arms(girl,0,receiverTarget,accept);
   gift.position.copy(center);gift.rotation.set(0,0,.025*Math.sin(t*1.7));ambient(t);
   if(t<3.1){cam.position.set(-.35+.08*t,2.6,9.0);cam.fov=44;cam.lookAt(V(0,1.08,-.6))}
   else if(t<6.2){cam.position.set(-.95+.12*(t-3.1),2.05,7.65);cam.fov=40;cam.lookAt(V(0,1.12,-.25))}
   else {cam.position.set(.75-.12*(t-6.2),2.45,8.4);cam.fov=42;cam.lookAt(V(.12,1.1,-.5))}
  }else{
   const q=t-8,yaw=-.18,base=V(1.02,0,.18);teacher.root.position.copy(base);teacher.root.rotation.y=yaw;
   teacher.pose(t,{smile:.48,turn:-.26+.23*sm(q,6.1,7.7),gaze:-.38,lookY:.04,bodyTurn:-.22,performance:{blink:blink(q,1.6)+blink(q,5.8)}});
   const steps=stepTargets(base,base,yaw,.9,t,8,9);plantFeet(teacher,steps.targets,yaw);ts(steps.targets,yaw);
   const gesture=sm(q,.4,2.0)*(1-sm(q,6.3,7.8));
   arms(teacher,0,V(.42,1.40,-.04),gesture);diagram(t);
   teacher.root.updateMatrixWorld(true);const grip=teacher.handAnchors[0].getWorldPosition(V());
   const aim=V(.10,1.52+.12*Math.sin(q*.8),-.48).sub(grip).normalize(),rest=V(-.30,-.92,-.05).normalize();
   const direction=rest.lerp(aim,gesture).normalize();pointer.position.copy(grip);pointer.quaternion.setFromUnitVectors(V(0,1,0),direction);
   if(q<3.5){cam.position.set(-.18,2.45,8.4);cam.fov=48;cam.lookAt(V(-.03,1.35,-.55))}
   else if(q<6.2){cam.position.set(.67,2.1,7.8);cam.fov=48;cam.lookAt(V(-.03,1.42,-.45))}
   else {cam.position.set(.10,2.45,8.2);cam.fov=48;cam.lookAt(V(-.03,1.35,-.5))}
  }
  cam.updateProjectionMatrix();renderer.render(scene,cam);
 };
 window.__renderAt(0);
}
