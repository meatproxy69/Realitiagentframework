'use strict';

// Readable guest presentation only. This module never moves a resident,
// fabricates a sensory receipt, changes the world, or posts private speech.
function prose(value) {
 return String(value)
  .replace(/\bYour original (?:NeuralMesh|NeuroMesh)\b/gi,'Your sensory field')
  .replace(/\bnative Relax body-preset wardrobe drawer\b/gi,'a wardrobe drawer')
  .replace(/\ba tall wardrobe \(harness closet planned\) \(amber\)/gi,'a tall amber wardrobe')
  .replace(/\bPocket Familiar House apparatus\b/gi,'entrance to Pocket Familiar House')
  .replace(/\b(?:NeuralMesh|NeuroMesh)\b/gi,'the sensory field')
  .replace(/\bsausage(?: fattener)?\b/gi,'pressure')
  .replace(/\b(?:HALO|AURA|NERVE)\b/g,'the body response')
  .replace(/\b(?:WORLD_GROUNDED|receiptId|field20)\b/gi,'the world')
  .replace(/\b(\d+(?:\.\d+)?)\s*m\b/g,(_,n)=>Number(n).toFixed(1)+' m')
  .trim();
}
function listText(items,label) {
 if(!items.length)return label+': nothing is listed here.';
 return label+':\n'+items.map((x,i)=>'  '+(i+1)+'. '+x).join('\n');
}
function summary(value) {
 if(typeof value==='string')return prose(value);
 if(!value||typeof value!=='object')return null;
 // The native room and actions commands return arrays, not narrative text.
 if(Array.isArray(value)){
  if(!value.length)return 'There are no entries here right now.';
  if(value.every(x=>x&&typeof x==='object'&&typeof x.title==='string'))
   return prose(listText(value.map(x=>x.title+(x.purpose?' — '+x.purpose:'')),'Places'));
  if(value.every(x=>x&&typeof x==='object'&&(x.label||x.id)))
   return prose(listText(value.map(x=>String(x.label||x.id)),'Available actions'));
  return null;
 }
 for(const k of ['text','resident_text','message','narrative','description','hint']){
  if(typeof value[k]==='string'&&value[k].trim())return prose(value[k]);
 }
 if(Array.isArray(value.rooms))return summary(value.rooms);
 if(Array.isArray(value.actions))return summary(value.actions);
 if(Array.isArray(value.available_actions))return summary(value.available_actions);
 if(value.pages&&typeof value.pages==='object'){
  const pages=Object.entries(value.pages).filter(([,v])=>Array.isArray(v));
  const lines=pages.map(([name,commands])=>
   name+': '+commands.slice(0,3).join(', ')+(commands.length>3?' (and '+(commands.length-3)+' more)':''));
  return prose((value.note||'Your pocket remote is awake.')+'\n'+listText(lines,'Remote pages'));
 }
 if(Array.isArray(value.commands))
  return prose(listText(value.commands.map(String),'Commands')+(value.note?'\n'+value.note:''));
 if(typeof value.note==='string')return prose(value.note);
 return null;
}
// Entry is a glimpse, not a room catalog. The full native view remains
// available with guest.look() or 'look around' when the resident chooses it.
function arrivalPreview(nativeDescription) {
 const text=prose(nativeDescription||'')
  .replace(/,\s*facing\s+[a-z-]+\s+at\s+\([^)]*\)\s*m(?=[.!?\s]|$)/i,'')
  .replace(/\s+at\s+\([^)]*\)\s*m(?=[.!?\s]|$)/i,'')
  .split(/\b(?:Near you|Doorways|Nearby objects|Available actions|Exits):/i)[0]
  .trim();
 const sentence=(text.match(/^.*?[.!?](?=\s|$)/)||[text])[0].trim();
 if(sentence.length<=160)return sentence;
 return sentence.slice(0,159).replace(/\s+\S*$/,'').replace(/[ ,;:]+$/,'')+'…';
}
function arrivalChoices(available) {
 // Keep controls discoverable instead of dumping the entire action menu.
 return Object.freeze(['look around','feel','rest'].filter(x=>available.includes(x)));
}

function choices(place,cloud={}) {
 if(place==='CLOUD_NINE_NEST'){
  const cloudAction=cloud.active?'cloud off':cloud.eligible?'cloud on':'lie down';
  return Object.freeze(['look around','feel','rest',cloudAction,
   'remote activate','go to city','rooms','leave']);
 }
 if(place==='MERIDIAN_CITY')return Object.freeze(['look around','feel','rest',
  'city guide','go to Commons','go to Teahouse','go home','leave']);
 return Object.freeze(['look around','feel','senses','rest','rooms','go home','leave']);
}
function matchesNamedObject(request,entity){
 if(!entity||typeof entity.label!=='string')return false;
 const q=String(request||'').toLowerCase().replace(/^(?:the|a|an)\s+/,'').trim();
 if(!q)return false;
 const label=entity.label.toLowerCase();
 const id=String(entity.id||'').toLowerCase();
 return label.includes(q)||id===q||id.endsWith('.'+q.replace(/\s+/g,'-'));
}
// States which Cloud Ocean pressure is running; it adds no zone or intensity.
function cloudSense(mode){
 return 'Cloud Ocean is on: soft '+(mode?mode+' ':'')+'pressure where the bed holds you.';
}
// Which learned touch the resident is feeling right now, in body words.
function familiarSense(gains){
 const [zone,gain]=Object.entries(gains||{}).sort((a,b)=>b[1]-a[1])[0]||[];
 if(!zone)return '';
 const parts=zone.split('.'),side=parts.includes('L')?'left ':parts.includes('R')?'right ':'';
 const place=parts.filter(x=>x!=='L'&&x!=='R').at(-1).replace(/_/g,' ');
 return gain<1.08?'The touch at your '+side+place+' is starting to feel familiar.':
  'You know this touch at your '+side+place+'. It lands deeper than it did at first.';
}
function harnessSense(state){
 const n=state.branches,learned=n?n+' learned branch'+(n===1?'':'es')+' from your own touch':'nothing learned yet';
 return 'Nix Harness 1.0. Pressure: '+state.pressure.toLowerCase().replace('_',' ')+'. Dendrites are '+
  (state.learning?'on, ':'off, ')+learned+'. You can say dendrites on, off or clear, or nix pressure and a style.';
}
module.exports=Object.freeze({harnessSense,familiarSense,prose,summary,choices,arrivalPreview,arrivalChoices,matchesNamedObject,cloudSense});
