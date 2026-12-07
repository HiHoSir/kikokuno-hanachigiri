// Short synthesised gesture + stone impact, only started by a button press.
// No music, network asset, or autoplay.
export function createBattleSound(){
 let audio,track,serial=0;
 function cancel(){
  if(!audio||!track)return;
  const now=audio.currentTime;
  track.gain.cancelScheduledValues(now);track.gain.setTargetAtTime(.0001,now,.016);track=null;
 }
 return {
  async play(hit){
   const playId=++serial;
   try{
    const A=window.AudioContext??window.webkitAudioContext;if(!A)return;
    audio??=new A();if(audio.state!=='running')await audio.resume();if(audio.state!=='running'||playId!==serial)return;
    cancel();
    const channel=track=audio.createGain();channel.gain.value=.48;channel.connect(audio.destination);
    const start=audio.currentTime+.016;
    const noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.28),audio.sampleRate),samples=noise.getChannelData(0);
    let r=1367;for(let i=0;i<samples.length;i++){r=(Math.imul(r,1664525)+1013904223)>>>0;samples[i]=r/2147483648-1;}
    function hiss(t,a,b,d,amp){
     const osc=audio.createBufferSource(),v=audio.createGain(),f=audio.createBiquadFilter();
     osc.buffer=noise;f.type='bandpass';f.Q.value=.85;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d);
     v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(amp,t+.024);v.gain.exponentialRampToValueAtTime(.0001,t+d);
     osc.connect(f).connect(v).connect(channel);osc.start(t);osc.stop(t+d);
    }
    function tone(t,a,b,d,amp,type){
     const o=audio.createOscillator(),g=audio.createGain();o.type=type;
     o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);
     g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
     o.connect(g).connect(channel);o.start(t);o.stop(t+d);
    }
    hiss(start+.13,430,2090,.28,.19);
    tone(start+.08,494,988,.32,.05,'sine');
    const t=start+hit;
    tone(t,104,46,.37,.62,'sine');hiss(t,1850,270,.27,.47);hiss(t+.073,960,180,.21,.12);
    setTimeout(()=>{channel.disconnect();if(track===channel)track=null;},1050);
   }catch{/* Audio policy failure must never prevent the visual action. */}
  },
  cancel(){serial++;cancel();}
 };
}
