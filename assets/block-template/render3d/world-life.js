import {T,V,group,box,add,material,rng,sm,glowTexture} from './common.js';
import {makeActor} from './actors.js';
import {plantFeet,footShadows,solveTwoBone} from './rig.js';

// A closed path is a function of time returning {position: Vector3, yaw: radians}.
// Feet stay fixed during stance and move to the next step during swing.
export function addWalker(parent, path, {id=0,scale=.82,cycle=.92,phase=0}={}){
 const actor=makeActor(parent,id);actor.root.scale.setScalar(scale);
 const shadow=footShadows(parent), stance=.62;
 return {actor,update(t){
  const now=path(t),targets=[],pitches=[],lifts=[];
  actor.root.position.copy(now.position);actor.root.rotation.y=now.yaw;
  const gait=.72+.12*Math.sin((t/cycle+phase)*Math.PI*2);
  actor.pose(t,{walk:gait,dist:(t/cycle+phase)*1.05*scale,smile:.2,turn:.12*Math.sin(t*1.4)});
  function anchor(time,i){
   const p=path(time),v=V((i?1:-1)*.19*scale,0,.06*scale).applyAxisAngle(V(0,1,0),p.yaw);
   return p.position.clone().add(v).add(V(0,.103*scale,0));
  }
  for(let i=0;i<2;i++){
   const q=t/cycle+phase+i*.5, f=q-Math.floor(q);
   const start=t-f*cycle, a=anchor(start+stance*cycle*.5,i);
   const u=Math.max(0,(f-stance)/(1-stance)), ease=u*u*(3-2*u);
   const b=anchor(start+cycle+stance*cycle*.5,i);
   const lift=.085*scale*Math.sin(Math.PI*u)**2;
   targets.push(a.lerp(b,ease).add(V(0,lift,0)));
   pitches.push(-.12*Math.sin(Math.PI*2*u)*Math.sin(Math.PI*u));lifts.push(lift);
  }
  plantFeet(actor,targets,now.yaw,pitches);shadow(targets,now.yaw,lifts);
 }};
}

export function ellipsePath({x=0,z=0,rx=2,rz=.7,speed=.45,phase=0}={}){
 return t=>{const a=t*speed+phase,dx=rx*Math.cos(a),dz=-rz*Math.sin(a);
  return {position:V(x+rx*Math.sin(a),0,z+rz*Math.cos(a)),yaw:Math.atan2(dx,dz)};};
}

export function addContact(parent,x,z,w=.65,d=.65){
 const mat=new T.MeshBasicMaterial({map:glowTexture(),color:0x172131,transparent:true,opacity:.42,depthWrite:false});
 const o=add(parent,new T.PlaneGeometry(w,d),mat,x,.012,z);o.rotation.x=-Math.PI/2;return o;
}

export function makeParcel(parent){
 const g=group(parent),paper=material(0xd5a36e),band=material(0x9d4454);
 box(g,paper,0,0,0,.37,.25,.19,.025,true);
 box(g,band,0,0,0,.065,.26,.20,.009);
 box(g,band,0,0,0,.38,.045,.20,.009);
 return g;
}

// Grip points are world-space. Move the parcel continuously and blend both arms
// to the corresponding grip before releasing the giver.
export function reachGrip(actor,hand,point,weight=1){
 const j=actor.armJoints[hand];
 solveTwoBone(actor.root,j.shoulder,j.elbow,point,V(hand?1:-1,-1,-.15),.31,.3901,weight);
}

export function addMarketStall(parent,x=0,z=0){
 const g=group(parent);g.position.set(x,0,z);
 const wood=material(0x8e6146),trim=material(0x593e36),canvas=material(0xd89d59),red=material(0xa7504a);
 box(g,wood,0,.54,0,1.75,1.08,.66,.035,true);
 for(let k=0;k<7;k++)box(g,trim,-.75+k*.25,.54,.34,.018,.92,.018);
 box(g,trim,0,1.10,0,1.91,.10,.77,.025,true);
 for(const a of [-.82,.82])box(g,wood,a,1.30,-.20,.065,2.60,.065,.012,true);
 for(let k=0;k<8;k++){
  const roof=box(g,k%2?canvas:red,-.91+k*.26,2.56,0,.26,.075,1.02,.01,true);
  roof.rotation.x=.10;
 }
 for(let k=0;k<9;k++){
  const fruit=add(g,new T.SphereGeometry(.075,10,8),material(k%2?0xe9af4f:0x77a65a),-.65+(k%5)*.25,1.22,.02+Math.floor(k/5)*.19,true);
 }
 addContact(parent,x,z,2.5,1.3);return g;
}
