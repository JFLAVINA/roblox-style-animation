import {T,V,group,rng,sm,material,add,box,tex,plane} from "./common.js";
import {makeExpression} from "./expression.js";
const ink=material(0x263047),hair=material(0x20283f),hairHi=material(0x384964),silver=material(0x8a8791);
const gold=material(0xb79568,{metalness:.24}),dark=material(0x253047);
const skinIce=material(0xc2e0e8),skinWarm=material(0xd3a577),eyeMat=material(0x1d2c43);
const white=material(0xd6e7ed),sleeve=material(0x9bbfd2),blue=material(0x526d89);
function clothing(ghost){
 let r=rng(ghost?84:39);
 return tex(512,512,(c,w,h)=>{
  c.fillStyle=ghost?"#c2dce7":"#344e6c";c.fillRect(0,0,w,h);
  for(let i=0;i<2300;i++){
   c.fillStyle=r()>.5?"rgba(255,255,255,.08)":"rgba(13,32,62,.08)";
   c.fillRect(r()*w,r()*h,1+r()*4,1);
  }
  if(ghost){
   c.strokeStyle="rgba(74,124,157,.28)";c.lineWidth=2;
   for(let y=0;y<550;y+=44)for(let x=-40;x<550;x+=52)for(let rad of [8,15,23]){
    c.beginPath();c.arc(x+(Math.floor(y/44)%2)*26,y,rad,Math.PI,2*Math.PI);c.stroke();
   }
   c.fillStyle="#6a8da7";c.beginPath();c.moveTo(20,0);c.lineTo(100,0);c.lineTo(356,339);c.lineTo(293,390);c.closePath();c.fill();
   c.fillStyle="#91b4c8";c.beginPath();c.moveTo(415,0);c.lineTo(495,0);c.lineTo(200,397);c.lineTo(133,347);c.closePath();c.fill();
   c.strokeStyle="#e7f1ef";c.lineWidth=7;c.beginPath();c.moveTo(444,0);c.lineTo(164,370);c.stroke();
   c.fillStyle="#456783";c.fillRect(0,355,w,100);c.fillStyle="#88a9bb";c.fillRect(0,366,w,6);c.fillRect(0,438,w,5);
   c.fillStyle="#b7cbd3";c.beginPath();c.moveTo(248,378);c.lineTo(270,407);c.lineTo(248,432);c.lineTo(226,407);c.closePath();c.fill();
  }else{
   c.fillStyle="#506c86";c.beginPath();c.moveTo(12,0);c.lineTo(118,0);c.lineTo(350,356);c.lineTo(295,395);c.closePath();c.fill();
   c.fillStyle="#788ba0";c.beginPath();c.moveTo(421,0);c.lineTo(499,0);c.lineTo(194,400);c.lineTo(143,358);c.closePath();c.fill();
   c.fillStyle="#796b55";c.beginPath();c.moveTo(0,0);c.lineTo(512,0);c.lineTo(512,178);c.quadraticCurveTo(255,225,0,177);c.closePath();c.fill();
   c.strokeStyle="#a3926e";c.lineWidth=3;
   for(let x=-20;x<550;x+=9){c.beginPath();c.moveTo(x,0);c.lineTo(x-15,190);c.stroke()}
   c.strokeStyle="#514b46";c.lineWidth=6;
   for(let y of [48,92,140,178]){c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(250,y+25,512,y);c.stroke()}
   c.fillStyle="#26384f";c.fillRect(0,440,512,72);c.fillStyle="#8094a4";c.fillRect(0,448,512,5);
  }
 });
}
const ghostCloth=material(0xffffff,{map:clothing(true)}),oldCloth=material(0xffffff,{map:clothing(false)});
function front(p,mat,z,w,h,y){return plane(p,mat,0,y,z,w,h)}
function makeLeg(p,s,ghost){
 let hip=group(p);hip.position.set(s*.215,.78,0);
 box(hip,ghost?sleeve:blue,0,-.32,0,.36,.64,.40,.022,true);
 box(hip,ghost?blue:dark,0,-.668,.041,.37,.17,.50,.022,true);
 return hip;
}
function seatedLeg(p,s){
 let hip=group(p);hip.position.set(s*.21,.415,0);
 box(hip,blue,0,-.175,0,.35,.37,.40,.022,true);
 let knee=group(hip);knee.position.y=-.36;
 box(knee,blue,0,-.17,0,.33,.36,.38,.022,true);
 box(knee,dark,0,-.35,.045,.35,.15,.48,.022,true);
 hip.rotation.x=-1.30;knee.rotation.x=1.04;
 return hip;
}
function arm(p,s,ghost){
 let shoulder=group(p);shoulder.position.set(s*.55,.56,0);
 box(shoulder,ghost?white:blue,0,-.18,0,.29,.39,.42,.023,true);
 let elbow=group(shoulder);elbow.position.y=-.37;
 box(elbow,ghost?sleeve:blue,0,-.14,0,.29,.31,.41,.022,true);
 box(elbow,ghost?blue:dark,0,-.285,0,.30,.075,.42,.012,true);
 let hand=group(elbow);hand.position.y=-.35;
 box(hand,ghost?skinIce:skinWarm,0,-.075,0,.24,.22,.34,.022,true);
 return {shoulder,elbow,hand};
}
export function makeAvatar(scene,ghost){
 let root=group(scene),hip=group(root);hip.position.y=ghost?.78:.415;
 let torso=group(hip);
 box(torso,ghost?white:blue,0,.33,0,.83,.67,.43,.035,true);
 front(torso,ghost?ghostCloth:oldCloth,.220,.79,.635,.33);
 if(ghost){
  box(hip,white,0,-.215,0,.90,.57,.49,.025,true);
  box(hip,blue,0,.007,0,.93,.11,.515,.015,true);
  for(let s of [-1,1])box(hip,sleeve,s*.415,-.22,0,.045,.53,.47,.01);
 }
 let head=group(torso);head.position.y=.68;
 box(head,ghost?skinIce:skinWarm,0,.29,0,.58,.58,.55,.032,true);
 let face=makeExpression(head,{ghost,older:!ghost,seed:ghost?6:3});
 let hairBack=group(head);
 if(ghost){
  box(hairBack,hair,0,.32,-.27,.61,.60,.20,.018,true);
  box(head,hair,0,.566,-.015,.63,.16,.58,.025,true);
  for(let s of [-1,1]){
   let lock=box(head,hair,s*.278,.23,-.01,.11,.58,.56,.018,true);
   for(let j=0;j<3;j++){box(head,hairHi,s*.335,.25,-.19+j*.14,.012,.39,.025,.004);}
   let bang=box(head,hair,s*.135,.557,.276,.26,.075,.065,.010,true);bang.rotation.z=s*.07;
  }
  box(head,hairHi,-.07,.63,-.045,.39,.024,.46,.009);
  for(let x of [-.21,-.09,.03,.15])box(head,hairHi,x,.645,-.06,.022,.012,.42,.004);
  // Broad, segmented locks fall behind the shoulders.
  box(hairBack,hair,0,-.05,-.27,.61,.48,.16,.018,true);
  box(hairBack,hair,0,-.48,-.30,.55,.44,.15,.018,true);
  for(let x of [-.23,0,.23])box(hairBack,hairHi,x,-.19,-.385,.034,.64,.012,.006);
 }else{
  box(head,silver,0,.56,-.03,.61,.16,.56,.018,true);
  box(head,silver,0,.64,-.16,.26,.17,.28,.025,true);
  for(let s of [-1,1])box(head,silver,s*.279,.35,-.04,.08,.38,.45,.015);
  box(head,silver,0,.105,.273,.34,.14,.045,.012);
  for(let x of [-.12,-.04,.04,.12])box(head,hairHi,x,.105,.3,.009,.10,.006);
 }
 let arms=[arm(torso,-1,ghost),arm(torso,1,ghost)];
 let legs=ghost?[makeLeg(root,-1,true),makeLeg(root,1,true)]:[seatedLeg(root,-1),seatedLeg(root,1)];
 let frost=[];
 if(!ghost){
  let g=new T.OctahedronGeometry(1,0),m=material(0xa5dbed,{emissive:0x254c68,emissiveIntensity:.45});
  let rand=rng(76);
  for(let i=0;i<30;i++){
   let o=add(head,g,m,.06+rand()*.20,.12+rand()*.27,.288+rand()*.01);
   o.rotation.set(rand()*1.5,rand()*1.5,rand()*1.5);
   frost.push({o,s:.006+rand()*.013,delay:rand()*.5});
  }
 }
 function pose(t,opt={}){
  let walk=opt.walk||0,phase=t*10.5,reach=opt.reach||0,shock=opt.shock||0;
  torso.rotation.x=(ghost?.02:.04)+reach*.21-shock*.29+Math.sin(t*2.4)*.012;
  torso.rotation.z=ghost?Math.sin(phase)*walk*.045:shock*.12;
  head.rotation.set((opt.nod||0)*.38-shock*.12,(opt.turn||0)+Math.sin(t*1.8)*.018,ghost?-reach*.05:shock*.10);
  hairBack.rotation.x=ghost?Math.sin(t*3)*.055+walk*Math.sin(phase)*.035:0;
  face.pose(t,{fear:shock*.88,...(opt.face||{})});
  if(ghost){
   for(let i=0;i<2;i++){
    let s=i?1:-1;
    legs[i].rotation.x=s*Math.sin(phase)*walk*.60;
    arms[i].shoulder.rotation.set(s*Math.sin(phase)*walk*.48-reach*(i?.16:1.2),0,s*(.06+reach*.08));
    arms[i].elbow.rotation.x=-reach*(i?.05:.20);
   }
  }else{
   for(let i=0;i<2;i++){
    let s=i?1:-1;
    arms[i].shoulder.rotation.set(-shock*(i?.42:1.05),0,s*(.07+shock*.12));
    arms[i].elbow.rotation.x=-shock*(i?.6:1.3);
   }
  }
  for(let q of frost){let z=sm(t,7.0+q.delay,8.9+q.delay);q.o.visible=z>.01;q.o.scale.set(q.s*z,q.s*z*1.6,q.s*z*.7)}
 }
 return {root,hip,torso,head,pose};
}
