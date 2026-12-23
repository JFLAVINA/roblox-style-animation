import * as T from "three";
import {RoundedBoxGeometry} from "../node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js";
export {T};
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const group=p=>{let g=new T.Group();p.add(g);return g};
export function rng(seed=1){return()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
export function sm(t,a,b){let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
export function material(color,opts={}){return new T.MeshStandardMaterial({color,roughness:.84,metalness:0,...opts})}
export function add(p,geo,mat,x=0,y=0,z=0,shadow=false){let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
const cubes=new Map();
export function box(p,mat,x,y,z,w,h,d,bevel=0,shadow=false){
 let key=[w,h,d,bevel].join(",");if(!cubes.has(key))cubes.set(key,bevel?new RoundedBoxGeometry(w,h,d,2,bevel):new T.BoxGeometry(w,h,d));
 return add(p,cubes.get(key),mat,x,y,z,shadow);
}
export function tex(w,h,draw){
 let c=document.createElement("canvas");c.width=w;c.height=h;let ctx=c.getContext("2d");draw(ctx,w,h);
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function plane(p,mat,x,y,z,w,h){return add(p,new T.PlaneGeometry(w,h),mat,x,y,z)}
export function tube(p,mat,points,r=.01){
 let curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
 return add(p,new T.TubeGeometry(curve,Math.max(8,points.length*3),r,6,false),mat)
}
export function glowTexture(){
 return tex(128,128,(c,w,h)=>{let g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.6)");g.addColorStop(.6,"rgba(255,255,255,.16)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,w,h)})
}
