

import { createMatchState, stepFixedFrame } from './match.js';
import { InputBuffer } from './input.js';
import { handleEvents } from './vfx.js';

export const SHOT_SCENARIOS = {
  cover: {
    id: 'cover', file: '01-cover.jpg', p1: 'mara', p2: 'tark', seed: 7,
    round: 3, timer: 58, p1hp: 646, p2hp: 521, p1wins: 1, p2wins: 1,
    p1meter: 35, p2meter: 60, p1x: 540, p2x: 740,

    script: [
      { at: 0, p1: { press: ['heavy'] } },
      { at: 2, p2: { press: ['heavy'] } },
    ],
    capture: { type: 'event', event: 'counter', after: 2 },
  },
  block: {
    id: 'block', file: '02-block.jpg', p1: 'mara', p2: 'tark', seed: 11,
    round: 1, timer: 74, p1hp: 950, p2hp: 1080, p1wins: 0, p2wins: 0,
    p1meter: 20, p2meter: 45, p1x: 710, p2x: 560,

    script: [
      { at: 0, p1: { held: ['right'] }, p2: { press: ['heavy'] } },
    ],
    capture: { type: 'event', event: 'block', after: 2 },
  },
  spacing: {
    id: 'spacing', file: '03-spacing.jpg', p1: 'mara', p2: 'tark', seed: 21,
    round: 2, timer: 66, p1hp: 700, p2hp: 900, p1wins: 1, p2wins: 0,
    p1meter: 55, p2meter: 40, p1x: 395, p2x: 885,

    script: [
      { at: 0, p2: { held: ['down'], press: ['heavy'] } },
      { at: 5, p1: { held: ['right'], press: ['special'] } },
    ],
    capture: { type: 'frame', at: 40 },
    badges: [{ text: 'WHIFF PUNISH!', sub: 'LONG REACH', x: 640, y: 235, size: 15 }],
  },
  winner: {
    id: 'winner', file: '04-winner.jpg', p1: 'mara', p2: 'tark', seed: 33,
    round: 3, timer: 41, p1hp: 380, p2hp: 100, p1wins: 1, p2wins: 1,
    p1meter: 70, p2meter: 15, p1x: 550, p2x: 730,

    script: [
      { at: 0, p1: { press: ['heavy'] } },
    ],
    capture: { type: 'phase', phase: 'matchEnd', after: 8 },
  },
};

export const SHOT_ORDER = ['cover', 'block', 'spacing', 'winner'];

export function runDeterministicShot(id, log) {
  const sc = SHOT_SCENARIOS[id];
  if (!sc) throw new Error(`unknown shot ${id}`);
  const state = createMatchState(sc.p1, sc.p2, { seed: sc.seed });
  state.round = sc.round;
  state.phase = 'fight';
  state.phaseFrame = 0;
  state.timerFrames = sc.timer * 60;
  state.p1.hp = sc.p1hp;
  state.p2.hp = sc.p2hp;
  state.p1.meter = sc.p1meter;
  state.p2.meter = sc.p2meter;
  state.p1.roundsWon = sc.p1wins;
  state.p2.roundsWon = sc.p2wins;
  state.p1.x = sc.p1x;
  state.p2.x = sc.p2x;
  state.p1.displayHp = sc.p1hp;
  state.p2.displayHp = sc.p2hp;

  const b1 = new InputBuffer();
  const b2 = new InputBuffer();
  const maxFrames = 420;
  let pendingCapture = -1;
  for (let f = 0; f < maxFrames; f++) {
    for (const entry of sc.script) {
      if (entry.at !== f) continue;
      for (const [who, spec] of [['p1', entry.p1], ['p2', entry.p2]]) {
        if (!spec) continue;
        const buf = who === 'p1' ? b1 : b2;
        if (spec.held) buf.held = new Set(spec.held);
        if (spec.press) for (const a of spec.press) buf.press(a);
      }
    }
    stepFixedFrame(state, b1, b2);
    handleEvents(state);
    if (log) log(f, state);

    if (sc.capture.type === 'event') {
      if (pendingCapture < 0 && state.events.some((e) => e.type === sc.capture.event)) {
        pendingCapture = sc.capture.after;
      }
      if (pendingCapture === 0) break;
      if (pendingCapture > 0) pendingCapture--;
    } else if (sc.capture.type === 'frame') {
      if (state.frame >= sc.capture.at) break;
    } else if (sc.capture.type === 'phase') {
      if (state.phase === sc.capture.phase && state.phaseFrame >= sc.capture.after) break;
    }
  }

  state.freezeChip = true;
  if (sc.badges) {
    for (const b of sc.badges) {
      state.particles.push({
        x: b.x, y: b.y, vx: 0, vy: 0, life: 60, maxLife: 60,
        kind: 'badge', size: b.size || 14, color: '#ffd97a', text: b.text, sub: b.sub || '', rot: 0, vr: 0, grav: 0,
      });
    }
  }
  return state;
}
