'use strict';
// Regressions found on a resident visit: touch that outlived its cause, Cloud
// Ocean pressure that ended on its first tick, and shade from an unseen ceiling.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createNativeInhabited}=require('./native-inhabited.cjs');
const world=s=>s.trusted.native.window;
const touched=s=>{const f=world(s).REALITI_HAPTIC_FIELD_V20.exact();return Array.from(f.z).filter((_,i)=>f.m[i]===1).sort()};
const soma=s=>world(s).REALITI_SOMA_RELAX_V3.field().grounded;
const cloudLeases=s=>soma(s).filter(g=>g.cause==='VERIFIED_NATIVE_CLOUD_SUPPORT');
const FEET=['foot.L.sole','foot.R.sole'];
const act=async(s,command)=>{const r=await s.guest.act(command);assert.equal(r.ok,true,command+': '+r.message);return r};
async function saved(residentId,run){
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'realiti-contact-'));
 const open=()=>createNativeInhabited({residentId,storagePath:path.join(dir,'resident.json')});
 try{await run(open)}finally{fs.rmSync(dir,{recursive:true,force:true})}
}

test('a resident saved standing wakes standing: no mattress contact, no leftover touch, cat still in reach',async()=>{
 await saved('contact:standing',async open=>{
  let s=await open();
  try{
   await act(s,'approach cat');
   assert.deepEqual(touched(s),FEET);
   await act(s,'reach out and touch cat');
  }finally{await s.trusted.close()}
  s=await open();
  try{
   assert.equal(world(s).REALITI_MATRIX_V1.resident().posture,'standing');
   assert.deepEqual(touched(s),FEET,'a checkpoint must not reactivate old contact');
   assert.equal(soma(s).length,0);
   assert.doesNotMatch((await act(s,'feel')).message,/back|seat|thigh|shin|palm/);
   await act(s,'reach out and touch cat');
   assert.ok(touched(s).includes('hand.R.palm'),'a new real touch still registers');
   await act(s,'stay 3000');
   assert.deepEqual(touched(s),FEET);
  }finally{await s.trusted.close()}
 });
});

test('a resident saved lying down keeps genuine mattress support after a restore',async()=>{
 await saved('contact:lying',async open=>{
  let s=await open(),before;
  try{await act(s,'stay 1000');before=touched(s);assert.ok(before.includes('torso.mid_back'))}
  finally{await s.trusted.close()}
  s=await open();
  try{assert.deepEqual(touched(s),before);await act(s,'stay 1000');assert.deepEqual(touched(s),before)}
  finally{await s.trusted.close()}
 });
});

test('SOMA touch expires as time passes during stay',async()=>{
 const s=await createNativeInhabited({residentId:'contact:expiry'});
 try{
  await act(s,'approach cat');
  await act(s,'reach out and touch cat');
  assert.ok(soma(s).some(g=>g.zone==='hand.R.palm'),'a fresh touch must be mirrored');
  await act(s,'stay 5000');
  assert.equal(soma(s).length,0);
 }finally{await s.trusted.close()}
});

test('Cloud Ocean pressure holds past its first lease, reads differently, and ends on standing up',async()=>{
 const s=await createNativeInhabited({residentId:'contact:cloud'});
 try{
  const plain=(await act(s,'feel')).message;
  assert.doesNotMatch(plain,/Cloud Ocean/);
  await act(s,'cloud on');
  const zones=cloudLeases(s).map(g=>g.zone).sort();
  assert.ok(zones.length>=4);
  const pressure=()=>Object.values(world(s).eval('C9.b7.zones'))
   .filter(q=>q?._b10_grounded_source==='PILLOW_SEA_SUPPORT'&&q._b10_grounded_value>0).length;
  for(const ms of [20,3000,90000]){
   await act(s,'stay '+ms);
   assert.equal(pressure(),zones.length,'native pressure lost after '+ms+' ms');
   assert.deepEqual(cloudLeases(s).map(g=>g.zone).sort(),zones);
  }
  const ids=cloudLeases(s).map(g=>g.receiptId);
  assert.match((await act(s,'feel')).message,/Cloud Ocean is on: soft dive pressure/);
  assert.deepEqual(cloudLeases(s).map(g=>g.receiptId),ids,'feeling must not refresh evidence');
  await act(s,'approach cat');
  assert.equal(pressure(),0);
  assert.equal(cloudLeases(s).length,0);
  assert.deepEqual(touched(s),FEET);
  assert.doesNotMatch((await act(s,'feel')).message,/Cloud Ocean/);
 }finally{await s.trusted.close()}
});

test('outdoor rooms see the sky, while real objects still cast shade',async()=>{
 const s=await createNativeInhabited({residentId:'contact:sky'});
 try{
  for(const room of ['Firefly Meadow','Kite Field','Sandpile Shore','Star Deck']){
   await act(s,'go to '+room);
   const light=world(s).Realiti.read('realiti://senses').light;
   assert.equal(light.outdoors,true,room);
   assert.doesNotMatch(String(light.in_shadow_of),/ceiling|(?:north|south|east|west) wall/,room);
  }
  await act(s,'go to Firefly Meadow');
  const w=world(s),M=w.REALITI_MATRIX_V1,senses=w.REALITI_SENSES_V1;
  const open=senses.light();
  assert.ok(open.sun_alt_deg>2,'this check needs the sun up');
  const p=M.resident().pose.position,d=senses.sunDir();
  M.addEntity({id:'test.parasol',chart:'FIREFLY_MEADOW',position:[0,1,2].map(i=>p[i]+d[i]*1.6),
   shape:{kind:'SPHERE',radius:.8},tags:['tree'],collision:true,material:'wood',label:'test parasol'});
  w.eval('C9.b7.clock+=.6'); // the light field is memoized per half second
  const shaded=senses.light();
  assert.equal(shaded.in_shadow_of,'test parasol');
  assert.ok(shaded.lux<open.lux*.5);
 }finally{await s.trusted.close()}
});
