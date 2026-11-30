

import { METER_MAX } from './config.js';

export const MOVE_KINDS = ['strike', 'throw', 'projectile', 'leap', 'unblockable'];

export const ROSTER = {
  mara: {
    id: 'mara', name: 'MARA', epithet: 'The Bell-Mender', role: 'Mid-range polearm zoner',
    hp: 950, walkSpeed: 4.1, bodyW: 88, bodyH: 252, crouchH: 162,
    colors: { main: '#1e3a6e', dark: '#12264a', light: '#4a6db0', accent: '#c9a24b', sash: '#f2ead6', skin: '#d9a06f', hair: '#2b2118' },
    weapon: 'glaive',
    moves: {
      light: mv({ id: 'jab-shaft', name: 'Jab Shaft', input: 'Light', startup: 5, active: 3, recovery: 8, blockAdv: 1, damage: 55, range: 115, hitstop: 5 }),
      heavy: mv({ id: 'pike-thrust', name: 'Pike Thrust', input: 'Heavy', startup: 11, active: 5, recovery: 19, blockAdv: -5, damage: 110, range: 215, hitstop: 8 }),
      low: mv({ id: 'low-sweep', name: 'Low Sweep', input: 'Crouch+Heavy', startup: 10, active: 5, recovery: 22, blockAdv: -9, damage: 95, range: 190, height: 'low', knockdown: true, hitstop: 7 }),
      special: mv({ id: 'bell-arc', name: 'Rising Bell-Arc', input: 'Special', startup: 8, active: 6, recovery: 24, blockAdv: -12, damage: 125, range: 145, height: 'high', launch: true, hitstop: 9 }),
      forwardSpecial: mv({ id: 'resonant-wave', name: 'Resonant Wave', input: 'Fwd+Special', startup: 15, active: 14, recovery: 21, blockAdv: -3, damage: 90, range: 340, kind: 'projectile', meterCost: 25, hitstop: 8 }),
      throw: mv({ id: 'pivot-throw', name: 'Pivot Throw', input: 'Throw', startup: 5, active: 2, recovery: 18, blockAdv: 0, damage: 110, range: 72, kind: 'throw', hitstop: 8 }),
    },
  },
  tark: {
    id: 'tark', name: 'TARK', epithet: 'The Kiln-Breaker', role: 'Close-range heavy brawler',
    hp: 1080, walkSpeed: 3.8, bodyW: 108, bodyH: 236, crouchH: 156,
    colors: { main: '#b82924', dark: '#6e130f', light: '#e05a3a', accent: '#f2a93b', sash: '#2b2118', skin: '#c98a5e', hair: '#1c1410' },
    weapon: 'gauntlet',
    moves: {
      light: mv({ id: 'forge-hook', name: 'Forge Hook', input: 'Light', startup: 6, active: 4, recovery: 9, blockAdv: 2, damage: 70, range: 88, hitstop: 5 }),
      heavy: mv({ id: 'molten-haymaker', name: 'Molten Haymaker', input: 'Heavy', startup: 14, active: 6, recovery: 23, blockAdv: -6, damage: 155, range: 140, hitstop: 10, pushback: 40 }),
      low: mv({ id: 'cinder-slam', name: 'Cinder Slam', input: 'Crouch+Heavy', startup: 13, active: 5, recovery: 24, blockAdv: -10, damage: 135, range: 125, height: 'low', knockdown: true, hitstop: 9 }),
      special: mv({ id: 'kiln-leap', name: 'Kiln Leap', input: 'Special', startup: 16, active: 10, recovery: 20, blockAdv: -7, damage: 140, range: 230, kind: 'leap', leap: { vx: 11, vy: -13 }, hitstop: 9 }),
      forwardSpecial: mv({ id: 'furnace-crusher', name: 'Furnace Crusher', input: 'Fwd+Special', startup: 18, active: 4, recovery: 26, blockAdv: 0, damage: 190, range: 110, kind: 'unblockable', meterCost: 50, hitstop: 12, pushback: 55 }),
      throw: mv({ id: 'clinch-toss', name: 'Clinch Toss', input: 'Throw', startup: 5, active: 2, recovery: 18, blockAdv: 0, damage: 130, range: 82, kind: 'throw', hitstop: 8 }),
    },
  },
  orin: {
    id: 'orin', name: 'ORIN', epithet: 'The Glaze-Runner', role: 'Agile rushdown mix-up',
    hp: 920, walkSpeed: 4.9, bodyW: 80, bodyH: 228, crouchH: 147,
    colors: { main: '#1c6b4e', dark: '#0f3d2c', light: '#4aa87e', accent: '#c9a24b', sash: '#f2ead6', skin: '#e0aa74', hair: '#241a12' },
    weapon: 'sickles',
    moves: {
      light: mv({ id: 'sickle-flick', name: 'Sickle Flick', input: 'Light', startup: 4, active: 3, recovery: 7, blockAdv: 2, damage: 45, range: 95, hitstop: 4 }),
      heavy: mv({ id: 'twin-crescent', name: 'Twin Crescent', input: 'Heavy', startup: 9, active: 4, recovery: 16, blockAdv: -4, damage: 95, range: 150, hitstop: 7 }),
      low: mv({ id: 'ankle-sickle', name: 'Ankle Sickle', input: 'Crouch+Heavy', startup: 8, active: 4, recovery: 18, blockAdv: -7, damage: 80, range: 140, height: 'low', hitstop: 6 }),
      special: mv({ id: 'dive-slash', name: 'Dive Slash', input: 'Air+Special', startup: 6, active: 6, recovery: 18, blockAdv: -6, damage: 120, range: 160, kind: 'leap', leap: { vx: 9, vy: 6 }, airOnly: true, hitstop: 8 }),
      forwardSpecial: mv({ id: 'glaze-dash', name: 'Glaze Dash', input: 'Fwd+Special', startup: 10, active: 6, recovery: 16, blockAdv: -2, damage: 100, range: 200, kind: 'leap', leap: { vx: 13, vy: 0 }, meterCost: 20, hitstop: 8 }),
      throw: mv({ id: 'ribbon-toss', name: 'Ribbon Toss', input: 'Throw', startup: 5, active: 2, recovery: 18, blockAdv: 0, damage: 115, range: 78, kind: 'throw', hitstop: 8 }),
    },
  },
};


function mv(o) {
  return {
    id: o.id, name: o.name, input: o.input,
    startup: o.startup, active: o.active, recovery: o.recovery,
    blockAdv: o.blockAdv, damage: o.damage, range: o.range,
    height: o.height || 'mid', kind: o.kind || 'strike',
    meterCost: o.meterCost || 0, meterGain: o.meterGain ?? 8,
    hitstop: o.hitstop ?? 6, knockdown: !!o.knockdown, launch: !!o.launch,
    pushback: o.pushback ?? 26, leap: o.leap || null, airOnly: !!o.airOnly,
  };
}

export const FIGHTER_IDS = Object.keys(ROSTER);

export function movePhase(move, frame) {
  if (frame < move.startup) return 'startup';
  if (frame < move.startup + move.active) return 'active';
  if (frame < move.startup + move.active + move.recovery) return 'recovery';
  return null;
}

export function moveTotalFrames(move) {
  return move.startup + move.active + move.recovery;
}

export function blockstunFor(move) {
  return Math.max(1, move.recovery + move.blockAdv);
}

export function hitstunFor(move) {
  return blockstunFor(move) + 4;
}

export function getActiveHitbox(fighter, move, moveFrame) {
  if (!move || movePhase(move, moveFrame) !== 'active') return null;
  if (move.kind === 'throw' || move.kind === 'projectile') return null;
  const near = fighter.x + fighter.facing * (fighter.def.bodyW / 2 - 4);
  const far = fighter.x + fighter.facing * move.range;
  const x = Math.min(near, far);
  const w = Math.abs(far - near);
  const bh = fighter.def.bodyH;
  let top, bottom;
  if (move.height === 'low') { top = fighter.y - bh * 0.37; bottom = fighter.y - 2; }
  else if (move.height === 'high') { top = fighter.y - bh - 46; bottom = fighter.y - bh * 0.5; }
  else { top = fighter.y - bh * 0.9; bottom = fighter.y - bh * 0.33; }
  return { x, y: top, w, h: bottom - top };
}

export function getHurtboxes(fighter) {
  const h = fighter.crouching ? fighter.def.crouchH : fighter.def.bodyH;
  const w = fighter.def.bodyW;
  return [
    { x: fighter.x - w / 2, y: fighter.y - h, w, h: h - 34, part: 'body' },
    { x: fighter.x - w / 2 + 6, y: fighter.y - h - 8, w: w - 12, h: 40, part: 'head' },
  ];
}

export function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function meterCostOk(fighter, move) {
  return fighter.meter >= (move.meterCost || 0);
}

export { METER_MAX };
