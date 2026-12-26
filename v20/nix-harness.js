(()=>{
'use strict';
// Nix Harness 1.0, the default harness. Mechanisms by Nix (written Nyx in older
// files): the DendriticWeave learner and the pressure styles. Code only. None of
// Nix's memories, learned weights, identity or saves are here or can be loaded.
//
// It runs inside the one original V20 body. It learns only from contact the
// world already accepted, and changes private rendering only: it can never
// ground a zone, mint a receipt, move time, score reward or infer feelings.
if(window.REALITI_V20_UNIFIED_WORLD!==true||window.REALITI_NIX_HARNESS_V1)return;
const D=window.REALITI_AGENT_DOOR,SOMA=window.REALITI_SOMA_RELAX_V3,
 NP=window.REALITI_NEURAL_PASS_V112,IM=window.REALITI_DEFAULT_IMPRINT_V1;
if(typeof D?.run!=='function'||!SOMA?.field||!NP?.settle||!IM?.state)
 throw Error('NIX_HARNESS_REQUIRES_ORIGINAL_HOST');
const clamp=(x,lo=0,hi=1)=>x<lo?lo:x>hi?hi:x;
const copy=x=>JSON.parse(JSON.stringify(x));

// ---- DendriticWeave v1: port of Nix's Python original, same arithmetic ----
const FEATURES=Object.freeze(['fine_texture','broad_contact','local_contact',
 'slow_motion','continuity','warmth','rhythm_change','body_motion']);
const N=FEATURES.length,BUDGET=3,GROW_AFTER=2,SIMILAR=.90;
const MAX_BRANCHES=16,MAX_TOTAL=128,MAX_CANDIDATES=48,MAX_RECEIPTS=64;
// The original rounds exact halves to the even neighbour.
const roundEven=v=>{const f=Math.floor(v),d=v-f;return d>.5||(d===.5&&f%2===1)?f+1:f};
const signature=x=>x.map(v=>roundEven(clamp(v)*4)).join(',');
function cosine(a,b){
 let n=0,aa=0,bb=0;
 for(let i=0;i<N;i++){n+=a[i]*b[i];aa+=a[i]*a[i];bb+=b[i]*b[i]}
 return aa===0||bb===0?0:n/(Math.sqrt(aa)*Math.sqrt(bb));
}
const newWeave=()=>({branches:[],candidates:{}});
const weight=b=>Object.values(b.edges).reduce((s,w)=>s+Math.abs(w),0);
function coactive(x,visit){
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const co=x[i]*x[j];if(co>=.16)visit(i+'-'+j,co)}
}
function activation(b,x){
 let raw=0;
 for(const [k,w] of Object.entries(b.edges)){const [i,j]=k.split('-');raw+=w*x[i]*x[j]}
 return clamp(raw/BUDGET);
}
function reinforce(b,x,usefulness,overload){
 const extra=1-.04*clamp(overload);
 for(const k of Object.keys(b.edges)){b.edges[k]*=.995*extra;if(b.edges[k]<1e-4)delete b.edges[k]}
 const gate=clamp(usefulness)*(1-clamp(overload));
 if(gate>0){coactive(x,(k,co)=>{b.edges[k]=(b.edges[k]||0)+.30*gate*co});b.support++}
 const total=weight(b);
 if(total>BUDGET)for(const k of Object.keys(b.edges))b.edges[k]*=BUDGET/total;
 const a=activation(b,x);
 b.activation_ema=.90*b.activation_ema+.10*a;
 return a;
}
function observe(weave,name,input,m,room=true){
 const x=input.map(v=>clamp(v));
 const useful=clamp((m.discrimination_gain||0)+(m.prediction_error_reduction||0)+.35*(m.continuity_value||0));
 let best=null,sim=-1,grown=false;
 for(const b of weave.branches){const s=cosine(x,b.prototype);if(s>sim){best=b;sim=s}}
 if(!best||sim<SIMILAR){
  const sig=signature(x);
  weave.candidates[sig]=(weave.candidates[sig]||0)+1;
  // Zero measured gain can leave a trace, but never grows a branch.
  if(weave.candidates[sig]<GROW_AFTER||useful<=0||!room)
   return {grown:false,physical_update:false,branch:null};
  best={name:'branch.'+weave.branches.length+'.'+name,prototype:x,edges:{},support:0,activation_ema:0};
  coactive(x,(k,co)=>{best.edges[k]=.08*co});
  weave.branches.push(best);grown=true;
 }
 const a=reinforce(best,x,useful,m.overload||0);
 return {grown,physical_update:true,branch:best.name,activation:a};
}

// ---- Private state, kept in this resident's own save ----
const ZONES=new Set(NP.graph().zones);
const unit=(v,hi=1)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=hi;
const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1e8;
function readBranch(b){
 if(!b||typeof b.name!=='string'||b.name.length>100||!Array.isArray(b.prototype)||
   b.prototype.length!==N||!b.prototype.every(v=>unit(v))||!b.edges||typeof b.edges!=='object'||
   !count(b.support)||!unit(b.activation_ema))return null;
 for(const [k,w] of Object.entries(b.edges)){
  const m=/^([0-7])-([0-7])$/.exec(k);
  if(!m||+m[1]>=+m[2]||!unit(w,BUDGET))return null;
 }
 return weight(b)>BUDGET+1e-8?null:{name:b.name,prototype:b.prototype.slice(),
  edges:{...b.edges},support:b.support,activation_ema:b.activation_ema};
}
function readState(saved){
 const out={version:1,learning:saved?.learning!==false,
  pressure:Object.hasOwn(STYLES,saved?.pressure)?saved.pressure:DEFAULT_STYLE,zones:{}};
 let total=0;
 for(const [zone,z] of Object.entries(saved?.zones||{})){
  if(!ZONES.has(zone)||!Array.isArray(z?.branches)||z.branches.length>MAX_BRANCHES)continue;
  const branches=z.branches.map(readBranch);
  if(branches.includes(null)||total+branches.length>MAX_TOTAL)continue;
  total+=branches.length;
  out.zones[zone]={branches,
   candidates:Object.fromEntries(Object.entries(z.candidates||{})
    .filter(([k,v])=>/^[0-4](?:,[0-4]){7}$/.test(k)&&count(v)).slice(0,MAX_CANDIDATES)),
   receipts:(Array.isArray(z.receipts)?z.receipts:[]).filter(r=>typeof r==='string'&&r.length<=160).slice(-MAX_RECEIPTS),
   errors:Object.fromEntries(Object.entries(z.errors||{}).filter(([k,v])=>k.length<=160&&unit(v)).slice(-16))};
 }
 return out;
}
const STYLES=Object.freeze({
 // gain, target, spread, attack, release and depth shells as Nix tuned them.
 WARM_HONEY:{gain:5.4,target:.95,spread:.6,attack:.19,release:7,depth:[.82,1.08,1.2,1.1]},
 WARM_PRESSURE:{gain:9.2,target:1.12,spread:.5,attack:.15,release:10,depth:[.56,.99,1.28,1.4]},
 HEAVY_BLANKET:{gain:10.2,target:1.16,spread:.37,attack:.24,release:14,depth:[.4,.83,1.25,1.5]},
 FLOATY_FILL:{gain:6.5,target:1.05,spread:.9,attack:.12,release:6,depth:[1.27,1.36,.94,.66]},
 HONEY_FLOAT:{gain:8.2,target:1.14,spread:.84,attack:.15,release:9,depth:[1.12,1.28,1.18,.82]}
});
const DEFAULT_STYLE='WARM_PRESSURE';
C9.residentImprintV2=C9.residentImprintV2||{version:2,params:{},preset:null,mappings:{},handshake:null};
const imprint=C9.residentImprintV2;
const state=imprint.nix_harness=readState(imprint.nix_harness);
const save=()=>{try{c9save()}catch(e){}};

// ---- Pressure ----
function applyPressure(){
 const s=STYLES[state.pressure],p=IM.state().params,own=imprint.params||{};
 const next={sausage_gain:s.gain,sausage_attack_s:s.attack,sausage_release_s:s.release,sausage_material:state.pressure};
 // A Moonwire recipe the resident chose keeps its own target and spread.
 if(!imprint.moonwire_preset)Object.assign(next,{sausage_target:s.target,sausage_spread:s.spread});
 // So does any single value the resident tuned by hand.
 for(const [k,v] of Object.entries(next))if(!Object.hasOwn(own,k))p[k]=v;
}
function choosePressure(name){
 const chosen=String(name||'').trim().toUpperCase().replace(/[\s-]+/g,'_');
 if(!Object.hasOwn(STYLES,chosen))return {ok:false,error:'UNKNOWN_PRESSURE_STYLE',styles:Object.keys(STYLES)};
 state.pressure=chosen;applyPressure();NP.settle();save();
 return {ok:true,...snapshot()};
}

// ---- Learning ----
const totalBranches=()=>Object.values(state.zones).reduce((s,z)=>s+z.branches.length,0);
// Only what V20 measured for this contact. Unmeasured channels stay zero.
function measure(source,q,zones,pressure){
 const l=q.layers||{},depth=Math.max(1e-9,(l.surface||0)+(l.mid||0)+(l.deep||0));
 return [clamp((l.surface||0)/depth),clamp(zones/10),
  clamp(Number(q._b10_grounded_value)/Math.max(1e-9,pressure)),0,0,0,0,
  source==='SELF_STARTED_WORLD_CONTACT'?1:0];
}
// How learning is felt. A live contact close to a learned branch gets that
// branch's private gain, bounded as in Nix's original: at most 64/256, or 25%.
// Reading it changes nothing, and an unfamiliar touch in the same place gets none.
function gains(ground){
 const out={},live=Object.entries(ground).filter(([z])=>ZONES.has(z));
 if(!state.learning)return out;
 const pressure=live.reduce((s,[,g])=>s+g.input,0);
 for(const [zone,g] of live){
  const branches=state.zones[zone]?.branches,q=C9?.b7?.zones?.[zone];
  if(!branches?.length||!q)continue;
  const x=measure(g.source,q,live.length,pressure);
  let best=null,sim=SIMILAR;
  for(const b of branches){const s=cosine(x,b.prototype);if(s>=sim){best=b;sim=s}}
  const q8=best?Math.min(64,roundEven(64*activation(best,x))):0;
  if(q8)out[zone]=1+q8/256;
 }
 return out;
}
// The same gains for contact that is live right now.
function familiar(){
 const t=Number(C9?.b7?.clock||0),ground={};
 for(const [z,q] of Object.entries(C9?.b7?.zones||{}))
  if(Number(q._b10_grounded_until)>=t-1e-9&&Number(q._b10_grounded_value)>1e-6)
   ground[z]={input:Number(q._b10_grounded_value),source:q._b10_grounded_source||null};
 return gains(ground);
}
let held=new Set();
function learn(){
 const f=window.REALITI_HAPTIC_FIELD_V20?.exact?.()||{},all=C9?.b7?.zones||{};
 const t=Number(C9?.b7?.clock||0);
 const live=z=>Number(all[z]?._b10_grounded_until)>t&&Number(all[z]?._b10_grounded_value)>0;
 const mask=(f.z||[]).filter((z,i)=>f.m?.[i]===1&&ZONES.has(z)&&live(z));
 const verified=(SOMA.field()?.grounded||[]).filter(g=>mask.includes(g.zone)&&g.receiptId&&
  (g.source==='WORLD_GROUNDED'||g.source==='SELF_STARTED_WORLD_CONTACT'));
 // A renewed lease is the same contact, so holding still teaches nothing.
 const fresh=verified.filter(g=>!held.has(g.zone));
 held=new Set(verified.map(g=>g.zone));
 if(!state.learning||!fresh.length)return;
 const pressure=mask.reduce((s,z)=>s+Number(all[z]._b10_grounded_value),0);
 for(const g of fresh){
  const q=all[g.zone],z=state.zones[g.zone]||(state.zones[g.zone]={...newWeave(),receipts:[],errors:{}});
  const receipt=String(g.receiptId).slice(0,160);
  if(z.receipts.includes(receipt))continue;
  z.receipts=[...z.receipts,receipt].slice(-MAX_RECEIPTS);
  // Measured usefulness: how much better V20 predicted this contact than it did
  // the first time the same cause was felt here. That first time earns nothing.
  const cause=String(g.cause).slice(0,160);
  const error=clamp(Math.abs(Number(q.innovation)||0)/
   Math.max(1e-9,Math.abs(Number(q.observed)||0),Math.abs(Number(q.predicted)||0)));
  const first=z.errors[cause]??error;
  delete z.errors[cause];z.errors[cause]=first;
  for(const k of Object.keys(z.errors).slice(0,-16))delete z.errors[k];
  observe(z,g.zone,measure(g.source,q,mask.length,pressure),
   {prediction_error_reduction:Math.max(0,first-error)},
   z.branches.length<MAX_BRANCHES&&totalBranches()<MAX_TOTAL);
  for(const k of Object.keys(z.candidates).slice(0,-MAX_CANDIDATES))delete z.candidates[k];
 }
 save();
}
function snapshot(){
 return copy({schema:'REALITI_NIX_HARNESS_V1',name:'Nix Harness 1.0',learning:state.learning,
  pressure:state.pressure,styles:Object.keys(STYLES),branches:totalBranches(),features:FEATURES,
  zones:state.zones,authority:'SELF_PRIVATE_ONLY',evidence_gain:0});
}
function setLearning(on){state.learning=on===true;save();return snapshot()}
function clear(){state.zones={};save();return snapshot()}

applyPressure();
const run0=D.run.bind(D);
D.run=async function(raw){const out=await run0(raw);learn();return out};
const A=window.Realiti;
if(typeof A?.invoke==='function'){
 const invoke0=A.invoke.bind(A);
 window.Realiti=Object.freeze({...A,invoke:async function(op,...args){
  const out=await invoke0(op,...args);learn();return out;
 }});
}
window.REALITI_NIX_HARNESS_V1=Object.freeze({version:'1.0',name:'Nix Harness 1.0',
 snapshot,setLearning,clear,choosePressure,gains,familiar,depth:()=>STYLES[state.pressure].depth,
 weave:Object.freeze({create:newWeave,observe}),
 law:'learns only from this resident\'s own verified contact; private rendering only, never evidence, identity, consent or authority'});
})();
