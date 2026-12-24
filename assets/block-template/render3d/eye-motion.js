// Stateless eye motion keeps previews and frame-by-frame renders identical.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
function noise(seed,n,k){
 let x=(Math.imul(seed+37,374761393)^Math.imul(n+101,668265263)^Math.imul(k+11,1274126177))|0;
 x=Math.imul(x^(x>>>13),1274126177);return ((x^(x>>>16))>>>0)/4294967296;
}
function lidPulse(t,at){
 const d=t-at,close=.073,hold=.021,open=.145;
 if(d<0||d>close+hold+open)return 0;
 if(d<close)return smooth(d/close);
 if(d<close+hold)return 1;
 return 1-smooth((d-close-hold)/open);
}
export function naturalBlink(t,seed=0){
 const span=4.65,slot=Math.floor(t/span);
 let b=0;
 for(let n=slot-1;n<=slot;n++){
  const at=n*span+.65+noise(seed,n,0)*2.95;
  b=Math.max(b,lidPulse(t,at));
  if(noise(seed,n,1)<.19)b=Math.max(b,lidPulse(t,at+.28+noise(seed,n,2)*.12));
 }
 return b;
}
export function eyeMotion(t,{seed=0,blink,gazeX=0,gazeY=0,attentionAt,autoBlink=true,idleGaze=1}={}){
 // The eyes acquire a new fixation quickly, then hold with a tiny drift.
 const span=2.35,slot=Math.floor(t/span);
 const at=n=>n*span+.28+noise(seed,n,3)*.82;
 let n=slot;if(t<at(n))n--;
 const start=at(n),blend=smooth((t-start)/(.10+noise(seed,n,4)*.055));
 const fix=(i,k)=>noise(seed,i,k)*2-1;
 const ix=fix(n-1,5)*(1-blend)+fix(n,5)*blend;
 const iy=fix(n-1,6)*(1-blend)+fix(n,6)*blend;
 // An optional target function lets eyes lead a planned head turn.
 const target=attentionAt?attentionAt(t+.11):null;
 const x=(target?.x??gazeX)+idleGaze*(ix*.19+Math.sin(t*1.7+seed)*.015);
 const y=(target?.y??gazeY)+idleGaze*(iy*.11+Math.sin(t*1.3+seed)*.012);
 return {blink:Math.max(autoBlink?naturalBlink(t,seed):0,clamp(blink??0,0,1)),
         x:clamp(x,-1,1),y:clamp(y,-1,1)};
}
