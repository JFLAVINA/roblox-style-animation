import {T,V,box,material,sm} from './common.js';
import {makeActor} from './actors.js';
import {footShadows} from './rig.js';

// Close framing makes the eyelid closure and gaze lead easy to review.
export async function start(){
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('#world'),antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(720,1280,false);renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,9/16,.1,50);
 scene.background=new T.Color(0xa8c6d0);
 scene.add(new T.HemisphereLight(0xffe5ca,0x839fbe,1.7));
 const sun=new T.DirectionalLight(0xffdda8,2.6);sun.position.set(-3,5,4);sun.castShadow=true;
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;scene.add(sun);
 const fill=new T.DirectionalLight(0xb2dfff,.85);fill.position.set(3,3,-3);scene.add(fill);
 box(scene,material(0x9c8878),0,-.10,0,14,.2,14);
 const wall=material(0x7e9ba4),trim=material(0x587480);
 box(scene,wall,0,2,-3.2,14,4,.2);
 for(let x=-6;x<7;x+=1.4)box(scene,trim,x,2,-3.08,.045,4,.04);
 const actor=makeActor(scene,0),shadow=footShadows(scene);
 const feet=[V(-.19,.103,.06),V(.19,.103,.06)];shadow(feet,0);
 function target(t){
  let r=sm(t,1.05,1.24),l=sm(t,2.75,2.94),d=sm(t,4.5,4.73);
  return {x:.78*r-1.50*l+.72*d,y:-.72*d};
 }
 function blink(t,at){return sm(t,at,at+.073)*(1-sm(t,at+.094,at+.239))}
 window.__renderAt=t=>{
  const look=target(t-.13),b=Math.max(blink(t,2.02),blink(t,4.03));
  actor.pose(t,{turn:look.x*.72,nod:-look.y*.5,smile:.22+.48*sm(t,3.2,3.8),
   performance:{attentionAt:target,blink:b,idleGaze:.65}});
  cam.position.set(.26*Math.sin(t*.7),1.72,2.45+.08*Math.cos(t*.8));
  cam.lookAt(V(0,1.66,0));renderer.render(scene,cam);
 };
 window.__renderAt(0);
}
