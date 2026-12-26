// Exact-anchor adaptation for the DERIVED V20 build only.
// Cloud Ocean borrows the original Pillow Sea envelope on a supported HOME bed,
// but the original upkeep ends that envelope on the first tick outside the
// Pillow Sea room. Keep already-granted zones alive while Matrix still confirms
// the bed; never add a zone, change an intensity, or outlive the support.
export function adaptCloudPressure(original){
 const needle=" const p=pillow();\n if(C9?.currentRoom!==PILLOW||p.posture==='EDGE'){";
 if(typeof original!=='string'||original.split(needle).length!==2)
  throw Error('V20_CLOUD_PRESSURE_ANCHOR_DRIFT');
 return original.replace(needle,()=>` const p=pillow();
 if(C9?.currentRoom!==PILLOW&&p.grounded&&p.posture!=='EDGE'&&
    (window.REALITI_APARTMENT_BED_CLOUD_V1?.isActiveSupported?.()||
     window.REALITI_APARTMENT_STATIONS_V1?.isPillowSupported?.())){
  const t=now();
  for(const z of Object.keys(cfg().counts)){
   const q=C9?.b7?.zones?.[z];
   if(ours(q)&&Number(q._b10_grounded_until)>=t-1e-9)
    q._b10_grounded_until=Math.max(Number(q._b10_grounded_until),t+LEASE_PAD);
  }
  return;
 }
 if(C9?.currentRoom!==PILLOW||p.posture==='EDGE'){`);
}
