import {T,V,group,rng,sm,material,add,box,tex,plane,tube,glowTexture} from "./common.js";
export function buildWorld(scene){
 const r=rng(761),woodTex=tex(512,512,(c,w,h)=>{
  c.fillStyle="#bdada9";c.fillRect(0,0,w,h);
  for(let i=0;i<2200;i++){
   let x=r()*w,y=r()*h,l=8+r()*105;
   c.strokeStyle=r()>.48?"rgba(53,39,45,.15)":"rgba(247,218,186,.18)";c.lineWidth=.4+r()*1.8;
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y-2-r()*3,x+l*.72,y+2,x+l,y);c.stroke();
  }
  for(let i=0;i<7;i++){
   let x=r()*w,y=r()*h;
   for(let j=1;j<5;j++){c.strokeStyle="rgba(55,38,40,.12)";c.lineWidth=1;c.beginPath();c.ellipse(x,y,j*5,j*1.4,0,0,Math.PI*2);c.stroke()}
  }
 });
 woodTex.wrapS=woodTex.wrapT=T.RepeatWrapping;
 const wood=[0x72515a,0x78565d,0x674d57,0x805d60].map(c=>material(c,{map:woodTex}));
 const trim=material(0x493742,{map:woodTex}),edge=material(0x9c7269,{map:woodTex}),floor=material(0x76616a,{map:woodTex});
 const dark=material(0x302a39),gold=material(0xb58a62,{metalness:.35,roughness:.54}),paper=material(0xffffff,{map:tex(512,384,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#52779a");g.addColorStop(.56,"#87adc2");g.addColorStop(1,"#6b8fa5");c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle="rgba(47,76,104,.33)";c.beginPath();c.moveTo(0,h*.77);for(let x=0;x<=w;x+=18)c.lineTo(x,h*(.68+.09*Math.sin(x*.039)+.055*Math.sin(x*.078)));c.lineTo(w,h);c.lineTo(0,h);c.fill();
  let q=rng(91);for(let i=0;i<4200;i++){c.fillStyle=q()>.5?"rgba(235,247,247,.13)":"rgba(37,65,86,.12)";c.fillRect(q()*w,q()*h,.7+q()*2,.8)}
 }),emissive:0x243e5c,emissiveIntensity:.16});
 const room=group(scene);
 box(room,trim,0,-.17,.6,8.4,.25,10.3,0,true);
 for(let i=0;i<24;i++){
  let x=-4.02+i*.35;
  box(room,floor,x,-.025,.65,.342,.05,10.1,0,false);
 }
 // Back wall is assembled around a shoji window and the doorway.
 for(let j=0;j<12;j++){
  let y=.13+j*.27;
  for(let [a,b] of [[-4.2,-2.75],[-.9,.70],[2.43,4.2]])
   box(room,wood[(j+Math.floor(r()*3))%4],(a+b)/2,y,-3.65,b-a,.262,.20,0,false);
  if(y<1.18)box(room,wood[j%4],-1.83,y,-3.65,1.84,.262,.20);
  if(y>2.72)box(room,wood[(j+1)%4],1.56,y,-3.65,1.75,.262,.20);
  if(y>2.72)box(room,wood[j%4],-1.83,y,-3.65,1.84,.262,.20);
 }
 for(let x of [-4.15,-2.79,-.86,.66,2.47,4.15]){
  box(room,trim,x,1.55,-3.48,.13,3.15,.18,.018,true);
  box(room,edge,x-.046,1.55,-3.373,.018,3.05,.012);
 }
 for(let y of [.14,2.87,3.14])box(room,trim,0,y,-3.44,8.4,.14,.24,.014,true);
 box(room,wood[2],0,4.17,-3.65,8.4,2.1,.20);
box(room,wood[2],0,3.35,.65,8.4,.20,10.2,0,false);
// Side walls and ceiling beams frame the view.
 for(let side of [-1,1]){
  box(room,wood[2],side*4.22,1.6,.7,.20,3.3,8.7);
  for(let z=-3.2;z<5;z+=1.15){
   box(room,trim,side*4.06,1.58,z,.17,3.18,.13,.01,true);
   box(room,edge,side*3.963,1.58,z,.013,3.0,.025);
  }
 }
 for(let z of [-3.4,-1.2,1.1,3.4])box(room,trim,0,3.15,z,8.2,.20,.19,.01,true);
  // Delicate frost clings to the outer edges of the paper window.
 let rimeMap=tex(512,384,(c,w,h)=>{
  let q=rng(347);c.clearRect(0,0,w,h);c.lineCap="round";
  function twig(x,y,a,l,n){
   if(n<1)return;
   let X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;
   c.strokeStyle="rgba(191,228,242,"+(.14+n*.055)+")";c.lineWidth=n*.56;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
   twig(X,Y,a+(q()-.5)*.2,l*.72,n-1);
   for(let s of [-1,1])twig(x+(X-x)*.6,y+(Y-y)*.6,a+s*.75,l*.46,n-1);
  }
  for(let i=0;i<15;i++)twig(i*w/14,h-3,-Math.PI/2+(q()-.5)*.9,15+q()*15,4);
  for(let i=0;i<9;i++)twig(i*w/8,3,Math.PI/2+(q()-.5)*1.1,11+q()*12,4);
 });
 let rime=add(room,new T.PlaneGeometry(1.78,1.41),new T.MeshBasicMaterial({map:rimeMap,transparent:true,opacity:.78,depthWrite:false}),-1.82,1.98,-3.565);
// Luminous shoji lattice with a soft blue paper surface.
 box(room,paper,-1.82,1.98,-3.60,1.80,1.43,.04);
 for(let i=0;i<7;i++)box(room,trim,-2.71+i*.295,1.98,-3.48,.027,1.50,.055);
 for(let i=0;i<5;i++)box(room,trim,-1.82,1.26+i*.36,-3.47,1.83,.026,.055);
 box(room,edge,-1.82,1.21,-3.44,2.02,.09,.23,.01);
 // Door pivots outward from the right jamb.
 const hinge=group(room);hinge.position.set(2.40,0,-3.53);
 box(hinge,wood[1],-.84,1.35,0,1.68,2.7,.13,.015,true);
 for(let i=0;i<7;i++)box(hinge,trim,-1.57+i*.235,1.35,.077,.018,2.62,.012);
 for(let y of [.25,1.38,2.49])box(hinge,trim,-.84,y,.095,1.62,.105,.065,.008);
 box(hinge,gold,-1.46,1.29,.13,.10,.23,.055,.015);
 let handle=add(hinge,new T.TorusGeometry(.075,.018,6,14),gold,-1.46,1.23,.18);
 for(let y of [.32,2.33])box(hinge,dark,-.06,y,.09,.18,.12,.07,.008);
 // Woven floor mat and inset border.
 const matTex=tex(256,256,(c,w,h)=>{
  c.fillStyle="#a58a6e";c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=3){c.fillStyle=y%6?"#998066":"#b39a7d";c.fillRect(0,y,w,1)}
  c.strokeStyle="#584652";c.lineWidth=14;c.strokeRect(5,5,w-10,h-10);
  c.strokeStyle="#d0ad85";c.lineWidth=2;c.strokeRect(13,13,w-26,h-26);
 });
 let mat=add(room,new T.PlaneGeometry(3.8,2.6),material(0xc2a58c,{map:matTex}),-.45,.008,.05);
 mat.rotation.x=-Math.PI/2;
 // Lantern with glowing paper, ribs and a warm pool of light.
 let lamp=group(room);lamp.position.set(-2.25,0,-1.85);
 box(lamp,trim,0,.07,0,.47,.14,.47,.035,true);
 box(lamp,gold,0,.18,0,.32,.07,.32,.02);
 const lampMat=material(0xffc578,{emissive:0xff9e42,emissiveIntensity:2.1});
 box(lamp,lampMat,0,.52,0,.31,.60,.31,.025);
 for(let x of [-.18,.18])for(let z of [-.18,.18])box(lamp,trim,x,.51,z,.035,.68,.035,.006);
 box(lamp,trim,0,.85,0,.46,.10,.46,.018,true);
 box(lamp,gold,0,.93,0,.18,.07,.18,.015);
 let lampLight=new T.PointLight(0xffb263,16,5,2);lampLight.position.set(-2.25,.72,-1.68);scene.add(lampLight);
 let pool=add(room,new T.PlaneGeometry(3.7,3.7),new T.MeshBasicMaterial({map:glowTexture(),color:0xe99b58,transparent:true,opacity:.19,depthWrite:false,blending:T.AdditiveBlending}),-2.25,.014,-1.85);pool.rotation.x=-Math.PI/2;
let halo=new T.Sprite(new T.SpriteMaterial({map:glowTexture(),color:0xffb164,transparent:true,opacity:.14,depthWrite:false,blending:T.AdditiveBlending}));
 halo.position.copy(lampLight.position);halo.scale.set(1.8,1.8,1);scene.add(halo);
  // A wall lantern lights the wooden post between the shoji and the doorway.
 let wallLamp=group(room);wallLamp.position.set(-.07,1.92,-3.33);
 box(wallLamp,trim,0,0,0,.40,.62,.08,.025);
 box(wallLamp,lampMat,0,0,.12,.25,.43,.18,.018);
 for(let x of [-.14,.14])for(let z of [.03,.22])box(wallLamp,trim,x,0,z,.025,.48,.025,.005);
 for(let y of [-.24,.24])box(wallLamp,gold,0,y,.13,.32,.045,.24,.009);
 let wallLight=new T.PointLight(0xffa95f,3.5,3.4,2);wallLight.position.set(-.07,1.92,-3.0);scene.add(wallLight);
// Snowy terrain, ridges and snow-covered conifers beyond the doorway.
 const snow=material(0xaec9d8,{roughness:1,flatShading:true}),ice=material(0x6b91aa,{flatShading:true}),pine=material(0x254b5b,{flatShading:true}),cap=material(0xb9d6de,{flatShading:true});
 box(scene,snow,0,-.34,-22,70,.4,39);
 const ico=new T.IcosahedronGeometry(1,0),d=new T.Object3D();
 function inst(geo,mat,items,shadow=false){
  let o=new T.InstancedMesh(geo,mat,items.length);
  for(let i=0;i<items.length;i++){
   let q=items[i];d.position.set(...q.p);d.scale.set(...q.s);d.rotation.set(...(q.r||[0,0,0]));d.updateMatrix();o.setMatrixAt(i,d.matrix);
   if(q.c)o.setColorAt(i,new T.Color(q.c));
  }
  o.castShadow=shadow;o.receiveShadow=true;scene.add(o);return o;
 }
 let banks=[];
 for(let i=0;i<52;i++)banks.push({p:[(r()-.5)*32,-.05-r()*.16,-4-r()*21],s:[.7+r()*2,.14+r()*.39,.7+r()*1.7],r:[0,r()*6.28,0]});
 inst(ico,snow,banks);
 let trunks=[],leaves=[],tips=[];
 for(let i=0;i<63;i++){
  let x=(r()-.5)*37,z=-7-r()*24,y=-.12,h=1.0+r()*2.7;
  if(Math.abs(x-1.5)<1.7&&z> -9)continue;
  trunks.push({p:[x,y+h*.13,z],s:[.08*h,.28*h,.08*h]});
  for(let j=0;j<3;j++){
   let yy=y+h*(.39+j*.19),sz=h*(.32-j*.060);
   leaves.push({p:[x,yy,z],s:[sz,h*.38,sz],r:[0,r()*6.28,0]});
   tips.push({p:[x,yy+h*.105,z],s:[sz*.68,h*.23,sz*.68],r:[0,0,0]});
  }
 }
 inst(new T.CylinderGeometry(1,1,1,5),wood[2],trunks);
  // Near trees frame the open doorway.
 for(let [x,z,h] of [[2.85,-7.4,3.4],[.15,-8.5,2.8],[3.8,-10.2,3.7]]){
  trunks.push({p:[x,h*.12-.12,z],s:[h*.075,h*.3,h*.075]});
  for(let j=0;j<3;j++){
   let yy=-.12+h*(.39+j*.19),sz=h*(.32-j*.060);
   leaves.push({p:[x,yy,z],s:[sz,h*.38,sz],r:[0,j*.4,0]});
   tips.push({p:[x,yy+h*.105,z],s:[sz*.68,h*.23,sz*.68]});
  }
 }
 inst(new T.ConeGeometry(1,1,6),pine,leaves);
 inst(new T.ConeGeometry(1,1,6),cap,tips);
 let mountain=material(0x647c99,{flatShading:true});
 let ridge=[];
 for(let i=0;i<16;i++)ridge.push({p:[-36+i*5,-1,-32-r()*5],s:[4+r()*4,4+r()*8,3+r()*3],r:[0,r()*6,0]});
 inst(new T.IcosahedronGeometry(1,0),mountain,ridge);
 const skytex=tex(512,512,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,"#14233e");g.addColorStop(.55,"#526d91");g.addColorStop(1,"#9cbace");c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<155;i++){c.fillStyle="rgba(220,235,249,"+(.25+r()*.6)+")";c.fillRect(r()*w,r()*h*.77,1+r()*1.5,1+r()*1.5)}
 });
 let sky=plane(scene,new T.MeshBasicMaterial({map:skytex,fog:false}),0,5,-44,90,45);
 let moon=add(scene,new T.CircleGeometry(2.0,40),new T.MeshBasicMaterial({color:0xc9deeb,fog:false}),7.5,5.1,-39);
 let moonGlow=new T.Sprite(new T.SpriteMaterial({map:glowTexture(),color:0xa6d7ff,transparent:true,opacity:.38,depthWrite:false,blending:T.AdditiveBlending,fog:false}));
 moonGlow.position.set(7.5,5.1,-39.1);moonGlow.scale.set(13,13,1);scene.add(moonGlow);
 const snowGeo=new T.OctahedronGeometry(1,0),snowMat=material(0xd8ecf6,{emissive:0x21384b,emissiveIntensity:.25});
 let snowData=Array.from({length:470},()=>({x:(r()-.5)*27,y:r()*9,z:-4-r()*25,s:.006+r()*.020,p:r()*6.28}));
 let snowMesh=new T.InstancedMesh(snowGeo,snowMat,snowData.length);scene.add(snowMesh);
 let tmp=new T.Object3D();
 function update(t){
  hinge.rotation.y=-1.48*sm(t,.10,1.45);
  lampLight.intensity=16*(.97+.022*Math.sin(t*9)+.014*Math.sin(t*15));
  for(let i=0;i<snowData.length;i++){
   let q=snowData[i];tmp.position.set(((q.x+t*(.65+q.s*22)+13.5)%27)-13.5,((q.y-t*(.6+q.s*18)+100)%9)-.1,q.z+Math.sin(t*.7+q.p)*.25);
   tmp.rotation.set(.3,0,-.35);tmp.scale.set(q.s*.66,q.s*1.8,q.s*.66);tmp.updateMatrix();snowMesh.setMatrixAt(i,tmp.matrix);
  }snowMesh.instanceMatrix.needsUpdate=true;
 }
 return {update};
}
