import {T, V} from "./common.js";

// Each take is an uninterrupted camera move. Cuts follow a change in information.
// All lenses are wide or medium-wide to keep the setting and body language visible.
const blend = (a,b,t) => a.map((v,k) => v+(b[k]-v)*t);
const ease = t => .35*t + .65*t*t*(3-2*t);
function take(camera, u, from, to, aimFrom, aimTo, lensFrom=48, lensTo=lensFrom) {
  const q=ease(Math.max(0,Math.min(1,u)));
  camera.position.set(...blend(from,to,q));
  camera.up.set(0,1,0);
  camera.fov=lensFrom+(lensTo-lensFrom)*q;
  camera.updateProjectionMatrix();
  camera.lookAt(V(...blend(aimFrom,aimTo,q)));
}
const local = (p,z) => [p[0],p[1],p[2]+z];

export function directCamera(camera, scene, u, travel) {
  if(scene===0) {
    // Establishing view of the stilt house, path and approaching Mara.
    take(camera,u,[1.1,3.9,13.5],[1.0,3.5,12.3],[1.15,1.9,-4.2],[1.15,1.9,-4.2],51,50);
  } else if(scene===1) {
    const z=-4.7+travel*4.2;
    if(u<.52) {
      // Rear three-quarter tracking shot, with the dog behind Mara.
      take(camera,u/.52,local([-5.2,2.5,-4.7],z),local([-4.9,2.4,-4.6],z),
        local([-.4,1.20,-1.15],z),local([-.4,1.20,-1.15],z),51,50);
    } else {
      // Front three-quarter tracking shot, still on the same side of the path.
      take(camera,(u-.52)/.48,local([-5.0,2.15,4.5],z),local([-4.8,2.25,4.4],z),
        local([-.4,1.20,-1.05],z),local([-.4,1.20,-1.05],z),51,50);
    }
  } else if(scene===2) {
    if(u<.42) {
      // Mara's shoulder frames the distant dog.
      take(camera,u/.42,[-3.1,1.9,3.2],[-2.9,1.85,3.0],[-.45,1.25,-2.4],[-.45,1.25,-2.4],48,47);
    } else {
      // Low wide angle reveals the standing shadow during the lightning.
      take(camera,(u-.42)/.58,[-3.5,1.05,.8],[-3.25,1.12,.6],[-.4,1.25,-2.75],[-.4,1.25,-2.75],49,47);
    }
  } else if(scene===3) {
    if(u<.44) {
      // High room view keeps the entrance and both characters in frame.
      take(camera,u/.44,[1.6,2.65,4.4],[1.55,2.5,4.2],[.05,1.35,-1.2],[.05,1.35,-1.2],53,52);
    } else {
      // Door-side view holds on the source of the voice.
      take(camera,(u-.44)/.56,[2.35,1.65,2.8],[2.15,1.6,2.5],[.85,1.35,-3.15],[.85,1.35,-3.15],48,47);
    }
  } else if(scene===4) {
    if(u<.35) {
      take(camera,u/.35,[.1,2.15,4.25],[.05,2.05,4.10],[-.4,1.25,-.25],[-.4,1.25,-.25],52,51);
    } else {
      // Over Mara's shoulder toward her mother's warning gesture.
      take(camera,(u-.35)/.65,[2.3,2.1,4.0],[2.15,2.0,3.85],[-.48,1.4,-.25],[-.48,1.4,-.25],51,50);
    }
  } else if(scene===5) {
    if(u<.38) {
      take(camera,u/.38,[2.2,2.15,3.6],[2.1,2.05,3.45],[-.65,1.4,-1.9],[-.65,1.4,-1.9],51,50);
    } else {
      // Window and surrounding woven wall stay visible around the red eyes.
      take(camera,(u-.38)/.62,[-2.25,1.8,2.6],[-2.1,1.75,2.45],[-1.48,1.65,-3.7],[-1.48,1.65,-3.7],49,48);
    }
  } else if(scene===6) {
    if(u<.42) {
      take(camera,u/.42,[.05,2.35,4.25],[.0,2.25,4.10],[-.15,1.3,-.75],[-.15,1.3,-.75],52,51);
    } else {
      // Low central angle sees between the foreground figures into the room.
      take(camera,(u-.42)/.58,[.05,1.10,3.8],[.12,1.15,3.65],[-.1,1.55,-1.85],[-.1,1.55,-1.85],48,47);
    }
  } else if(scene===7) {
    if(u<.40) {
      take(camera,u/.40,[.1,1.3,7.1],[.6,1.8,5.8],[.9,1.3,-4.0],[.9,1.3,-4.0],51,49);
    } else {
      take(camera,(u-.40)/.60,[.45,2.45,3.9],[.25,2.3,3.75],[-.1,1.35,-1.6],[-.1,1.35,-1.6],51,49);
    }
  } else {
    if(u<.58) {
      // Table, creature and doorway share the frame for the reveal.
      take(camera,u/.58,[1.85,2.15,3.8],[1.65,2.05,3.65],[.1,1.35,-1.65],[.1,1.35,-1.65],51,50);
    } else {
      // Hold the mother and the creature together for the punchline.
      take(camera,(u-.58)/.42,[.05,2.1,3.95],[.0,2.0,3.8],[.45,1.4,-2.05],[.45,1.4,-2.05],50,49);
    }
  }
}
