

import {
  WALL_LEFT, WALL_RIGHT, FLOOR_Y, GRAVITY, JUMP_VY, WALK_SPEED,
  THROW_TECH_WINDOW, COUNTER_DAMAGE_BONUS, COUNTER_HITSTOP_BONUS, CHIP_RATE,
} from './config.js';
import {
  getActiveHitbox, getHurtboxes, rectsOverlap, movePhase,
  blockstunFor, hitstunFor, meterCostOk,
} from './fighters.js';
import { isBlockingDirection, isCrouching, moveDirection } from './input.js';

export function computeHitstopFrames(move, counter, blocked) {
  let f = blocked ? Math.max(2, Math.round(move.hitstop * 0.6)) : move.hitstop;
  if (counter) f += COUNTER_HITSTOP_BONUS;
  return Math.min(12, Math.max(2, f));
}

function startMove(fighter, move) {
  fighter.state = 'attack';
  fighter.stateFrame = 0;
  fighter.move = move;
  fighter.moveFrame = 0;
  fighter.hasHit = false;
  fighter.projectileSpawned = false;
  fighter.meter = Math.max(0, fighter.meter - (move.meterCost || 0));
  fighter.crouching = false;
  if (move.leap && move.leap.vy < 0) {

  }
}

export function applyPushback(att, def, amount) {
  const dir = att.facing;
  const defX = def.x + dir * amount;
  if (defX > WALL_RIGHT || defX < WALL_LEFT) {
    att.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, att.x - dir * amount * 0.6));
    def.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, defX));
  } else {
    def.x = defX;
  }
}

export function resolveHitAndBlock(att, def, move, ctx) {
  const counter = def.state === 'attack' && def.move && movePhase(def.move, def.moveFrame) === 'startup';
  const blocked = canBlock(def, move);
  if (blocked) {
    const chip = (move.meterCost || 0) > 0 ? Math.round(move.damage * CHIP_RATE) : 0;
    def.hp = Math.max(0, def.hp - chip);
    def.state = 'blockstun';
    def.stateFrame = 0;
    def.stun = blockstunFor(move);
    def.move = null;
    def.blocking = true;
    applyPushback(att, def, move.pushback);
    att.meter = Math.min(100, att.meter + 4);
    ctx.events.push({ type: 'block', x: def.x + def.facing * (def.def.bodyW / 2 + 8), y: def.y - def.def.bodyH * 0.8, move: move.id, chip, dir: def.facing, bx: def.x - def.facing * 34, by: def.y });
    return { result: 'block', counter: false };
  }
  let damage = move.damage;
  if (counter) damage = Math.round(damage * (1 + COUNTER_DAMAGE_BONUS));
  def.hp = Math.max(0, def.hp - damage);
  def.meter = Math.min(100, def.meter + 5);
  att.meter = Math.min(100, att.meter + move.meterGain);
  def.move = null;
  if (move.knockdown || move.launch) {
    def.state = 'down';
    def.stateFrame = 0;
    def.stun = move.launch ? 34 : 42;
    if (move.launch) { def.vy = -11; def.airborne = true; }
  } else {
    def.state = 'hitstun';
    def.stateFrame = 0;
    def.stun = hitstunFor(move);
  }
  def.crouching = false;
  applyPushback(att, def, move.pushback);

  const hitY = move.height === 'low' ? 0.3 : move.height === 'high' ? 0.88 : 0.66;
  ctx.events.push({
    type: counter ? 'counter' : 'hit',
    x: Math.max(def.x - def.def.bodyW / 2, Math.min(def.x + def.def.bodyW / 2, att.x + att.facing * move.range)),
    y: def.y - def.def.bodyH * hitY, move: move.id, damage, counter, dir: att.facing,
  });
  return { result: 'hit', counter };
}

export function canBlock(def, move) {
  if (def.airborne) return false;
  if (def.state !== 'idle' && def.state !== 'walk' && def.state !== 'crouch' && def.state !== 'blockstun') return false;
  if (!def.blocking) return false;
  if (move.height === 'low') return def.blockLow === true;
  return true;
}

export function resolveThrowAndTech(att, def, ctx) {
  const dist = Math.abs(att.x - def.x);
  const move = att.def.moves.throw;
  if (dist > move.range + att.def.bodyW / 2 + def.def.bodyW / 2) return 'whiff';
  if (ctx.frame - (def.lastThrowPressFrame ?? -999) <= THROW_TECH_WINDOW && def.state !== 'hitstun' && def.state !== 'down') {
    def.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, def.x + att.facing * 70));
    att.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, att.x - att.facing * 50));

    def.state = 'idle';
    def.stateFrame = 0;
    def.move = null;
    ctx.events.push({ type: 'tech', x: (att.x + def.x) / 2, y: att.y - 130 });
    return 'tech';
  }
  def.hp = Math.max(0, def.hp - move.damage);
  def.state = 'down';
  def.stateFrame = 0;
  def.stun = 46;
  def.move = null;
  def.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, def.x + att.facing * 60));
  ctx.events.push({ type: 'throw', x: def.x, y: def.y - 120, damage: move.damage });
  return 'hit';
}

export function stepFighter(fighter, foe, input, ctx) {
  fighter.stateFrame++;

  if (fighter.state === 'hitstun' || fighter.state === 'blockstun') {
    fighter.stun--;
    if (fighter.stun <= 0) { fighter.state = 'idle'; fighter.stateFrame = 0; fighter.stun = 0; }
    applyFighterPhysics(fighter);
    return;
  }
  if (fighter.state === 'down') {
    fighter.stun--;
    if (fighter.airborne) applyFighterPhysics(fighter);
    if (fighter.stun <= 0 && !fighter.airborne) { fighter.state = 'idle'; fighter.stateFrame = 0; }
    return;
  }
  if (fighter.state === 'ko' || fighter.state === 'win') { applyFighterPhysics(fighter); return; }

  if (fighter.state === 'attack' && fighter.move) {
    const move = fighter.move;
    fighter.moveFrame++;
    const phase = movePhase(move, fighter.moveFrame);

    if (move.leap && fighter.moveFrame === move.startup) {
      fighter.vx = fighter.facing * move.leap.vx;
      fighter.vy = move.leap.vy;
      fighter.airborne = true;
    }
    if (move.kind === 'projectile' && !fighter.projectileSpawned && fighter.moveFrame >= move.startup) {
      fighter.projectileSpawned = true;
      ctx.spawnProjectile(fighter, move);
    }
    if (move.kind === 'throw' && phase === 'active' && !fighter.hasHit) {
      fighter.hasHit = true;
      const result = resolveThrowAndTech(fighter, foe, ctx);
      if (result === 'hit') ctx.hitstop = Math.max(ctx.hitstop, 8);
      else if (result === 'whiff') ctx.events.push({ type: 'whiff-throw', x: fighter.x, y: fighter.y - 120 });
    }
    if (!fighter.hasHit && phase === 'active' && move.kind !== 'throw' && move.kind !== 'projectile') {
      const box = getActiveHitbox(fighter, move, fighter.moveFrame);
      if (box) {
        const hurt = getHurtboxes(foe);
        if (hurt.some((h) => rectsOverlap(box, h))) {
          fighter.hasHit = true;
          const outcome = resolveHitAndBlock(fighter, foe, move, ctx);
          if (outcome.result === 'hit' || outcome.result === 'block') {
            ctx.hitstop = Math.max(ctx.hitstop, computeHitstopFrames(move, outcome.counter, outcome.result === 'block'));
          }
        }
      }
    }
    if (phase === null) {
      fighter.state = fighter.airborne ? 'jump' : 'idle';
      fighter.stateFrame = 0;
      fighter.move = null;
    }

    if (fighter.moveFrame === move.startup + move.active && !fighter.hasHit && move.kind !== 'throw' && move.kind !== 'projectile') {
      ctx.events.push({ type: 'whiff', move: move.id, x: fighter.x + fighter.facing * move.range, y: fighter.y - 30, dir: fighter.facing });
    }
    applyFighterPhysics(fighter);
    return;
  }

  const facing = fighter.facing;
  const block = isBlockingDirection(input.held, facing);
  fighter.blocking = block !== null && !fighter.airborne;
  fighter.blockLow = block === 'low';
  fighter.crouching = isCrouching(input.held) && !fighter.airborne;

  fighter.facing = foe.x >= fighter.x ? 1 : -1;

  if (!fighter.airborne && input.held.has('up')) {
    fighter.vy = JUMP_VY;
    fighter.airborne = true;
    fighter.state = 'jump';
    fighter.stateFrame = 0;
    ctx.events.push({ type: 'jump', x: fighter.x, y: fighter.y });
  } else if (!fighter.airborne) {
    const dir = moveDirection(input.held);
    if (dir !== 0 && !fighter.blocking) {
      fighter.state = 'walk';
      fighter.x += dir * fighter.def.walkSpeed;
    } else if (fighter.crouching) {
      fighter.state = 'crouch';
    } else {
      fighter.state = fighter.blocking ? 'idle' : 'idle';
    }
  }

  const action = input.consume(['light', 'heavy', 'special', 'throw', 'forwardSpecial']);
  if (action) {
    if (action === 'throw') {

      fighter.lastThrowPressFrame = ctx.frame;
      startMove(fighter, fighter.def.moves.throw);
    } else {
      const move = pickMove(fighter, action, input);
      if (move && meterCostOk(fighter, move)) {
        if (move.airOnly && !fighter.airborne) {

        } else {
          startMove(fighter, move);
        }
      }
    }
  }
  applyFighterPhysics(fighter);
}

function pickMove(fighter, action, input) {
  const moves = fighter.def.moves;
  const fwd = input.held.has(fighter.facing === 1 ? 'right' : 'left');
  if (action === 'special' && fwd && moves.forwardSpecial) return moves.forwardSpecial;
  if (action === 'special') return moves.special;
  if (action === 'heavy' && fighter.crouching && moves.low) return moves.low;
  if (action === 'heavy') return moves.heavy;
  if (action === 'light') return moves.light;
  if (action === 'forwardSpecial') return moves.forwardSpecial;
  return null;
}

function applyFighterPhysics(fighter) {
  if (fighter.airborne) {
    fighter.vy += GRAVITY;
    fighter.y += fighter.vy;
    fighter.x += fighter.vx || 0;
    if (fighter.y >= FLOOR_Y) {
      fighter.y = FLOOR_Y;
      fighter.vy = 0;
      fighter.vx = 0;
      fighter.airborne = false;
      if (fighter.state === 'jump') { fighter.state = 'idle'; fighter.stateFrame = 0; }
    }
  }

  fighter.x = Math.max(WALL_LEFT, Math.min(WALL_RIGHT, fighter.x));
}
