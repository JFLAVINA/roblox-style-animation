import test from 'node:test';
import assert from 'node:assert/strict';
import {naturalBlink,eyeMotion} from './eye-motion.js';

test('blinks close and reopen at bounded, deterministic times',()=>{
 let seen=0;
 for(let t=0;t<60;t+=.01){
  const b=naturalBlink(t,2);
  assert.ok(b>=0&&b<=1);
  assert.equal(b,naturalBlink(t,2));
  if(b>.99)seen++;
 }
 assert.ok(seen>20);
 assert.ok(Array.from({length:1000},(_,i)=>i/100).some(t=>naturalBlink(t,2)!==naturalBlink(t,9)));
});
test('manual closure and disabled auto blink remain available',()=>{
 assert.equal(eyeMotion(1,{blink:1,autoBlink:false}).blink,1);
 assert.equal(eyeMotion(1,{autoBlink:false}).blink,0);
});
test('gaze stays bounded and target changes are continuous',()=>{
 for(let t=0;t<20;t+=.01){
  const e=eyeMotion(t,{gazeX:2,gazeY:-2});
  assert.ok(e.x<=1&&e.x>=-1&&e.y<=1&&e.y>=-1);
 }
 const a=eyeMotion(3,{attentionAt:t=>({x:t*.1,y:0})});
 const b=eyeMotion(3.0001,{attentionAt:t=>({x:t*.1,y:0})});
 assert.ok(Math.abs(a.x-b.x)<.01);
});
