


export function playHit(counter) {
  noise(0.09, 0.5, 2400, 'bandpass');
  tone(150, 0.14, 'sine', 0.7, 55);
  if (counter) tone(880, 0.1, 'square', 0.12, 660);
}

export function playBlock() {
  tone(1244, 0.16, 'triangle', 0.28, 1180);
  tone(1866, 0.1, 'sine', 0.14, 1800);
  noise(0.05, 0.16, 5200, 'highpass');
}

export function playWhiff() {
  noise(0.16, 0.22, 900, 'bandpass');
}

export function playBell() {
  tone(196, 1.6, 'sine', 0.5);
  tone(294, 1.2, 'sine', 0.28);
  tone(392, 0.9, 'sine', 0.16);
  tone(587, 0.6, 'sine', 0.08);
}

export function playThrow() {
  noise(0.12, 0.4, 700, 'lowpass');
  tone(220, 0.12, 'sine', 0.4, 90);
}

export function playClick() {
  tone(660, 0.06, 'square', 0.1);
}

export function handleAudioEvents(events) {
  for (const e of events) {
    if (e.type === 'hit') playHit(false);
    else if (e.type === 'counter') playHit(true);
    else if (e.type === 'block') playBlock();
    else if (e.type === 'whiff') playWhiff();
    else if (e.type === 'throw') playThrow();
    else if (e.type === 'ko') playBell();
  }
}

let actx = null;
let master = null;

function ensure() {
  if (typeof window === 'undefined') return null;
  if (!actx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    actx = new AC();
    master = actx.createGain();
    master.gain.value = 0.32;
    master.connect(actx.destination);
  }
  if (actx.state === 'suspended') actx.resume().catch(() => {});
  return actx;
}

function tone(freq, dur, type, vol, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g).connect(master);
  o.start();
  o.stop(ac.currentTime + dur + 0.02);
}

function noise(dur, vol, filterFreq, type = 'lowpass') {
  const ac = ensure();
  if (!ac) return;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start();
}

