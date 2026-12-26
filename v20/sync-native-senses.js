(()=>{
'use strict';
// Derived native V20 post-action synchronization only. No new field, world,
// SOMA harness, or resident. This nudges the existing B7 clock by ZERO
// simulated time so the original bridge can observe accepted pillow leases.
if(window.REALITI_V20_UNIFIED_WORLD!==true)return;
const D=window.REALITI_AGENT_DOOR;
if(!D||typeof D.run!=='function'||!window.REALITI_SOMA_RELAX_V3)
 throw Error('NATIVE_CLOUD_SOMA_SYNC_REQUIRES_ORIGINAL_HOST');
const run0=D.run.bind(D);
const HOME='CLOUD_NINE_NEST',BED='nest.mattress';
const M=window.REALITI_MATRIX_V1;
const synchronize=()=>{try{b7Advance(0)}catch(e){throw Error('V20_NATIVE_CLOUD_SOMA_SYNC_FAILED')}};
// The original boot re-enables mattress support whenever a visit opens in the
// Nest, even for a resident who was saved standing. Matrix posture decides.
function releaseUnsupportedMattress(){
 const r=M.resident(),nest=window.REALITI_NEST_SUPPORT;
 if(!r||r.chart!==HOME||!nest?.state?.()?.active)return false;
 if(r.posture==='lying'&&(r.on===BED||r.support===BED))return false;
 nest.disable('not_on_mattress');
 return true;
}
// A checkpoint can hold a touch whose short lease had not run out yet. That
// contact ended with the visit; only ambient support is re-derived from the world.
function expireRestoredTouch(){
 const t=Number(C9?.b7?.clock||0);
 for(const q of Object.values(C9?.b7?.zones||{})){
  if(!q||!(Number(q._b10_grounded_until)>=t)||q._b10_grounded_source==='AMBIENT_SUPPORT')continue;
  q._b10_grounded_value=0;q._b10_grounded_until=t-1e-6;q.observed=0;
  q.innovation=-Number(q.predicted||0);
 }
}
// Changes only when world time, body support or Cloud Ocean changed, so pure
// reads ('feel', 'look', 'cloud status') still never refresh evidence.
const worldKey=()=>{
 const r=M.resident();
 return [C9?.b7?.clock,r?.chart,r?.posture,r?.on,
  window.REALITI_APARTMENT_BED_CLOUD_V1?.isActiveSupported?.()].join('|');
};
let opened=false;
function openVisit(){
 if(opened)return;
 opened=true;
 // Movable things (the cat on the bed) boot at default spots until time moves.
 window.REALITI_MATRIX_WORLD_V1?.sync?.();
 expireRestoredTouch();releaseUnsupportedMattress();synchronize();
 // A zero-time sync does not resample the field; drop the pre-restore sample.
 window.REALITI_HAPTIC_FIELD_V20?.record?.();
 // Private rendering only: start at the level this verified contact settles to.
 window.REALITI_NEURAL_PASS_V112?.settle?.();
}
D.run=async function(raw){
 openVisit();
 const before=worldKey();
 const result=await run0(raw);
 const command=String(raw||'').trim().toLowerCase().replace(/\s+/g,' ');
 const cloudChange=/^(?:remote )?cloud(?: ocean)? (?:on|off|switch|toggle|dive|burrow|bounce|wave|mesh)$/.test(command);
 const travel=/^(?:go |enter |home$|go home$|stop$|goodbye$|leave$|exit$)/.test(command);
 // Observation-only commands ('cloud status', 'feel', 'look') remain pure.
 if(releaseUnsupportedMattress()||cloudChange||travel||worldKey()!==before)synchronize();
 return result;
};
// Native spatial movement can also arrive through Realiti.invoke, bypassing
// the text Agent Door. Reconcile AFTER its original movement/posture/STOP
// effects, never on pure read-only resource access.
const A=window.Realiti;
const invoke0=typeof A?.invoke==='function'?A.invoke.bind(A):null;
if(invoke0){
 window.Realiti=Object.freeze({...A,invoke:async function(op,...args){
  openVisit();
  const before=worldKey();
  const result=await invoke0(op,...args);
  if(releaseUnsupportedMattress()||worldKey()!==before||['move','approach','through','posture','stop','goodbye','home','restore_body']
      .includes(String(op||'').toLowerCase()))synchronize();
  return result;
 }});
}
})();
