import {sm} from "./common.js";

// Shot entries contain end time, camera start/end, target start/end, fov and roll.
export function cameraPath(t,shots,setCamera){
  let start=0;
  const mix=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
  for(let [end,p0,p1,a0,a1,fov,roll=0] of shots){
    if(t<=end||end===shots[shots.length-1][0]){
      let u=sm(t,start,end);
      setCamera(mix(p0,p1,u),mix(a0,a1,u),fov,roll);
      return;
    }
    start=end;
  }
}
