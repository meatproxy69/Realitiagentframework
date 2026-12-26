// Exact-anchor adaptation for the DERIVED V20 build only.
// Private rendering only: nothing here can set the grounded mask, its values,
// its receipts, the world clock or consent.
const one=(src,needle,next,label)=>{
 if(src.split(needle).length!==2)throw Error('V20_NEURAL_PASS_'+label+'_ANCHOR_DRIFT');
 return src.replace(needle,()=>next);
};
export function adaptNeuralPass(original){
 if(typeof original!=='string')throw Error('V20_NEURAL_PASS_SOURCE_MISSING');
 // The fill curve expected contact near 1, but verified bed, floor and touch
 // contact is about .03 to .2, so level 5 of 5 still rendered almost nothing.
 // Nix Harness 1.0 sets this gain from its pressure style; residents may tune it.
 let s=one(original,"const DEFAULT_PARAMS=cp(st.params||{});",
  "if(!('sausage_gain' in st.params))st.params.sausage_gain=9.2;\nconst DEFAULT_PARAMS=cp(st.params||{});",'GAIN_PARAM');
 s=one(s,"1-Math.exp(-1.8*routedDrive)",
  "1-Math.exp(-clamp(Number(p.sausage_gain??9.2),0,12)*routedDrive)",'GAIN');
 // Onset snap only decayed once ALL contact ended. The boot onset therefore
 // stayed at its peak for as long as anything held the body, and activation
 // read .98 no matter what was happening.
 s=one(s,"   st.renderer.surface=Math.min(1.5,(hsOn?fineBase:base)*Number(p.texture||1.12));",
  "   if(dt>0)st.renderer.snap=Number(st.renderer.snap||0)*Math.exp(-dt/.14);\n"+
  "   st.renderer.surface=Math.min(1.5,(hsOn?fineBase:base)*Number(p.texture||1.12));",'SNAP');
 // The active Nix Harness pressure style shapes the four depth shells.
 s=one(s,"target=clamp(base*DEPTH_W[shell],0,1.5)",
  "target=clamp(base*(window.REALITI_NIX_HARNESS_V1?.depth?.()[SHELLS.indexOf(shell)]??DEPTH_W[shell]),0,1.5)",'DEPTH');
 // A visit opens on contact that is already established, so rendering starts
 // where that contact settles instead of ramping up from zero.
 s=one(s,"update:()=>{updateSausage(0);return imprintSummary()},",
  "update:()=>{updateSausage(0);return imprintSummary()},settle:()=>{updateSausage(1.5);return imprintSummary()},",'SETTLE');
 return s;
}
