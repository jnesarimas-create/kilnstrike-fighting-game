

import { ARENA_W, PALETTE } from './config.js';
import { roundRectPath } from './vfx.js';


export function drawHud(q, state) {
  const { p1, p2 } = state;
  const barW = 440;
  const barY = 30;
  const barH = 24;

  q.save();
  q.lineJoin = 'round';
  q.miterLimit = 2;

  portrait(q, 60, barY + barH / 2, p1);
  portrait(q, ARENA_W - 60, barY + barH / 2, p2);

  q.font = F(900, 22);
  q.textBaseline = 'alphabetic';
  q.fillStyle = INK;
  q.strokeStyle = '#fff8eabf';
  q.lineWidth = 3;
  q.textAlign = 'left';
  q.strokeText(`${p1.def.name} — ${p1.def.epithet}`, 100, 20);
  q.fillText(`${p1.def.name} — ${p1.def.epithet}`, 100, 20);
  q.textAlign = 'right';
  q.strokeText(`${p2.def.epithet} — ${p2.def.name}`, ARENA_W - 100, 20);
  q.fillText(`${p2.def.epithet} — ${p2.def.name}`, ARENA_W - 100, 20);

  const p1Frac = Math.max(0, p1.hp / p1.maxHp);
  const p2Frac = Math.max(0, p2.hp / p2.maxHp);
  const p1Chip = Math.max(0, displayHp(p1, state.freezeChip) / p1.maxHp);
  const p2Chip = Math.max(0, displayHp(p2, state.freezeChip) / p2.maxHp);
  healthBar(q, 100, barY, barW, barH, p1Frac, p1Chip, false, '#2e7d5b');
  healthBar(q, ARENA_W - 100 - barW, barY, barW, barH, p2Frac, p2Chip, true, '#b82924');

  const secs = Math.max(0, Math.ceil(state.timerFrames / 60));
  q.fillStyle = INK;
  q.beginPath(); q.arc(640, 42, 30, 0, TAU); q.fill();
  const brass = q.createRadialGradient(632, 34, 4, 640, 42, 28);
  brass.addColorStop(0, '#ffe9a8');
  brass.addColorStop(0.6, BR);
  brass.addColorStop(1, '#6b5228');
  q.fillStyle = brass;
  q.beginPath(); q.arc(640, 42, 26, 0, TAU); q.fill();
  const dial = q.createRadialGradient(640, 42, 2, 640, 42, 22);
  dial.addColorStop(0, '#fff8eae6');
  dial.addColorStop(1, '#fff8ea00');
  q.fillStyle = dial;
  q.beginPath(); q.arc(640, 42, 22, 0, TAU); q.fill();
  q.strokeStyle = '#ffffff8c';
  q.lineWidth = 2.5;
  q.beginPath();
  q.arc(640, 42, 23, -2.6, -0.5);
  q.stroke();
  q.fillStyle = INK;
  q.font = F(900, 30);
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.fillText(String(secs), 640, 43);

  for (let i = 0; i < 2; i++) {
    pip(q, 122 + i * 26, barY + barH + 18, p1.roundsWon > i);
    pip(q, ARENA_W - 122 - i * 26, barY + barH + 18, p2.roundsWon > i);
  }

  q.font = F(700, 15);
  q.fillStyle = INK;
  q.strokeStyle = '#fff8eabf';
  q.lineWidth = 2;
  q.textAlign = 'center';
  if (state.phase !== 'matchEnd') { q.strokeText(`ROUND ${state.round}`, 640, 90); q.fillText(`ROUND ${state.round}`, 640, 90); }

  meterBar(q, 30, 748, 270, 14, p1.meter / 100, false);
  meterBar(q, ARENA_W - 300, 748, 270, 14, p2.meter / 100, true);
  q.font = F(700, 12);
  q.textAlign = 'left';
  q.fillStyle = INK;
  q.fillText('KILN', 30, 742);
  q.textAlign = 'right';
  q.fillText('KILN', ARENA_W - 30, 742);

  roundRectPath(q, 324, 762, 632, 24, 12);
  q.fillStyle = '#17151cd1';
  q.fill();
  q.strokeStyle = BR;
  q.lineWidth = 1.5;
  q.stroke();
  q.font = F(700, 13);
  q.textAlign = 'center';
  q.textBaseline = 'middle';
  q.fillStyle = '#efe3cf';
  q.fillText('P1:  WASD · F / G / H / R      P2:  ARROWS · J / K / L / U', 640, 775);

  if (state.phase === 'matchEnd') {
    const winner = p1.roundsWon > p2.roundsWon ? p1 : p2;
    const loser = winner === p1 ? p2 : p1;
    q.save();
    const plaque = q.createLinearGradient(380, 90, 900, 272);
    plaque.addColorStop(0, '#14101c');
    plaque.addColorStop(1, '#2a2350');
    roundRectPath(q, 380, 90, 520, 182, 14);
    q.fillStyle = plaque;
    q.fill();
    q.strokeStyle = BR;
    q.lineWidth = 3;
    q.stroke();
    roundRectPath(q, 388, 98, 504, 166, 10);
    q.strokeStyle = '#c9a24b99';
    q.lineWidth = 1.5;
    q.stroke();

    q.lineWidth = 4;
    q.lineCap = 'round';
    for (const [cx, cy, sx, sy] of [[380, 90, 1, 1], [900, 90, -1, 1], [380, 272, 1, -1], [900, 272, -1, -1]]) {
      q.beginPath();
      q.moveTo(cx + sx * 26, cy + sy * 10);
      q.lineTo(cx + sx * 10, cy + sy * 10);
      q.lineTo(cx + sx * 10, cy + sy * 26);
      q.stroke();
    }
    q.lineJoin = 'round';
    q.miterLimit = 2;
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.font = F(900, 84);
    q.lineWidth = 10;
    q.strokeStyle = INK;
    q.strokeText('K.O.', 640, 152);
    q.fillStyle = '#ffd97a';
    q.fillText('K.O.', 640, 152);
    q.font = F(900, 32);
    q.lineWidth = 6;
    q.strokeText(`${winner.def.name} WINS · ${winner.roundsWon}–${loser.roundsWon}`, 640, 214);
    q.fillStyle = W;
    q.fillText(`${winner.def.name} WINS · ${winner.roundsWon}–${loser.roundsWon}`, 640, 214);

    roundRectPath(q, 640 - 160, 238, 320, 26, 13);
    q.fillStyle = BR;
    q.fill();
    q.font = F(900, 15);
    q.fillStyle = INK;
    q.fillText('PRESS ENTER FOR REMATCH', 640, 252);
    q.restore();
    q.restore();
    return;
  }

  for (const a of state.announcements) {
    const age = state.frame - a.frame;
    const scale = age < 8 ? 0.7 + (age / 8) * 0.3 : 1;
    const alpha = age > a.ttl - 18 ? Math.max(0, (a.ttl - age) / 18) : 1;
    q.save();
    q.globalAlpha = alpha;
    q.translate(640, 300);
    q.rotate(-0.14);
    q.scale(scale, scale);
    q.font = F(900, 84, 'italic ');
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.lineJoin = 'round';
    q.miterLimit = 2;
    q.lineWidth = 12;
    q.strokeStyle = INK;
    q.strokeText(a.text, 0, 0);
    q.fillStyle = '#ffd97a';
    q.fillText(a.text, 0, 0);
    const aw = q.measureText(a.text).width;
    q.strokeStyle = '#ffd447';
    q.lineWidth = 6;
    q.lineCap = 'round';
    q.beginPath();
    q.moveTo(-aw / 2, 52);
    q.lineTo(aw / 2, 52);
    q.stroke();
    if (a.sub) {
      q.font = F(700, 24);
      q.lineWidth = 6;
      q.strokeText(a.sub, 0, 62);
      q.fillStyle = W;
      q.fillText(a.sub, 0, 62);
    }
    q.restore();
  }
  q.restore();
}

const INK='#17151c',BR='#c9a24b',W='#fff8ea';
function displayHp(fighter, frozen) {
  if (fighter.displayHp === undefined) fighter.displayHp = fighter.hp;

  if (fighter.hp <= 0) { fighter.displayHp = fighter.hp; return fighter.hp; }

  if (frozen) return fighter.displayHp;
  fighter.displayHp += (fighter.hp - fighter.displayHp) * 0.08;
  if (Math.abs(fighter.displayHp - fighter.hp) < 0.5) fighter.displayHp = fighter.hp;
  return fighter.displayHp;
}

function barPath(q, x, y, w, h, flip) {
  q.beginPath();
  if (flip) {
    q.moveTo(x + 8, y);
    q.lineTo(x + w, y);
    q.lineTo(x + w, y + h);
    q.lineTo(x, y + h);
  } else {
    q.moveTo(x, y);
    q.lineTo(x + w - 8, y);
    q.lineTo(x + w, y + h);
    q.lineTo(x, y + h);
  }
  q.closePath();
}

function healthBar(q, x, y, w, h, frac, chipFrac, flip, color) {
  q.save();
  q.lineJoin = 'round';

  barPath(q, x - 3, y - 3, w + 6, h + 6, flip);
  const bez = q.createLinearGradient(x, y - 3, x, y + h + 3);
  bez.addColorStop(0, '#8a6a2e');
  bez.addColorStop(0.5, '#3a2e22');
  bez.addColorStop(1, '#6b5228');
  q.fillStyle = bez;
  q.fill();
  q.strokeStyle = INK;
  q.lineWidth = 2;
  q.stroke();
  barPath(q, x - 3, y - 3, w + 6, 4, flip);
  q.fillStyle = '#fff0c880';
  q.fill();

  barPath(q, x, y, w, h, flip);
  q.clip();

  q.fillStyle = '#4a2e22';
  q.fillRect(x, y, w, h);

  const chipW = Math.max(0, w * chipFrac);
  q.fillStyle = '#ffd447';
  if (flip) q.fillRect(x + w - chipW, y, chipW, h);
  else q.fillRect(x, y, chipW, h);

  const hpW = Math.max(0, w * frac);
  q.fillStyle = color;
  if (flip) q.fillRect(x + w - hpW, y, hpW, h);
  else q.fillRect(x, y, hpW, h);

  if (chipW > hpW + 1) {
    q.fillStyle = '#ffffff';
    if (flip) q.fillRect(x + w - hpW - 1, y, 3, h);
    else q.fillRect(x + hpW - 1, y, 3, h);
  }

  q.fillStyle = '#ffffff61';
  q.fillRect(x, y, w, 3);
  q.fillStyle = '#17151c59';
  q.fillRect(x, y + h - 3, w, 3);

  q.fillStyle = '#17151c8c';
  for (let i = 1; i < 4; i++) q.fillRect(x + (w / 4) * i - 1, y, 2, h);
  q.restore();
}

function pip(q, x, y, lit) {

  q.save();
  q.fillStyle = PALETTE.ink;
  q.beginPath(); q.arc(x, y, 11, 0, TAU); q.fill();
  q.fillStyle = BR;
  q.beginPath(); q.arc(x, y, 9.5, 0, TAU); q.fill();
  q.fillStyle = lit ? '#ffd447' : '#1e1917';
  q.beginPath(); q.arc(x, y, 7, 0, TAU); q.fill();
  if (lit) {
    q.fillStyle = '#fff3cf';
    q.beginPath(); q.arc(x - 2, y - 2, 2.5, 0, TAU); q.fill();
  }
  q.restore();
}

function meterBar(q, x, y, w, h, frac, flip) {
  q.save();
  q.fillStyle = '#17151cd9';
  q.fillRect(x - 2, y - 2, w + 4, h + 4);
  q.fillStyle = '#3a2e22';
  q.fillRect(x, y, w, h);
  const fillW = Math.max(0, w * frac);
  const grad = q.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#f2b234');
  grad.addColorStop(1, '#ff7a2a');
  if (frac >= 0.5) {
    q.shadowColor = '#ff7a2a';
    q.shadowBlur = 14;
  }
  q.fillStyle = grad;
  if (flip) q.fillRect(x + w - fillW, y, fillW, h);
  else q.fillRect(x, y, fillW, h);
  q.shadowBlur = 0;

  q.fillStyle = '#17151c99';
  for (let i = 1; i < 4; i++) q.fillRect(x + (w / 4) * i - 1, y, 2, h);
  q.fillStyle = W;
  q.fillRect(x + w / 2 - 1.5, y - 2, 3, h + 4);
  if (frac >= 0.25) {
    q.fillStyle = '#fff3cf';
    const nx = flip ? x + w * 0.75 : x + w * 0.25;
    q.fillRect(nx - 2, y - 3, 4, h + 6);
  }
  q.restore();
}

const F=(w,s,i='')=>i+w+' '+s+'px system-ui,sans-serif';

function faceParts(q, dir, skin, hair, kind, rim) {
  q.save();
  q.scale(dir, 1);
  q.fillStyle = skin;
  q.beginPath();
  q.moveTo(-11, -6);
  q.quadraticCurveTo(-13, -16, -3, -18);
  q.quadraticCurveTo(7, -18, 10, -12);
  q.lineTo(13, -7);
  q.lineTo(14, -4);
  q.lineTo(11, -1);
  q.quadraticCurveTo(11, 6, 5, 9);
  q.quadraticCurveTo(-1, 10, -6, 9);
  q.quadraticCurveTo(-11, 2, -11, -6);
  q.closePath();
  q.fill();
  q.fillStyle = hair;
  if (kind === 'mara') { q.beginPath(); q.arc(-9, -15, 5.5, 0, TAU); q.fill(); }
  q.beginPath();
  q.moveTo(-12, -8);
  q.quadraticCurveTo(-12, -19, -1, -19);
  q.quadraticCurveTo(8, -19, 10, -13);
  q.lineTo(5, -15);
  q.quadraticCurveTo(-2, -16, -7, -13);
  q.closePath();
  q.fill();
  if (kind === 'tark') {
    q.fillStyle = hair;
    q.beginPath(); q.arc(-2, -21, 4.5, 0, TAU); q.fill();
    q.strokeStyle = BR;
    q.lineWidth = 2;
    q.beginPath();
    q.moveTo(-6, -16.5);
    q.quadraticCurveTo(-1, -18.5, 3, -15.5);
    q.stroke();
  }
  if (kind === 'mara') {
    q.strokeStyle = '#d9b45c';
    q.lineWidth = 2.5;
    q.beginPath();
    q.moveTo(-12, -11);
    q.quadraticCurveTo(0, -14, 10, -11);
    q.stroke();
  }
  if (kind === 'tark') {
    q.fillStyle = '#241a12';
    q.beginPath();
    q.moveTo(11, -1);
    q.lineTo(10, 4);
    q.lineTo(4, 9);
    q.lineTo(-6, 9);
    q.lineTo(-8, 5);
    q.lineTo(-2, 4);
    q.lineTo(4, 4);
    q.closePath();
    q.fill();
  }
  q.fillStyle = W;
  q.beginPath();
  q.ellipse(6, -3, 2.4, 0.9, -0.12, 0, TAU);
  q.fill();
  q.fillStyle = INK;
  q.beginPath();
  q.ellipse(7, -3, 1.2, 0.9, -0.12, 0, TAU);
  q.fill();
  q.strokeStyle = INK;
  q.lineWidth = 1.8;
  q.beginPath();
  q.moveTo(3, -5);
  q.lineTo(9, -4);
  q.stroke();
  q.lineWidth = 2;
  q.lineCap = 'round';
  q.beginPath();
  q.moveTo(2, -7);
  q.lineTo(9, -5);
  q.stroke();
  q.strokeStyle = rim;
  q.lineWidth = 2;
  q.beginPath();
  q.arc(0, 0, 22, -0.9, 0.9);
  q.stroke();
  q.restore();
}

function portrait(q, x, y, fighter) {

  const c = fighter.def.colors;
  const id = fighter.def.id;
  q.save();
  q.fillStyle = BR;
  q.beginPath(); q.arc(x, y, 30, 0, TAU); q.fill();
  q.fillStyle = INK;
  q.beginPath(); q.arc(x, y, 27, 0, TAU); q.fill();

  q.beginPath(); q.arc(x, y, 24, 0, TAU); q.clip();
  if (id === 'mara') {

    q.fillStyle = '#1e3a6e';
    q.fillRect(x - 24, y - 24, 48, 48);
    q.fillStyle = '#0f1f3d';
    q.beginPath();
    q.moveTo(x - 24, y + 24);
    q.lineTo(x - 24, y + 10);
    q.quadraticCurveTo(x, y + 2, x + 24, y + 10);
    q.lineTo(x + 24, y + 24);
    q.closePath();
    q.fill();
    q.strokeStyle = '#d9b45c';
    q.lineWidth = 2.5;
    q.beginPath();
    q.moveTo(x - 20, y + 12);
    q.quadraticCurveTo(x, y + 5, x + 20, y + 12);
    q.stroke();

    q.save();
    q.translate(x, y);
    faceParts(q, 1, c.skin, c.hair, 'mara', '#ffd97ae6');
    q.restore();
  } else if (id === 'tark') {

    q.fillStyle = '#232328';
    q.fillRect(x - 24, y - 24, 48, 48);
    q.fillStyle = '#8f1f1b';
    q.beginPath();
    q.moveTo(x - 24, y + 24);
    q.lineTo(x - 24, y + 12);
    q.quadraticCurveTo(x, y + 4, x + 24, y + 12);
    q.lineTo(x + 24, y + 24);
    q.closePath();
    q.fill();
    q.strokeStyle = '#4a4a52';
    q.lineWidth = 5;
    q.beginPath();
    q.moveTo(x - 16, y + 12);
    q.quadraticCurveTo(x, y + 6, x + 16, y + 12);
    q.stroke();

    q.save();
    q.translate(x, y);
    faceParts(q, -1, c.skin, c.hair, 'tark', '#ff7a2ab3');
    q.restore();
  } else {

    q.fillStyle = '#1c6b4e';
    q.fillRect(x - 24, y - 24, 48, 48);
    q.fillStyle = '#14503a';
    q.beginPath();
    q.moveTo(x - 24, y + 24);
    q.lineTo(x - 24, y + 12);
    q.quadraticCurveTo(x, y + 4, x + 24, y + 12);
    q.lineTo(x + 24, y + 24);
    q.closePath();
    q.fill();
    q.fillStyle = c.skin;
    q.beginPath(); q.arc(x, y - 3, 12, 0, TAU); q.fill();
    q.fillStyle = c.hair;
    q.beginPath(); q.arc(x, y - 8, 12.5, Math.PI * 1.05, Math.PI * 1.95); q.fill();
    q.beginPath(); q.arc(x, y - 14, 4.5, 0, TAU); q.fill();
    q.fillStyle = W;
    q.beginPath();
    q.ellipse(x + 5, y - 3, 2.4, 0.9, -0.12, 0, TAU);
    q.fill();
    q.fillStyle = INK;
    q.beginPath();
    q.ellipse(x + 6, y - 3, 1.2, 0.9, -0.12, 0, TAU);
    q.fill();
    q.strokeStyle = INK;
    q.lineWidth = 1.8;
    q.beginPath();
    q.moveTo(x + 2, y - 5);
    q.lineTo(x + 8, y - 4);
    q.stroke();
    q.strokeStyle = INK;
    q.lineWidth = 2;
    q.lineCap = 'round';
    q.beginPath();
    q.moveTo(x + 1, y - 7);
    q.lineTo(x + 8, y - 5);
    q.stroke();
    q.strokeStyle = '#a8dcb4e6';
    q.lineWidth = 2;
    q.beginPath();
    q.arc(x, y, 22, -0.9, 0.9);
    q.stroke();
  }
  q.restore();
}

const TAU = Math.PI * 2;
