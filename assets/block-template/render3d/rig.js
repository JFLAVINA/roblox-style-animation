import {T,V,plane,tex,sm} from './common.js';

// Targets are in world coordinates. The pole is in the joint parent's coordinates.
export function solveTwoBone(root, first, second, target, pole, a, b, weight=1){
 if(weight<=0)return;
 root.updateMatrixWorld(true);
 const v=first.parent.worldToLocal(target.clone()).sub(first.position),length=v.length();
 if(length<1e-6)return;
 const dir=v.multiplyScalar(1/length),d=Math.max(Math.abs(a-b)+.0001,Math.min(a+b-.0001,length));
 const bend=pole.clone().addScaledVector(dir,-pole.dot(dir));
 if(bend.lengthSq()<1e-7)bend.copy(V(1,0,0)).addScaledVector(dir,-dir.x);
 bend.normalize();
 const along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along));
 const upper=dir.clone().multiplyScalar(along).addScaledVector(bend,height);
 const lower=dir.clone().multiplyScalar(d).sub(upper).normalize();
 const q1=new T.Quaternion().setFromUnitVectors(V(0,-1,0),upper.normalize());
 const q2=new T.Quaternion().setFromUnitVectors(V(0,-1,0),lower.applyQuaternion(q1.clone().invert()));
 first.quaternion.slerp(q1,weight);second.quaternion.slerp(q2,weight);
 root.updateMatrixWorld(true);
}

// Lower the hips when necessary so both ankle targets remain reachable.
export function plantFeet(actor,targets,yaw,pitches=[0,0]){
 actor.root.updateMatrixWorld(true);
 let drop=0;
 for(let i=0;i<2;i++){
  const leg=actor.legJoints[i],v=leg.hip.parent.worldToLocal(targets[i].clone()).sub(leg.hip.position);
  const horizontal=Math.hypot(v.x,v.z),down=Math.sqrt(Math.max(0,.6795**2-horizontal**2));
  drop=Math.max(drop,-v.y-down);
 }
 actor.pelvis.position.y-=Math.max(0,drop);actor.root.updateMatrixWorld(true);
 const worldFoot=new T.Quaternion();
 for(let i=0;i<2;i++){
  const leg=actor.legJoints[i];
  solveTwoBone(actor.root,leg.hip,leg.knee,targets[i],V(0,0,1),.34,.34);
  const parentQ=leg.foot.parent.getWorldQuaternion(new T.Quaternion());
  worldFoot.setFromEuler(new T.Euler(pitches[i],yaw,0,'YXZ'));
  leg.foot.quaternion.copy(parentQ.invert().multiply(worldFoot));
  actor.root.updateMatrixWorld(true);
 }
}

export function stepTargets(start,end,yaw,scale,t,startTime,endTime,groundY=0){
 const rot=new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw),targets=[],pitches=[],lifts=[],progress=[];
 const half=(endTime-startTime)/2;
 for(let i=0;i<2;i++){
  const a=startTime+i*half,b=a+half,u=Math.max(0,Math.min(1,(t-a)/half)),s=sm(t,a,b);
  const lift=.085*Math.sin(Math.PI*u)**2,offset=V((i?1:-1)*.19*scale,0,0).applyQuaternion(rot);
  const p=start.clone().lerp(end,s).add(offset);p.y=groundY+.103*scale+lift;
  targets.push(p);lifts.push(lift);progress.push(s);pitches.push(-.13*Math.sin(Math.PI*2*u)*Math.sin(Math.PI*u));
 }
 return {targets,pitches,lifts,progress:(progress[0]+progress[1])/2};
}

export function footShadows(parent){
 const map=tex(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2);g.addColorStop(0,'rgba(15,18,24,.85)');g.addColorStop(.52,'rgba(15,18,24,.55)');g.addColorStop(1,'rgba(15,18,24,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
 const shadows=[0,1].map(()=>{let mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});let p=plane(parent,mat,0,.008,0,.57,.68);p.rotation.x=-Math.PI/2;return p});
 return (targets,yaw,lifts=[0,0])=>shadows.forEach((p,i)=>{
  const forward=V(0,0,.06).applyAxisAngle(V(0,1,0),yaw);p.position.set(targets[i].x+forward.x,.008,targets[i].z+forward.z);
  p.rotation.order='YXZ';p.rotation.set(-Math.PI/2,0,yaw);p.material.opacity=.82*(1-Math.min(.75,lifts[i]*6));
 });
}
