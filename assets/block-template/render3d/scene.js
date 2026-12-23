import {T,V,group,rng,sm,material,add,box,tex,glowTexture} from "./common.js";
import {buildWorld} from "./world.js";
import {makeAvatar} from "./rigs.js";
import {cameraPath} from "./camera-path.js";
function atmosphere(scene){
 let r=rng(423),map=glowTexture();
 let n=72,mat=new T.MeshBasicMaterial({map,color:0xa6d8ee,transparent:true,opacity:.105,depthWrite:false,blending:T.NormalBlending,side:T.DoubleSide});
 let cloud=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,n);cloud.frustumCulled=false;scene.add(cloud);
 let sparks=new T.InstancedMesh(new T.OctahedronGeometry(1,0),material(0xc5eff8,{emissive:0x355b76,emissiveIntensity:.6}),80);
 sparks.frustumCulled=false;scene.add(sparks);
 let a=Array.from({length:n},()=>({u:r(),x:r()-.5,y:r()-.5,z:r()-.5,s:r()}));
 let b=Array.from({length:80},()=>({u:r(),x:r()-.5,y:r()-.5,z:r()-.5,s:r()})),d=new T.Object3D();
 return (t,from,to,force,cam)=>{
  cloud.visible=sparks.visible=force>.002;if(force<=.002)return;
  for(let i=0;i<n;i++){
   let q=a[i],u=(q.u+t*.37)%1,k=Math.sin(Math.PI*u),v=from.clone().lerp(to,u);
   v.add(V(q.x*u*.43+Math.sin(t*1.8+i)*u*.06,q.y*u*.47,q.z*u*.34));
   d.position.copy(v);d.quaternion.copy(cam.quaternion);let z=(.10+u*(.32+q.s*.24))*force*k;
   d.scale.set(z*1.7,z,1);d.updateMatrix();cloud.setMatrixAt(i,d.matrix);
  }
  cloud.instanceMatrix.needsUpdate=true;
  for(let i=0;i<80;i++){
   let q=b[i],u=(q.u+t*.41)%1,k=Math.sin(Math.PI*u),v=from.clone().lerp(to,u);
   v.add(V(q.x*u*.42,q.y*u*.50,q.z*u*.35));d.position.copy(v);
   d.rotation.set(t+i,i*.3,.6);let s=(.003+q.s*.007)*force*k;d.scale.set(s,s*1.9,s);d.updateMatrix();sparks.setMatrixAt(i,d.matrix);
  }
  sparks.instanceMatrix.needsUpdate=true;
 };
}
function contact(scene,x,z,w,d){
 let t=glowTexture(),mat=new T.MeshBasicMaterial({map:t,color:0x101729,transparent:true,opacity:.66,depthWrite:false});
 let m=add(scene,new T.PlaneGeometry(w,d),mat,x,.018,z);m.rotation.x=-Math.PI/2;return m;
}
function frostDetail(scene){
 let r=rng(791);
 let map=tex(256,256,(c,w,h)=>{
  c.clearRect(0,0,w,h);c.translate(w/2,h/2);c.lineCap="round";
  function branch(x,y,a,l,n){
   if(n<1)return;
   let X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;
   c.strokeStyle="rgba(177,225,245,"+(.22+n*.09)+")";c.lineWidth=n*.6;
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
   branch(X,Y,a+(r()-.5)*.08,l*.70,n-1);
   for(let s of [-1,1])branch(x+(X-x)*.62,y+(Y-y)*.62,a+s*.76,l*.46,n-1);
  }
  for(let j=0;j<7;j++)branch(0,0,j/7*Math.PI*2,30+r()*15,5);
 });
 let patches=[];
 for(let j=0;j<7;j++){
  let mat=new T.MeshBasicMaterial({map,color:0xbde8ff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  let p=add(scene,new T.PlaneGeometry(.58,.50),mat);p.rotation.x=-Math.PI/2;p.rotation.z=j%2?.16:-.16;
  let u=j/6;p.position.set(1.50-1.12*u+(j%2?.13:-.13),.027,-3.75+3.5*u);patches.push(p);
 }
 return t=>patches.forEach((p,j)=>{
  let a=sm(t,.9+j*.31,1.5+j*.31);p.material.opacity=a*.61;p.scale.setScalar(.45+a*.55);
 });
}

export async function start(){
 let renderer=new T.WebGLRenderer({canvas:document.querySelector("#world"),antialias:true,preserveDrawingBuffer:true,powerPreference:"high-performance"});
 renderer.setSize(720,1280,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 let scene=new T.Scene();scene.background=new T.Color(0x536b89);scene.fog=new T.FogExp2(0x526b88,.027);
 let cam=new T.PerspectiveCamera(38,9/16,.06,100);
 scene.add(new T.HemisphereLight(0xc7defe,0x736180,1.35));
 let key=new T.DirectionalLight(0xb5d9ff,2.45);key.position.set(3.0,7,-5.3);key.target.position.set(0,0,0);key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.camera.near=.5;key.shadow.camera.far=24;key.shadow.bias=-.00035;key.shadow.normalBias=.024;scene.add(key,key.target);
 let fill=new T.DirectionalLight(0xb6bdfa,.78);fill.position.set(-4,3.5,5);scene.add(fill);
 let rim=new T.DirectionalLight(0x83caff,.42);rim.position.set(3.0,2.5,-4.0);scene.add(rim);
 let world=buildWorld(scene),ghost=makeAvatar(scene,true),man=makeAvatar(scene,false),air=atmosphere(scene),rime=frostDetail(scene);
 let sh1=contact(scene,0,0,1.45,1.10),sh2=contact(scene,-1.13,.15,1.65,1.28);
 man.root.position.set(-1.14,0,.14);man.root.rotation.y=1.11;
 function cameraAt(pos,target,fov,roll=0){
  cam.position.set(...pos);cam.up.set(0,1,0);cam.lookAt(V(...target));cam.rotateZ(roll);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 }
 function render(t){
  world.update(t);rime(t);
  let walk=sm(t,.12,3.2),reach=sm(t,3.3,6.25),shock=sm(t,6.65,7.55),cold=sm(t,5.65,6.8)*(1-sm(t,9.4,10)*.45);
  let gx=1.55-1.13*walk,gz=-4.85+4.64*walk,gait=Math.sin(Math.PI*walk)**.45;
  ghost.root.position.set(gx,.012*Math.abs(Math.sin(t*10.5))*gait,gz);
  ghost.root.rotation.y=-.24-(1.00)*sm(t,1.8,3.3);
  ghost.pose(t,{walk:gait,reach:reach*.96,nod:.13+reach*.48,turn:-.05-reach*.15,
    face:{gazeX:-.75,anger:reach*.25}});
  man.pose(t,{shock,turn:.08+sm(t,1.8,3.1)*.18,nod:0,
    face:{fear:shock,gazeX:.85*sm(t,1.7,3.1)}});
  sh1.position.x=gx;sh1.position.z=gz;sh1.material.opacity=.65*walk;
  cameraPath(t,[
    [3.2,[.24,1.66,8.45],[.12,1.60,8.10],[-.12,1.36,-.34],[-.12,1.36,-.34],41,-.008],
    [6.35,[-1.58,1.70,1.82],[-1.48,1.72,1.77],[.06,1.61,-.10],[.06,1.575,-.10],38,.006],
    [10,[-.23,1.52,2.78],[-.13,1.54,2.68],[-1.15,1.35,.12],[-1.15,1.35,.12],36,-.015]
  ],cameraAt);
  scene.updateMatrixWorld(true);
  let from=ghost.head.localToWorld(V(0,.16,.29)),to=man.head.localToWorld(V(.07,.28,.28));
  air(t,from,to,cold,cam);
  renderer.render(scene,cam);
 }
 window.__renderAt=render;render(0);
}
