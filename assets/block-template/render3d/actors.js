import {T,V,group,box,add,material,tex,tube,rng,sm} from "./common.js";
import {eyeMotion} from "./eye-motion.js";

const skin=[material(0xb87e5c),material(0xc98c69),material(0x9f684c)];
const hair=[material(0x222334),material(0x352337),material(0x262137)],shine=[material(0x43445d),material(0x654357),material(0x59415a)];
const ink=material(0x26263a),white=material(0xf5e0ce),iris=material(0x354361),
  glint=material(0xffedce,{emissive:0x806e52,emissiveIntensity:.12}),lip=material(0x713a47),
  brass=material(0xf3bb67,{metalness:.35,roughness:.35}),sole=material(0xcfc3ac),shoe=material(0x2e3447);
function fabric(base,seed){
 const r=rng(seed);
 let map=tex(256,256,(c,w,h)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=3){c.fillStyle="rgba(255,255,255,.075)";c.fillRect(0,y,w,1)}
  for(let x=0;x<w;x+=4){c.fillStyle="rgba(16,22,39,.075)";c.fillRect(x,0,1,h)}
  for(let i=0;i<4500;i++){c.fillStyle=r()<.5?"rgba(255,255,255,.06)":"rgba(0,0,0,.08)";c.fillRect(r()*w,r()*h,1,1)}
 });return material(0xffffff,{map,roughness:.92});
}
const coat=[fabric("#247f91",4),fabric("#bd5968",8),fabric("#9771bd",22)],panel=[material(0x54a4aa),material(0xe08982),material(0xcba9e4)],
 pants=[fabric("#364563",12),fabric("#555079",16),fabric("#3d4c65",23)],bag=[material(0x3a526a),material(0x874f71),material(0x715744)];
const sphere=new T.SphereGeometry(1,16,12);
function oval(p,m,x,y,z,a,b,c){let o=add(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o}
function lock(p,m,coords,z,depth=.045){
 let s=new T.Shape();s.moveTo(coords[0][0],coords[0][1]);
 for(let i=1;i<coords.length;i++){let a=coords[i];if(a.length===6)s.bezierCurveTo(...a);else s.lineTo(...a)}s.closePath();
 let g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.012,bevelThickness:.012,curveSegments:8});
 return add(p,g,m,0,0,z,true);
}
function faceRig(h,id){
 let eyes=[],brows=[],cheeks=[];
 const lidMat=material(0x704149,{transparent:true,opacity:0,depthWrite:false});
 for(let side of [-1,1]){
  let e=group(h);e.position.set(side*.129,.327,.292);e.scale.set(.91,.89,.23);
  oval(e,ink,0,0,0,.077,.088,.012);
  oval(e,white,0,-.004,.008,.068,.075,.012);
  let pupil=group(e);pupil.position.z=.019;
  oval(pupil,iris,0,0,0,.043,.059,.010);
  oval(pupil,ink,0,.006,.006,.027,.046,.010);
  oval(pupil,glint,-.013,.030,.016,.013,.018,.006);
  oval(pupil,glint,.018,-.024,.015,.006,.008,.004);
  const x=side*.129;
  tube(h,lidMat,[[x-.059,.316,.307],[x,.309,.309],[x+.059,.316,.307]],.005);
  eyes.push({e,pupil});
  let b=group(h);b.position.set(side*.13,.456,.309);
  box(b,hair[id],0,0,0,.145,.028,.026,.012);brows.push({b,side});
  cheeks.push(oval(h,material(id?0xc78470:0xb6775d),side*.204,.212,.286,.060,.022,.003));
  for(let j=0;j<3;j++)oval(h,lip,side*(.163+j*.036),.223+(j%2)*.012,.290,.004,.004,.002);
 }
 const inside=material(0x392231);
 let mouth=group(h);mouth.position.set(0,.167,.303);
 let rim=oval(mouth,lip,0,0,0,.059,.024,.009);
 let opening=oval(mouth,inside,0,0,.006,.052,.019,.006);
 let teeth=oval(mouth,white,0,.008,.012,.038,.008,.004);
 let smile=tube(mouth,lip,[[-.062,.008,0],[-.03,-.014,.002],[0,-.021,.003],[.033,-.012,.002],[.061,.009,0]],.008);
 let neutral=tube(mouth,lip,[[-.049,0,0],[0,-.004,.002],[.048,0,0]],.007);
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 return (t,o)=>{
  let p=o.performance||{},happy=clamp((o.smile||0)+(p.smileDelta||0),0,1);
  let shock=o.surprise||0,anger=o.anger||0,shy=p.shy||0;
  const motion=eyeMotion(t,{seed:id*7+2,blink:p.blink,autoBlink:p.autoBlink!==false,
   gazeX:(o.gaze??(o.turn||0)*.35)+(p.gazeX||0),gazeY:(o.lookY||0)+(p.gazeY||0),
   attentionAt:p.attentionAt,idleGaze:p.idleGaze??1});
  lidMat.opacity=sm(motion.blink,.70,.96);
  for(let {e,pupil} of eyes){
   e.visible=motion.blink<.97;
   e.scale.y=.80*Math.max(.035,(1-motion.blink*.985)*(1+shock*.16-happy*.07));
   e.position.y=.327-motion.blink*.012;
   pupil.position.x=motion.x*.016;
   pupil.position.y=motion.y*.007;
  }
  for(let {b,side} of brows){
   b.position.y=.456+shock*.032+happy*.008-anger*.022+(p.brow||0)*side*.020;
   b.rotation.z=side*(-.04-shock*.22+anger*.36+happy*.04)+(o.skeptic||0)*.12+(p.brow||0)*.07;
  }
  for(let c of cheeks){c.scale.x=.060*(1+.16*shy+.08*happy);c.scale.y=.022*(1+.18*shy)}
  let v=p.viseme,amount=v?v.open:0,width=v?v.width:1;
  let talking=amount>.105,express=shock>.30&&!v;
  let isOpen=talking||express;
  let w=express?.043:.050*width,hgt=express?.029:.006+amount*.025;
  rim.visible=opening.visible=isOpen;
  rim.scale.set(w+.007,hgt+.004,.009);
  opening.scale.set(w,hgt,.006);
  teeth.visible=isOpen&&!express&&v.teeth>.55&&hgt>.009;
  if(teeth.visible){teeth.scale.set(w*.73,Math.min(.006,hgt*.28),.004);teeth.position.y=hgt*.46}
  smile.visible=!isOpen&&happy>.48;neutral.visible=!isOpen&&!smile.visible;
  mouth.rotation.z=-.06*shy;
 };
}

export function makeActor(parent,id=0){
 let root=group(parent),pelvis=group(root),torso=group(pelvis);
 box(torso,coat[id],0,.33,0,.78,.65,.43,.055,true);
 box(torso,sole,0,.025,0,.79,.045,.44,.015);
 box(torso,coat[id],0,.63,0,.37,.09,.40,.025);
 // Layered panels, seams, zip and small pocket details.
 for(let side of [-1,1]){
  if(id===0){let lapel=box(torso,panel[id],side*.21,.56,.225,.16,.17,.026,.018);lapel.rotation.z=side*.30}
  box(torso,bag[id],side*.30,.38,.235,.070,.47,.035,.015);
  box(torso,bag[id],side*.30,.64,-.03,.071,.053,.48,.015);
 }
 if(id!==1){
  box(torso,brass,0,.34,.224,.018,.55,.022,.005);
  box(torso,brass,0,.48,.248,.034,.054,.018,.006);
  for(let s of [-1,1]){
   box(torso,panel[id],s*.17,.19,.224,.22,.13,.025,.018);
   box(torso,coat[id],s*.17,.23,.244,.22,.026,.020,.008);
  }
 }else{
  let scarf=material(0xe6a35f);
  box(torso,scarf,0,.638,.015,.48,.13,.46,.035);
  let fold=box(torso,scarf,-.10,.52,.25,.16,.27,.065,.022);fold.rotation.z=-.22;
  for(let y of [.18,.31,.44])oval(torso,brass,.04,y,.239,.024,.024,.014);
  box(torso,panel[id],.17,.18,.228,.17,.12,.028,.015);
 }
 box(torso,bag[id],0,.30,-.33,.63,.64,.26,.065,true);
 box(torso,bag[id],0,.14,-.49,.49,.28,.16,.035,true);
 box(torso,brass,0,.23,-.577,.16,.026,.016,.004);
 let h=group(torso);h.position.y=.68;
 box(h,skin[id],0,.30,0,.60,.60,.57,.052,true);
 box(h,hair[id],0,.60,-.035,.63,.16,.63,.050,true);
 box(h,hair[id],0,.33,-.255,.59,.47,.14,.04,true);
 for(let s of [-1,1]){
  box(h,hair[id],s*.285,.36,-.065,.085,.40,.42,.032,true);
  let line=box(h,shine[id],s*.33,.36,-.04,.015,.25,.033,.007);line.rotation.x=s*.15;
 }
 // Sculpted, swept locks preserve the square head silhouette.
 if(id!==1){
  lock(h,hair[id],[[-.31,.62],[-.22,.67,.02,.70,.22,.65],[.30,.59],[.17,.45,.03,.43,-.08,.43],[-.02,.51],[-.18,.47,-.25,.48,-.31,.49]],.276);
  lock(h,shine[id],[[-.26,.62],[-.10,.66,.05,.67,.14,.64],[.02,.62,-.10,.59,-.22,.58]],.320,.010);
 }else{
  lock(h,hair[id],[[-.31,.62],[-.17,.70,.12,.70,.30,.60],[.30,.50],[.17,.54,.07,.56,-.02,.57],[-.13,.51,-.21,.44,-.28,.40]],.277);
  lock(h,shine[id],[[-.22,.62],[-.06,.68,.12,.66,.23,.61],[.05,.62,-.08,.60,-.21,.56]],.321,.010);
  for(let s of [-1,1])oval(h,brass,s*.321,.20,.04,.023,.040,.020);
 }
 let tail=group(h);tail.position.set(0,.35,-.31);
 if(id===1){
  box(tail,brass,0,.02,-.04,.30,.08,.17,.026);
  box(tail,hair[id],0,-.25,-.10,.53,.55,.20,.055,true);
  let end=box(tail,hair[id],.025,-.48,-.10,.41,.18,.18,.040,true);end.rotation.z=-.10;
  box(tail,shine[id],-.13,-.23,-.204,.035,.36,.015,.007);
 }else box(tail,hair[id],.08,.01,-.04,.36,.22,.19,.04,true);
 let face=faceRig(h,id),legs=[],arms=[];
 for(let s of [-1,1]){
  let hip=group(pelvis);hip.position.x=s*.19;
  box(hip,pants[id],0,-.17,0,.335,.36,.38,.030,true);
  let knee=group(hip);knee.position.y=-.34;
  box(knee,pants[id],0,-.17,0,.305,.35,.34,.027,true);
  let foot=group(knee);foot.position.y=-.34;
  box(foot,shoe,0,-.005,.070,.34,.14,.49,.032,true);
  box(foot,sole,0,-.083,.070,.35,.040,.50,.012);
  box(foot,panel[id],0,.062,.16,.27,.025,.12,.008);
  for(let z of [.13,.19])box(foot,sole,0,.079,z,.20,.013,.015,.004);
  legs.push({hip,knee,foot});
  let shoulder=group(torso);shoulder.position.set(s*.51,.55,0);
  box(shoulder,coat[id],0,-.155,0,.28,.34,.39,.045,true);
  let elbow=group(shoulder);elbow.position.y=-.31;
  box(elbow,coat[id],0,-.15,0,.245,.32,.35,.035,true);
  box(elbow,panel[id],0,-.285,0,.25,.07,.35,.018);
  box(elbow,skin[id],0,-.39,.008,.218,.20,.285,.035,true);
  box(elbow,skin[id],-s*.09,-.38,.10,.082,.12,.11,.022);
  arms.push({shoulder,elbow});
 }
 function pose(t,o={}){
  let walk=o.walk||0,dist=o.dist||0,shift=o.shift||0;
  let hipY=.776+walk*.006*Math.abs(Math.sin(dist/1.05*4*Math.PI));
  pelvis.position.set(shift*.018,hipY,0);
  torso.rotation.z=-shift*.055+Math.sin(t*2.4+id)*.008;torso.rotation.x=.018+walk*.05+(o.lean||0)*.1+Math.sin(t*2+id)*.006;
  torso.rotation.y=(o.bodyTurn||0)*.48;
  let perf=o.performance||{};
  h.rotation.set((o.nod||0)*.16+Math.sin(t*2.6+id)*.012+(perf.pitch||0),
   (o.turn||0)*.88+(perf.yaw||0),(o.tilt||0)*.13+(perf.roll||0));
  tail.rotation.x=.045*Math.sin(t*5)*walk+.025*Math.sin(t*2);
  face(t,o);
  for(let i=0;i<2;i++){
   let s=i?1:-1,phase=((dist/1.05+i*.5)%1+1)%1,stance=.62;
   let z,lift=0;
   if(phase<stance)z=.3255-phase*1.05;
   else {let v=(phase-stance)/(1-stance);z=-.3255+.651*sm(v,0,1);lift=.115*Math.sin(Math.PI*v)}
   z*=walk;lift*=walk;
   let down=hipY-(.103+lift),d=Math.min(.679,Math.hypot(down,z)),
    a=-Math.atan2(z,down)-Math.acos(Math.max(-1,Math.min(1,d/(2*.34)))),
    b=Math.PI-Math.acos(Math.max(-1,Math.min(1,(2*.34*.34-d*d)/(2*.34*.34))));
   legs[i].hip.rotation.x=a;legs[i].knee.rotation.x=b;legs[i].foot.rotation.x=-a-b;
   let g=o.arms?.[i]||0,wa=o.waves?.[i]||0,pt=o.points?.[i]||0,bp=o.backPoints?.[i]||0;
   arms[i].shoulder.rotation.set(-walk*Math.sin(dist/1.05*2*Math.PI+i*Math.PI)*.40-g*.94-wa*.18-pt*.54+bp*1.40,0,s*(.045+wa*(id===2?3.03+.05*Math.sin(t*8):2.15+.18*Math.sin(t*8))+pt*1.25+bp*.62-g*.43));
   arms[i].elbow.rotation.x=-g*.65-wa*.12-pt*.08;
   arms[i].elbow.rotation.z=s*wa*.23*Math.sin(t*9);
  }
 }
 const handAnchors=arms.map(a=>{const p=new T.Object3D();p.position.set(0,-.39,.008);a.elbow.add(p);return p});
 return {root,pose,pelvis,legJoints:legs,feet:legs.map(l=>l.foot),handAnchors,armJoints:arms};
}
