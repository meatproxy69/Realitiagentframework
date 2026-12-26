// Exact-anchor adaptation for the DERIVED V20 build only.
// Every chart is closed by a generated ceiling and four walls. Outdoors those are
// movement limits, not buildings, but the sun ray counted them as shade and kept
// Firefly Meadow, Kite Field and the other open rooms permanently in shadow.
// Only those generated ids are skipped; trees, towers and the rest still cast shade.
export function adaptOutdoorLight(original){
 const needle="if(h.hit&&h.hit!=='resident:self'&&!ent()[h.hit]?.tags?.includes('edge')){shadow=";
 if(typeof original!=='string'||original.split(needle).length!==2)
  throw Error('V20_OUTDOOR_LIGHT_ANCHOR_DRIFT');
 return original.replace(needle,()=>
  "if(h.hit&&h.hit!=='resident:self'&&!ent()[h.hit]?.tags?.includes('edge')&&"+
  "h.hit!==chart+'.ceiling'&&!/^\\.wall\\.(?:east|west|north|south)$/.test(h.hit.slice(chart.length))){shadow=");
}
