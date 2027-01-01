// Original short nonmusical transfer SE: a soft thread-like air sweep and
// resonant inharmonic bell shimmer. Deterministic samples, no external media.
export function enishiSoundSamples(rate,phase){
 const depart=phase==='depart',length=Math.ceil(rate*(depart?.82:1.12)),samples=new Float32Array(length);
 let state=0x6e697368,last=0,angle=0;
 for(let i=0;i<length;i++){
  const t=i/rate,u=i/(length-1);
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  const noise=state/4294967296*2-1;last=.78*last+.22*noise;
  const hz=depart?180+720*u*u:820-530*u;
  angle+=2*Math.PI*hz/rate;
  const edge=Math.min(1,t/.035,Math.max(0,(1-u)*8));
  const swoosh=Math.sin(Math.PI*u)**1.6*(.24*(noise-last)+.12*Math.sin(angle));
  const offset=depart?.12:.045,ring=t-offset,ringEnv=ring>0?Math.min(1,ring/.018)*Math.exp(-ring*(depart?3.8:4.5)):0;
  const chime=ringEnv*(.20*Math.sin(2*Math.PI*698*ring)+.061*Math.sin(2*Math.PI*1129*ring)+.034*Math.sin(2*Math.PI*1973*ring));
  samples[i]=edge*(swoosh+chime);
 }
 return samples;
}
