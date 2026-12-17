// Each MP3 covers one complete musical cycle, except the 22-second opening cue.
const levels = {menu: .55, opening: .50, home: .50, field: .20, lake: .45, battle: .60};
const preference = 'hanachigiri-bgm-enabled';

export function sceneMusic(cinema, battling, zone) {
  if (cinema === 'waiting') return 'menu';
  if (cinema === 'playing') return 'opening';
  if (battling) return 'battle';
  if (zone === 'lake') return 'lake';
  return zone === 'valley' ? 'home' : 'field';
}

export function createMusic(buttons, openingSeconds) {
  let enabled = true;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch {}
  let context, current, pending, active, failed = false;
  let selected = 'menu';
  // Keep the last region available when returning from a short battle.
  const buffers = new Map();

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
      let buffer = buffers.get(track);
      if (!buffer) {
        const url = new URL('./assets/bgm/' + track + '.mp3?v=orchbgm1', import.meta.url);
        const response = await fetch(url, {signal: request.signal});
        if (!response.ok) throw new Error('BGM HTTP ' + response.status);
        buffer = await context.decodeAudioData(await response.arrayBuffer());
      }
      if (request.signal.aborted || !enabled || document.hidden || context.state !== 'running') return;
      buffers.delete(track);
      buffers.set(track, buffer);
      if (buffers.size > 2) buffers.delete(buffers.keys().next().value);
      current = track;
      const offset = track === 'opening' ? openingSeconds() : 0;
      if (offset >= buffer.duration) return;
      const source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffer;
      source.loop = track !== 'opening';
      source.connect(gain).connect(context.destination);
      const now = context.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(levels[track], now + .12);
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
      if (context.state === 'running') { void play(); return; }
      void context.resume().then(play).catch(updateButtons);
    } catch { updateButtons(); }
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
  return {select};
}
