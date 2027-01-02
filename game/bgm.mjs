import {enishiSoundSamples} from './enishi-sound.mjs?v=enishiWarp1';
import {playRooster} from './inn-morning.mjs?v=innMorning1';
import {BATTLE_SE} from './battle-impact.mjs?v=gearEffects1';

// Scene music loops; the opening, encounter horn and result jingles play only once.
const levels = {menu: .55, opening: .50, home: .50, field: .20, lake: .45, battle: .60, cave: .39, boss: .60, encounter: .74, victory: .85, promotion: .80};
const preference = 'hanachigiri-bgm-enabled';

// Every scene now has its approved dedicated track. Keep the lookup as a common routing point.
export const availableMusic=track=>track;

export const isLoopingMusic=track=>!['opening','encounter','victory','promotion'].includes(track);

export function sceneMusic(cinema, battling, zone, boss=false, promoted=false, exitResult=null) {
  if (cinema === 'waiting') return 'menu';
  if (cinema === 'playing') return 'opening';
  if (battling === 'enter') return 'encounter';
  // The camera keeps the combat state alive while it returns to exploration.
  // Keep the result cue (and its queued map track) intact across that phase.
  if (battling === 'win' || (battling === 'leave' && exitResult === 'win')) return promoted?'promotion':'victory';
  if (battling === 'leave') battling=false;
  if (battling) return boss?'boss':'battle';
  if (zone === 'clay') return 'cave';
  if (zone === 'lake'||zone==='earth'||zone==='bridge-village'||zone==='east-port'||zone==='woodwork-village') return 'lake';
  return zone === 'valley' ? 'home' : 'field';
}

export function createMusic(buttons, openingSeconds) {
  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch {}
  let context, current, pending, active;
  let selected = 'menu', resultCue=null, queued=null;
  // Keep the last region available when returning from a short battle.
  const buffers = new Map();
  const jingles=new Map();
  const isJingle=track=>track==='victory'||track==='promotion';
  function loadJingle(track){
    if(!jingles.has(track)){
      const url=new URL('./assets/bgm/'+track+'.mp3?v=victorySeam1',import.meta.url);
      const promise=fetch(url).then(response=>{if(!response.ok)throw Error('Jingle HTTP '+response.status);return response.arrayBuffer();}).then(data=>context.decodeAudioData(data)).catch(error=>{jingles.delete(track);throw error;});
      jingles.set(track,promise);
    }
    return jingles.get(track);
  }
  const horn = new URL('./assets/se/horagai-encounter.mp3?v=horagai1', import.meta.url);
  let hornBuffer, hornLoad;
  function loadHorn() {
    if (hornBuffer) return Promise.resolve(hornBuffer);
    hornLoad ??= fetch(horn).then(response => {
      if (!response.ok) throw new Error('SE HTTP ' + response.status);
      return response.arrayBuffer();
    }).then(data => context.decodeAudioData(data)).then(data => hornBuffer = data)
      .catch(error => { hornLoad = null; throw error; });
    return hornLoad;
  }

  const effectBuffers=new Map(),effectLoads=new Map();
  function loadBattleSE(id){
    if(effectBuffers.has(id))return Promise.resolve(effectBuffers.get(id));
    if(effectLoads.has(id))return effectLoads.get(id);
    const url=new URL('./assets/se/'+BATTLE_SE[id].file+'?v=battleEvade1',import.meta.url);
    const task=fetch(url).then(response=>{
      if(!response.ok)throw Error('SE HTTP '+response.status);
      return response.arrayBuffer();
    }).then(data=>context.decodeAudioData(data)).then(buffer=>{
      effectBuffers.set(id,buffer);return buffer;
    }).finally(()=>effectLoads.delete(id));
    effectLoads.set(id,task);return task;
  }
  function playBattleSE(id){
    const buffer=effectBuffers.get(id);
    if(!enabled||document.hidden||context?.state!=='running'||!buffer)return;
    const source=context.createBufferSource(),gain=context.createGain();
    source.buffer=buffer;gain.gain.value=BATTLE_SE[id].gain;
    source.connect(gain).connect(context.destination);
    source.onended=()=>{source.disconnect();gain.disconnect();};
    source.start(context.currentTime);
  }

  function playWaterHarp(){
    if (!enabled || document.hidden || context?.state !== 'running') return;
    // A four-note plucked, watery arpeggio, with restrained second partial.
    for (const [i,hz] of [392,523.25,659.25,783.99].entries()){
      for(const [harmonic,level,decay] of [[1,.09,.7],[2,.027,.29],[3,.012,.13]]){
        const t=context.currentTime+i*.125,o=context.createOscillator(),g=context.createGain();
        o.type='sine';o.frequency.value=hz*harmonic;g.gain.setValueAtTime(.0001,t);
        g.gain.exponentialRampToValueAtTime(level,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+decay);
        o.connect(g).connect(context.destination);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+decay+.01);
      }
    }
  }
  function playEarthRumble() {
    if (!enabled || document.hidden || context?.state !== 'running') return;
    const now=context.currentTime;
    const buf=context.createBuffer(1,Math.ceil(context.sampleRate*1.7),context.sampleRate),data=buf.getChannelData(0);
    let last=0;for(let i=0;i<data.length;i++){last=(last+.09*(Math.random()*2-1))*.965;const u=i/data.length;data[i]=last*Math.sin(Math.PI*u)*.85;}
    const src=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    src.buffer=buf;filter.type='lowpass';filter.frequency.value=165;gain.gain.value=.65;
    src.connect(filter).connect(gain).connect(context.destination);src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect();};src.start(now);
  }
  function playClayBell() {
    if (!enabled || document.hidden || context?.state !== 'running') return;
    // A small earthenware bell: rounded resonant modes with a short dry clapper.
    const now=context.currentTime;
    for (const [hz,level,decay] of [[770,.16,.38],[1158,.075,.19],[1840,.038,.095],[2470,.016,.055]]) {
      const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.value=hz;
      g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.006);
      g.gain.exponentialRampToValueAtTime(.0001,now+decay);o.connect(g).connect(context.destination);
      o.onended=()=>{o.disconnect();g.disconnect();};o.start(now);o.stop(now+decay+.01);
    }
  }

  // A single faint metal chime when a collectible answers the bell.
  // It shares the existing audio context and setting; never interrupts music.
  function playTideBell(){
    if(!enabled||document.hidden||context?.state!=='running')return;
    const now=context.currentTime;
    for(const [hz,level,decay] of [[1040,.045,.58],[1868,.019,.34],[2673,.009,.16]]){
      const o=context.createOscillator(),g=context.createGain();o.type='sine';o.frequency.value=hz;
      g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(level,now+.008);
      g.gain.exponentialRampToValueAtTime(.0001,now+decay);o.connect(g).connect(context.destination);
      o.onended=()=>{o.disconnect();g.disconnect();};o.start(now);o.stop(now+decay+.01);
    }
  }
  const enishiBuffers=new Map();
  function playEnishiSE(phase){
    if(!enabled||document.hidden||context?.state!=='running')return;
    if(!enishiBuffers.has(phase)){
      const data=enishiSoundSamples(context.sampleRate,phase),buffer=context.createBuffer(1,data.length,context.sampleRate);
      buffer.getChannelData(0).set(data);enishiBuffers.set(phase,buffer);
    }
    const src=context.createBufferSource(),gain=context.createGain();
    src.buffer=enishiBuffers.get(phase);gain.gain.value=.7;
    src.connect(gain).connect(context.destination);src.onended=()=>{src.disconnect();gain.disconnect();};src.start(context.currentTime);
  }
  function updateButtons() {
    // The setting represents player intent, not transient AudioContext state.
    for (const button of buttons) {
      if(button.getAttribute?.('aria-pressed')===String(enabled))continue;
      button.setAttribute('aria-pressed', String(enabled));
      button.textContent = enabled ? 'BGM 入' : 'BGM 切';
    }
  }

  function fadeOut(quick=false) {
    if (!active) return context?.currentTime??0;
    const {source, gain} = active, now = context.currentTime;
    const fade=quick?.006:.12, stopAt=now+fade+(quick?.002:.01);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + fade);
    active = null;
    source.stop(stopAt);
    return stopAt;
  }

  function cancelReturn(){
    resultCue?.returnRequest?.abort();
    if(!queued)return;
    const node=queued;queued=null;
    node.source.stop(context.currentTime);
  }

  function remember(track,buffer){
    buffers.delete(track);buffers.set(track,buffer);
    if(buffers.size>2)buffers.delete(buffers.keys().next().value);
  }

  function queueReturn(cue,endAt){
    if(!cue?.after)return;
    function arm(buffer){
      if(resultCue!==cue||cue.finished||!enabled||document.hidden||context.state!=='running'||selected!==cue.track||queued||context.currentTime>=endAt)return;
      remember(cue.after,buffer);
      const source=context.createBufferSource(),gain=context.createGain();
      source.buffer=buffer;source.loop=true;
      source.connect(gain).connect(context.destination);
      gain.gain.setValueAtTime(0,endAt);
      gain.gain.linearRampToValueAtTime(levels[cue.after],endAt+.025);
      source.onended=()=>{source.disconnect();gain.disconnect();if(active?.source===source)active=null;};
      queued={source,gain,track:cue.after};
      // Schedule on the audio clock rather than waiting for the result screen or a frame callback.
      source.start(endAt,0);
    }
    const cached=buffers.get(cue.after);
    if(cached){arm(cached);return;}
    const request=new AbortController();cue.returnRequest=request;
    const url=new URL('./assets/bgm/'+cue.after+'.mp3?v=victorySeam1',import.meta.url);
    void fetch(url,{signal:request.signal}).then(response=>{
      if(!response.ok)throw Error('BGM HTTP '+response.status);
      return response.arrayBuffer();
    }).then(data=>context.decodeAudioData(data)).then(buffer=>{
      if(!request.signal.aborted&&resultCue===cue){remember(cue.after,buffer);arm(buffer);}
    }).catch(()=>{}).finally(()=>{if(cue.returnRequest===request)cue.returnRequest=null;});
  }

  function finishResult(cue){
    if(resultCue!==cue||!cue.after||selected!==cue.track)return;
    cue.finished=true;selected=cue.after;current=null;
    if(queued?.track===selected){active=queued;queued=null;current=selected;}
    else void play();
    if(cue.closed)resultCue=null;
  }

  function select(track,after=null) {
    track=availableMusic(track);
    if(isJingle(track)&&after){
      // A win is displayed across many frames. Neither the sting nor the return may restart.
      if(resultCue?.track===track&&resultCue.after===after)return;
      cancelReturn();resultCue={track,after,finished:false,closed:false,cutAt:0};
    }else if(resultCue){
      if(track===resultCue.after&&!resultCue.finished&&enabled){
        // Allow the player to close the result without cutting the sting short.
        resultCue.closed=true;return;
      }
      cancelReturn();resultCue=null;
    }
    if (selected === track) return;
    selected = track;
    pending?.abort();
    pending = null;
    const stoppedAt=fadeOut(isJingle(track));
    if(resultCue?.track===track)resultCue.cutAt=stoppedAt;
    current = null;
    void play();
  }

  async function play() {
    if (!enabled || document.hidden || context?.state !== 'running' || current === selected || pending) return;
    const track = selected, request = new AbortController();
    pending = request;
    try {
      let buffer = track === 'encounter' ? await loadHorn() : isJingle(track) ? await loadJingle(track) : buffers.get(track);
      if (!buffer) {
        const url = new URL('./assets/bgm/' + track + '.mp3?v=victorySeam1', import.meta.url);
        const response = await fetch(url, {signal: request.signal});
        if (!response.ok) throw new Error('BGM HTTP ' + response.status);
        buffer = await context.decodeAudioData(await response.arrayBuffer());
      }
      if (request.signal.aborted || !enabled || document.hidden || context.state !== 'running') return;
      if (track !== 'encounter' && !isJingle(track)) {
        remember(track,buffer);
      }
      current = track;
      const offset = track === 'opening' ? openingSeconds() : 0;
      if (offset >= buffer.duration) return;
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      source.loop = isLoopingMusic(track);
      source.connect(gain).connect(context.destination);
      const cue=resultCue?.track===track?resultCue:null;
      const now = Math.max(context.currentTime,cue?.cutAt??0);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(levels[track], now + (track === 'encounter'||isJingle(track) ? .008 : .12));
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (active?.source !== source) return;
        active = null;
        if(cue)finishResult(cue);
      };
      active = {source, gain};
      source.start(now, offset);
      if(cue)queueReturn(cue,now+buffer.duration-offset);
    } catch (err) {
      if (!request.signal.aborted) {
        current = null;
        console.warn('BGM:', track, err);
        const cue=resultCue?.track===track?resultCue:null;
        if(cue){pending=null;finishResult(cue);}
      }
    } finally {
      if (pending === request) pending = null;
      updateButtons();
    }
  }

  function unlock() {
    if (!enabled || document.hidden) return;
    try {
      if (!context) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Audio) return;
        context = new Audio();
        context.onstatechange = () => { updateButtons(); void play(); };
      }
      void loadHorn().catch(() => {});
      for(const id of Object.keys(BATTLE_SE))void loadBattleSE(id).catch(()=>{});
      for(const key of ['victory','promotion'])void loadJingle(key).catch(()=>{});
      if (context.state === 'running') { void play(); return; }
      const resuming=context.resume();
      void resuming.then(play).catch(updateButtons);return resuming;
    } catch { updateButtons(); }
  }

  function playInnCrow(delay) {
    const at = performance.now() + delay;
    const unlocking = unlock();
    const cue = () => {
      const remaining = (at - performance.now()) / 1000;
      if (!enabled || document.hidden || context?.state !== 'running' || remaining < -.06) return;
      try { playRooster(context, Math.max(0, remaining)); } catch {}
    };
    if (context?.state === 'running') cue();
    else void unlocking?.then(cue).catch(() => {});
  }

  for (const button of buttons) button.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    if (enabled) unlock();
    else {
      pending?.abort();
      pending = null;
      current = null;
      cancelReturn();
      fadeOut();
    }
    updateButtons();
  });
  // Run resume() within a user gesture for iPhone Safari.
  function gesture(event) {
    if (!buttons.some(button => button.contains(event.target))) unlock();
  }
  document.addEventListener('click', gesture, true);
  document.addEventListener('keydown', gesture, true);
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) void context.suspend().catch(() => {});
    else unlock();
  });
  updateButtons();
  return {select, playBattleSE, playInnCrow, playClayBell, playEarthRumble, playWaterHarp, playTideBell, playEnishiSE};
}
