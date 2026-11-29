

import { nextRand } from './rng.js';

export function aiTick(state, me, foe, buf) {
  buf.held.clear();
  const dist = Math.abs(foe.x - me.x);
  const foeAttacking = foe.state === 'attack' && foe.move;
  const foeRecovery = foeAttacking && foe.moveFrame >= foe.move.startup + foe.move.active;
  const r = nextRand(state);

  if (me.state === 'hitstun' || me.state === 'blockstun' || me.state === 'down' || me.state === 'attack' || me.state === 'ko') {
    return;
  }

  if (foeRecovery && dist < 260 && r < 0.75) {
    if (dist > me.def.moves.heavy.range) {
      buf.held.add(foe.x > me.x ? 'right' : 'left');
    } else {
      buf.press('heavy');
    }
    return;
  }

  if (foeAttacking && dist < 240 && r < 0.45) {
    buf.held.add(foe.x > me.x ? 'left' : 'right');
    if (foe.move && foe.move.height === 'low' && r < 0.5) buf.held.add('down');
    return;
  }

  const prefer = me.def.id === 'mara' ? 210 : me.def.id === 'tark' ? 110 : 130;
  if (dist > prefer + 40) {
    buf.held.add(foe.x > me.x ? 'right' : 'left');

    if (r < 0.06) {
      buf.held.add('up');
    } else if (me.def.id === 'tark' && dist < 320 && r < 0.12 && me.meter >= 0) {
      buf.press('special');
    } else if (me.def.id === 'orin' && dist < 300 && r < 0.1) {
      buf.press('special');
    }
    return;
  }
  if (dist < prefer - 60) {
    buf.held.add(foe.x > me.x ? 'left' : 'right');
    return;
  }

  if (r < 0.22) buf.press('light');
  else if (r < 0.34) buf.press('heavy');
  else if (r < 0.4 && me.meter >= 25) buf.press('special');
  else if (r < 0.46) buf.press('throw');
  else if (r < 0.52 && foe.state === 'crouch') buf.press('heavy');
}
