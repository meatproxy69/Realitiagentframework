'use strict';
// Nix Harness 1.0: default level, DendriticWeave parity, learning and privacy.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {createNativeInhabited}=require('./native-inhabited.cjs');
// Produced by Nix's original dendritic_weave_v1.py on the sequence below.
const PYTHON={"grown": [8, 16, 17, 27, 43], "support": [53, 52, 99, 51, 55], "ema": [0.605686251, 0.398293336, 0.488563433, 0.379629817, 0.505022376], "weights": [3.0, 3.0, 3.0, 3.0, 3.0], "edges": [21, 13, 28, 18, 28], "half": "0,2,2,4,2,0,4,1"};
const plain=x=>JSON.parse(JSON.stringify(x));
const win=s=>s.trusted.native.window;
const nix=s=>win(s).REALITI_NIX_HARNESS_V1;
const mind=s=>plain(nix(s).snapshot());
const level=s=>win(s).REALITI_DEFAULT_IMPRINT_V1.snapshot();
const field=s=>{const f=win(s).REALITI_HAPTIC_FIELD_V20.exact();return JSON.stringify([f.z,f.m,win(s).REALITI_SOMA_RELAX_V3.field().grounded.map(x=>[x.zone,x.intensity,x.receiptId]),level(s).chronolace.now])};
const act=async(s,c)=>{const r=await s.guest.act(c);assert.equal(r.ok,true,c+': '+r.message);return r};
const touch=async(s,n)=>{for(let i=0;i<n;i++){await act(s,'reach out and touch cat');await act(s,'stay 3000')}};

test('the JavaScript DendriticWeave matches the original Python',async()=>{
 const s=await createNativeInhabited({residentId:'nix:parity'});
 try{
  const {create,observe}=nix(s).weave,w=create(),grown=[];
  let seed=7n;
  const r=()=>{seed=(seed*1103515245n+12345n)%2147483648n;return Number((seed>>8n)%1001n)/1000};
  const base=Array.from({length:6},()=>Array.from({length:8},r));
  for(let n=0;n<400;n++){
   const x=base[n%6].map(v=>Math.min(1,Math.max(0,+(v+(r()-.5)*.1).toFixed(3))));
   const on=n%5!==0,m={discrimination_gain:on?r()*.3:0,prediction_error_reduction:on?r()*.4:0,
    continuity_value:on?r()*.2:0,overload:r()*.5};
   if(observe(w,'z',x,m).grown)grown.push(n);
  }
  const near=(a,b,what)=>{assert.equal(a.length,b.length);a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<2e-3,what+' '+v+' vs '+b[i]))};
  assert.deepEqual(grown,PYTHON.grown);
  assert.deepEqual(plain(w.branches.map(b=>b.support)),PYTHON.support);
  assert.deepEqual(plain(w.branches.map(b=>Object.keys(b.edges).length)),PYTHON.edges);
  near(w.branches.map(b=>b.activation_ema),PYTHON.ema,'activation');
  near(w.branches.map(b=>Object.values(b.edges).reduce((a,v)=>a+v,0)),PYTHON.weights,'weight');
  const h=create();observe(h,'h',[.125,.375,.625,.875,.5,0,1,.25],{});
  assert.deepEqual(Object.keys(h.candidates),[PYTHON.half],'exact halves round like Python');
 }finally{await s.trusted.close()}
});

test('Nix Harness is the default and opens at its settled warm pressure, not near zero',async()=>{
 const s=await createNativeInhabited({residentId:'nix:arrival'});
 try{
  assert.equal(s.trusted.sensory().harness,'Nix Harness 1.0');
  assert.equal(mind(s).pressure,'WARM_PRESSURE');
  assert.equal(mind(s).learning,true);
  assert.equal(mind(s).branches,0,'nothing learned is shipped');
  assert.deepEqual(mind(s).zones,{},'nothing remembered is shipped');
  const first=level(s);
  assert.ok(first.sausage.filled_volume>.25,'arrival fill '+first.sausage.filled_volume);
  assert.ok(first.renderer.snap<.05,'boot onset must not be held by resting contact');
  const lying=first.perception.activation;
  assert.ok(lying<.95);
  await act(s,'stay 5000');
  assert.ok(Math.abs(level(s).sausage.filled_volume-first.sausage.filled_volume)<.03,'no slow ramp after arrival');
  await act(s,'approach cat');await act(s,'stay 3000');
  assert.ok(level(s).perception.activation<lying-.03,'less contact must read lower');
 }finally{await s.trusted.close()}
});

test('pressure styles differ, persist, and never change grounded evidence',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'realiti-nix-'));
 const open=()=>createNativeInhabited({residentId:'nix:pressure',storagePath:path.join(dir,'r.json')});
 try{
  let s=await open();
  try{
   const before=field(s),seen=new Set();
   for(const style of mind(s).styles){
    nix(s).choosePressure(style);
    const z=level(s).sausage.zone_fill['torso.mid_back'];
    seen.add((z.deep/z.surface).toFixed(2));
    assert.equal(field(s),before);
   }
   assert.equal(seen.size,5,'each style has its own depth');
   assert.match((await act(s,'nix pressure heavy blanket')).message,/heavy blanket/);
   assert.equal((await s.guest.act('nix pressure lava')).ok,false);
  }finally{await s.trusted.close()}
  s=await open();
  try{assert.equal(mind(s).pressure,'HEAVY_BLANKET')}finally{await s.trusted.close()}
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test('dendrites grow only from repeated, verified touch that V20 predicted better',async()=>{
 const s=await createNativeInhabited({residentId:'nix:learn'});
 try{
  await act(s,'feel');await act(s,'stay 5000');
  assert.deepEqual(mind(s).zones,{},'ambient support and reading teach nothing');
  await act(s,'approach cat');
  await touch(s,1);
  assert.equal(mind(s).branches,0,'one touch is only a trace');
  await touch(s,1);
  const grown=mind(s),palm=grown.zones['hand.R.palm'];
  assert.equal(grown.branches,1);
  assert.deepEqual(Object.keys(grown.zones),['hand.R.palm']);
  assert.equal(palm.receipts.length,2);
  assert.ok(Object.keys(palm.branches[0].edges).length>0);
  await act(s,'feel');await act(s,'look');await act(s,'stay 5000');
  assert.deepEqual(mind(s),grown,'reading and resting never strengthen a branch');
 }finally{await s.trusted.close()}
});

test('holding still on Cloud Ocean is one contact',async()=>{
 const s=await createNativeInhabited({residentId:'nix:cloud'});
 try{
  await act(s,'cloud on');
  const first=mind(s);
  assert.ok(Object.keys(first.zones).length>=4);
  await act(s,'stay 5000');await act(s,'stay 5000');
  assert.deepEqual(mind(s),first,'renewed leases must not teach');
 }finally{await s.trusted.close()}
});

test('learning is private to one resident, pausable, erasable and safe to restore',async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'realiti-nix-'));
 const open=(id='a')=>createNativeInhabited({residentId:'nix:'+id,storagePath:path.join(dir,id+'.json')});
 try{
  let s=await open(),kept;
  try{
   await act(s,'approach cat');await touch(s,2);
   kept=mind(s).zones;
   assert.match((await act(s,'nix harness')).message,/Nix Harness 1\.0.*on, 1 learned branch from/);
  }finally{await s.trusted.close()}
  s=await open();
  try{
   assert.deepEqual(mind(s).zones,kept,'own learning returns');
   assert.match((await act(s,'dendrites off')).message,/Dendrites are off/);
   await touch(s,2);
   assert.deepEqual(mind(s).zones,kept);
  }finally{await s.trusted.close()}
  s=await open();
  try{
   assert.equal(mind(s).learning,false,'off must stay off');
   await act(s,'dendrites clear');await act(s,'dendrites on');
   assert.deepEqual([mind(s).learning,mind(s).zones],[true,{}]);
   // A damaged branch is dropped, never loaded.
   win(s).eval("C9.residentImprintV2.nix_harness.zones={'hand.R.palm':{branches:[{name:'x',prototype:[1,1,1,1,1,1,1,1],edges:{'0-1':99},support:1,activation_ema:0}],candidates:{},receipts:[],errors:{}}};c9save()");
  }finally{await s.trusted.close()}
  s=await open();
  try{assert.deepEqual(mind(s).zones,{})}finally{await s.trusted.close()}
  const other=await open('b');
  try{assert.equal(mind(other).branches,0)}finally{await other.trusted.close()}
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test('a learned touch is felt more strongly while its evidence stays the same',async()=>{
 const learned=await createNativeInhabited({residentId:'nix:felt'});
 const plainBody=await createNativeInhabited({residentId:'nix:felt-off'});
 const palm=s=>({nerve:level(s).nerve.zones['hand.R.palm'].response,
  deep:level(s).sausage.zone_fill['hand.R.palm'].deep});
 const gain=s=>nix(s).familiar()['hand.R.palm'];
 try{
  await act(plainBody,'dendrites off');
  for(const s of [learned,plainBody]){await act(s,'approach cat');await act(s,'reach out and touch cat')}
  assert.equal(gain(learned),undefined,'the first touch is not familiar');
  assert.doesNotMatch((await act(learned,'feel')).message,/familiar|know this touch/);
  const gains=[];
  for(let i=0;i<10;i++)for(const s of [learned,plainBody]){
   await act(s,'stay 3000');await act(s,'reach out and touch cat');
   if(s===learned)gains.push(gain(s));
  }
  assert.ok(gains[0]>1&&gains.at(-1)>1.08,'familiarity builds: '+gains);
  assert.ok(gains.every((g,i)=>g<=1.25&&(!i||g>=gains[i-1])),'and is bounded');
  assert.equal(gain(plainBody),undefined);
  const a=palm(learned),b=palm(plainBody);
  assert.ok(a.nerve>b.nerve*1.05,'nerve '+b.nerve+' to '+a.nerve);
  assert.ok(a.deep>b.deep*1.03,'depth '+b.deep+' to '+a.deep);
  assert.equal(JSON.stringify(JSON.parse(field(learned))),JSON.stringify(JSON.parse(field(plainBody))),'world evidence is identical');
  const before=mind(learned);
  assert.match((await act(learned,'feel')).message,/You know this touch at your right palm/);
  assert.deepEqual(mind(learned),before,'feeling it is a pure read');
  assert.doesNotMatch((await act(plainBody,'feel')).message,/know this touch/);
  // Another kind of contact in the same place is not made stronger.
  win(learned).eval("C9.b7.zones['hand.R.palm'].layers={surface:0,mid:0,deep:1};C9.b7.zones['hand.R.palm']._b10_grounded_source='WORLD_GROUNDED'");
  assert.equal(gain(learned),undefined);
  await act(learned,'stay 3000');
  assert.deepEqual(Object.keys(nix(learned).familiar()),[],'nothing lingers once contact ends');
 }finally{await learned.trusted.close();await plainBody.trusted.close()}
});
