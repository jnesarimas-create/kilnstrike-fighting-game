

import { FLOOR_Y, ROUND_TIME, ROUNDS_TO_WIN, WALL_LEFT, WALL_RIGHT } from './config.js';
import { ROSTER } from './fighters.js';
import { stepFighter, resolveHitAndBlock, computeHitstopFrames } from './combat.js';
import { InputBuffer } from './input.js';
import { nextRand } from './rng.js';
import { aiTick } from './ai.js';

export function makeFighter(def, x, facing) {
  return {
    def, x, y: FLOOR_Y, vx: 0, vy: 0, facing,
    hp: def.hp, maxHp: def.hp, meter: 0,
    state: 'idle', stateFrame: 0, move: null, moveFrame: 0,
    hasHit: false, projectileSpawned: false, stun: 0,
    crouching: false, blocking: false, blockLow: false, airborne: false,
    roundsWon: 0, lastThrowPressFrame: -999,
  };
}

export function createMatchState(p1Id, p2Id, opts = {}) {
  const rngState = { s: (opts.seed ?? 12345) >>> 0 };
  return {
    p1: makeFighter(ROSTER[p1Id], 440, 1),
    p2: makeFighter(ROSTER[p2Id], 840, -1),
    phase: 'intro',
    phaseFrame: 0,
    round: 1,
    timerFrames: ROUND_TIME * 60,
    hitstop: 0,
    projectiles: [],
    particles: [],
    announcements: [],
    events: [],
    frame: 0,
    rngState,
    winner: null,
    roundWinner: null,
    mode: opts.mode || 'versus',
    ai: opts.ai || null,
    shake: 0,
    flash: 0,
    lastHit: null,
  };
}

function announce(state, text, sub, ttl = 70) {
  state.announcements.push({ text, sub: sub || '', frame: state.frame, ttl });
}

function startRound(state) {
  state.phase = 'intro';
  state.phaseFrame = 0;
  state.timerFrames = ROUND_TIME * 60;
  state.projectiles.length = 0;
  state.hitstop = 0;
  for (const f of [state.p1, state.p2]) {
    f.hp = f.def.hp;
    f.meter = Math.min(f.meter, 100);
    f.x = f === state.p1 ? 440 : 840;
    f.y = FLOOR_Y;
    f.vx = 0; f.vy = 0;
    f.facing = f === state.p1 ? 1 : -1;
    f.state = 'idle'; f.stateFrame = 0; f.move = null; f.moveFrame = 0;
    f.hasHit = false; f.stun = 0; f.airborne = false; f.crouching = false; f.blocking = false;
  }
  announce(state, `ROUND ${state.round}`, `${state.p1.def.name}  vs  ${state.p2.def.name}`);
}

export function stepFixedFrame(state, p1Input, p2Input) {
  state.frame++;
  state.events = [];
  if (p1Input) p1Input.tick();
  if (p2Input) p2Input.tick();

  if (state.shake > 0) state.shake--;

  if (state.hitstop > 0) {
    state.hitstop--;
    stepParticles(state);
    return state;
  }

  state.phaseFrame++;
  if (state.phase === 'intro') {
    if (state.phaseFrame === 45) announce(state, 'FIGHT!', '', 40);
    if (state.phaseFrame >= 60) { state.phase = 'fight'; state.phaseFrame = 0; }
    stepParticles(state);
    return state;
  }
  if (state.phase === 'ko') {
    if (state.phaseFrame >= 90) {
      state.phase = 'roundEnd';
      state.phaseFrame = 0;
      const w = state.roundWinner;
      if (w) {
        w.roundsWon++;
        announce(state, w === state.p1 ? `${state.p1.def.name} TAKES ROUND ${state.round}` : `${state.p2.def.name} TAKES ROUND ${state.round}`, '', 80);
      } else {
        announce(state, 'DRAW', 'Round replayed', 80);
      }
      if (state.p1.roundsWon >= ROUNDS_TO_WIN || state.p2.roundsWon >= ROUNDS_TO_WIN) {
        state.phase = 'matchEnd';
        state.phaseFrame = 0;
        state.winner = state.p1.roundsWon >= ROUNDS_TO_WIN ? state.p1 : state.p2;
        state.winner.state = 'win';
        state.winner.stateFrame = 0;
        const loser = state.winner === state.p1 ? state.p2 : state.p1;
        loser.state = 'ko';

        state.announcements = [];
        announce(state, 'K.O.', `${state.winner.def.name} WINS · ${state.p1.roundsWon}–${state.p2.roundsWon}`, 9999);
      }
    }
    stepParticles(state);
    return state;
  }
  if (state.phase === 'roundEnd') {
    if (state.phaseFrame >= 90) {
      if (state.phase === 'roundEnd') {
        if (state.winner) { state.phase = 'matchEnd'; state.phaseFrame = 0; }
        else { state.round++; startRound(state); }
      }
    }
    stepParticles(state);
    return state;
  }
  if (state.phase === 'matchEnd') { stepParticles(state); return state; }

  state.timerFrames--;

  if (state.ai === 'p1' && p1Input) aiTick(state, state.p1, state.p2, p1Input);
  if (state.ai === 'p2' && p2Input) aiTick(state, state.p2, state.p1, p2Input);
  const ctx = {
    frame: state.frame,
    events: state.events,
    hitstop: 0,
    spawnProjectile: (fighter, move) => spawnProjectile(state, fighter, move),
  };
  stepFighter(state.p1, state.p2, p1Input || new InputBuffer(), ctx);
  stepFighter(state.p2, state.p1, p2Input || new InputBuffer(), ctx);
  state.hitstop = ctx.hitstop;
  if (ctx.hitstop > 0) state.shake = Math.min(6, ctx.hitstop);

  stepProjectiles(state, ctx);

  separateBodies(state.p1, state.p2);

  const dead1 = state.p1.hp <= 0;
  const dead2 = state.p2.hp <= 0;
  if (dead1 || dead2) {
    state.phase = 'ko';
    state.phaseFrame = 0;
    const winner = dead1 && dead2 ? null : dead1 ? state.p2 : state.p1;
    const loser = winner === state.p1 ? state.p2 : winner === state.p2 ? state.p1 : null;
    state.roundWinner = winner;
    if (loser) { loser.state = 'ko'; loser.stateFrame = 0; loser.move = null; }
    if (winner) { winner.state = 'win'; winner.stateFrame = 0; }
    announce(state, 'K.O.!', '', 70);
    state.events.push({ type: 'ko', x: 640, y: 300 });
  } else if (state.timerFrames <= 0) {
    state.phase = 'ko';
    state.phaseFrame = 0;
    const winner = state.p1.hp === state.p2.hp ? null : state.p1.hp > state.p2.hp ? state.p1 : state.p2;
    state.roundWinner = winner;
    announce(state, 'TIME UP', '', 70);
  }
  stepParticles(state);
  return state;
}

function separateBodies(a, b) {
  const minGap = (a.def.bodyW + b.def.bodyW) / 2 - 6;
  const dx = b.x - a.x;
  if (Math.abs(dx) < minGap && !a.airborne && !b.airborne) {
    const push = (minGap - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, a.x - dir * push));
    b.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, b.x + dir * push));
  }
}

function spawnProjectile(state, fighter, move) {
  state.projectiles.push({
    x: fighter.x + fighter.facing * 70,
    y: fighter.y - Math.round(fighter.def.bodyH * 0.79),
    vx: fighter.facing * 9,
    damage: move.damage,
    owner: fighter,
    moveId: move.id,
    life: 60,
    hitstop: move.hitstop,
  });
  state.events.push({ type: 'projectile', x: fighter.x + fighter.facing * 70, y: fighter.y - Math.round(fighter.def.bodyH * 0.79) });
}

function stepProjectiles(state, ctx) {
  for (const p of state.projectiles) {
    p.x += p.vx;
    p.life--;
    const foe = p.owner === state.p1 ? state.p2 : state.p1;
    if (Math.abs(p.x - foe.x) < foe.def.bodyW / 2 + 14 && p.y > foe.y - foe.def.bodyH - 10 && p.y < foe.y) {
      p.life = 0;
      const outcome = resolveHitAndBlock(p.owner, foe, { id: p.moveId, damage: p.damage, height: 'mid', kind: 'projectile', meterCost: 25, hitstop: p.hitstop, pushback: 22, recovery: 10, blockAdv: -3, active: 1, startup: 1 }, ctx);
      if (outcome.result === 'hit' || outcome.result === 'block') {
        state.hitstop = Math.max(state.hitstop, computeHitstopFrames({ hitstop: p.hitstop }, outcome.counter, outcome.result === 'block'));
      }
    }
  }
  state.projectiles = state.projectiles.filter((p) => p.life > 0 && p.x > 0 && p.x < 1280);
}

function stepParticles(state) {
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.grav ?? 0;
    p.life--;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  state.announcements = state.announcements.filter((a) => state.frame - a.frame < a.ttl);

  if (state.flash > 0) state.flash = Math.max(0, state.flash - 0.06);
}

export function evaluateRoundWinner(state) {
  if (state.phase !== 'ko' && state.phase !== 'roundEnd' && state.phase !== 'matchEnd') return null;
  return state.roundWinner;
}

export function matchWinner(state) {
  return state.winner;
}
