import {group,box,material} from "./common.js";

const outline=material(0x22263a);
const ice=material(0x72b9d2,{emissive:0x163348,emissiveIntensity:.28});
const iris=material(0x353044), glint=material(0xe4eff1), lip=material(0x383045);
const tooth=material(0xd4d6d1);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

// Small, solid facial pieces preserve the square avatar design at phone size.
export function makeExpression(head,{ghost=false,older=false,seed=0}={}){
  let eyes=[],brows=[];
  const browMat=older?material(0x85818e):material(0x28283b);
  for(let s of [-1,1]){
    let socket=group(head);socket.position.set(s*.127,.313,.286);
    box(socket,outline,0,0,0,.065,.103,.012,.016);
    let pupil=group(socket);
    if(ghost)box(pupil,ice,0,-.008,.007,.034,.060,.006,.007);
    box(pupil,ghost?outline:iris,0,-.006,.010,.020,.043,.005,.006);
    box(pupil,glint,-.011,.021,.013,.010,.011,.004,.003);
    eyes.push({s,socket,pupil});
    let brow=group(head);brow.position.set(s*.127,.419,.293);
    box(brow,browMat,0,0,0,.127,.022,.014,.006);
    brows.push({s,brow});
  }
  let mouth=group(head);mouth.position.set(0,older?.205:.169,older?.321:.298);
  let opening=box(mouth,lip,0,0,0,.108,.024,.012,.006);
  let teeth=box(mouth,tooth,0,.012,.008,.068,.009,.006,.003);
  let corners=[-1,1].map(s=>({s,m:box(mouth,lip,0,0,.002,.047,.013,.009,.004)}));
  let mid=box(mouth,lip,0,0,.003,.042,.012,.009,.004);
  function pose(t,o={}){
    let fear=clamp(o.fear||0,0,1),smile=clamp(o.smile||0,0,1),anger=clamp(o.anger||0,0,1);
    let talk=clamp(o.talk||0,0,1);
    let gx=clamp(o.gazeX||0,-1,1),gy=clamp(o.gazeY||0,-1,1);
    // A short closure with an occasional second blink, offset for each actor.
    let period=4.15+(seed%4)*.37,phase=((t+seed*.83)%period+period)%period;
    let bell=(x,w)=>Math.exp(-Math.pow(x/w,2));
    let blink=Math.max(bell(phase-1.14,.085),seed%2?bell(phase-1.39,.075):0);
    if(o.blink!==undefined)blink=clamp(o.blink,0,1);
    for(let {s,socket,pupil} of eyes){
      socket.position.x=s*.127+gx*.012;
      socket.position.y=.313+gy*.006;
      socket.scale.x=1+fear*.12-anger*.05;
      socket.scale.y=Math.max(.045,(1-blink*.985)*(1+fear*.25-anger*.18-smile*.08));
      pupil.position.x=gx*.003;
      pupil.position.y=gy*.003;
    }
    for(let {s,brow} of brows){
      brow.position.y=.419+fear*.027+smile*.008-anger*.020;
      brow.rotation.z=s*(-.04-fear*.31+anger*.26+smile*.04);
    }
    let speech=talk*(.28+.72*Math.abs(Math.sin(t*10.8+seed)));
    let open=Math.max(fear*.85,speech),curve=smile*(1-open);
    opening.visible=open>.13;
    opening.scale.set(1-fear*.27,Math.max(.5,open*2.8),1);
    teeth.visible=speech>.48&&fear<.35;
    teeth.position.y=.006+open*.013;
    mid.visible=!opening.visible;
    mid.position.y=-curve*.012;mid.scale.x=1+curve*.18;
    for(let {s,m} of corners){
      m.visible=!opening.visible;
      m.position.set(s*.037,-curve*.006,.002);
      m.rotation.z=s*curve*.48;
    }
  }
  return {pose};
}
