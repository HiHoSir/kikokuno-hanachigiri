import {playRooster} from './inn-morning.mjs?v=innMorning1';

// Each MP3 covers one complete musical cycle, except the opening and the short encounter horn.
const levels = {menu: .55, opening: .50, home: .50, field: .20, lake: .45, battle: .60, cave: .39, boss: .60, encounter: .74};
const preference = 'hanachigiri-bgm-enabled';

// Separate music slots. Until dedicated audio is provided, use the existing approved files.
const temporaryTracks={cave:'field',boss:'battle'};
export const availableMusic=track=>temporaryTracks[track]??track;

export function sceneMusic(cinema, battling, zone, boss=false) {
  if (cinema === 'waiting') return 'menu';
  if (cinema === 'playing') return 'opening';
  if (battling === 'enter') return 'encounter';
  if (battling) return boss?'boss':'battle';
  if (zone === 'clay') return 'cave';
  if (zone === 'lake'||zone==='earth') return 'lake';
  return zone === 'valley' ? 'home' : 'field';
}

export function createMusic(buttons, openingSeconds) {
  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch {}
  let context, current, pending, active, failed = false;
  let selected = 'menu';
  // Keep the last region available when returning from a short battle.
  const buffers = new Map();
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

  const criticalHit = new URL('./assets/se/critical-hit.mp3?v=criticalSlash1', import.meta.url);
  let criticalBuffer, criticalLoad;
  function loadCriticalHit() {
    if (criticalBuffer) return Promise.resolve(criticalBuffer);
    criticalLoad ??= fetch(criticalHit).then(response => {
      if (!response.ok) throw new Error('SE HTTP ' + response.status);
      return response.arrayBuffer();
    }).then(data => context.decodeAudioData(data)).then(data => criticalBuffer = data)
      .catch(error => { criticalLoad = null; throw error; });
    return criticalLoad;
  }

  function playCriticalHit() {
    // Drop a missing cue rather than playing a late sound out of sync.
    if (!enabled || document.hidden || context?.state !== 'running' || !criticalBuffer) return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = criticalBuffer;
    gain.gain.value = .64;
    source.connect(gain).connect(context.destination);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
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

  function updateButtons() {
    const playing = Boolean(enabled && context?.state === 'running' && !failed);
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(playing));
      button.textContent = playing ? 'BGM 入' : enabled ? 'BGMを聴く' : 'BGM 切';
    }
  }

  function fadeOut() {
    if (!active) return;
    const {source, gain} = active, now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + .12);
    source.stop(now + .13);
    active = null;
  }

  function select(track) {
    track=availableMusic(track);
    if (selected === track) return;
    selected = track;
    pending?.abort();
    pending = null;
    failed = false;
    fadeOut();
    current = null;
    void play();
  }

  async function play() {
    if (!enabled || document.hidden || context?.state !== 'running' || current === selected || pending) return;
    const track = selected, request = new AbortController();
    pending = request;
    try {
      let buffer = track === 'encounter' ? await loadHorn() : buffers.get(track);
      if (!buffer) {
        const url = new URL('./assets/bgm/' + track + '.mp3?v=orchbgm1', import.meta.url);
        const response = await fetch(url, {signal: request.signal});
        if (!response.ok) throw new Error('BGM HTTP ' + response.status);
        buffer = await context.decodeAudioData(await response.arrayBuffer());
      }
      if (request.signal.aborted || !enabled || document.hidden || context.state !== 'running') return;
      if (track !== 'encounter') {
        buffers.delete(track);
        buffers.set(track, buffer);
        if (buffers.size > 2) buffers.delete(buffers.keys().next().value);
      }
      current = track;
      const offset = track === 'opening' ? openingSeconds() : 0;
      if (offset >= buffer.duration) return;
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      source.loop = track !== 'opening' && track !== 'encounter';
      source.connect(gain).connect(context.destination);
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(levels[track], now + (track === 'encounter' ? .008 : .12));
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        if (active?.source === source) active = null;
      };
      active = {source, gain};
      source.start(now, offset);
      failed = false;
    } catch (err) {
      if (!request.signal.aborted) {
        current = null;
        failed = true;
        console.warn('BGM:', track, err);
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
      void loadCriticalHit().catch(() => {});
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
    enabled = !(enabled && context?.state === 'running' && !failed);
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch {}
    if (enabled) unlock();
    else {
      pending?.abort();
      pending = null;
      current = null;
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
  return {select, playCriticalHit, playInnCrow, playClayBell, playEarthRumble, playWaterHarp};
}
