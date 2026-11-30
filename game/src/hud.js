

import { ARENA_W, PALETTE } from './config.js';
import { roundRectPath } from './vfx.js';


export function drawHud(ctx, state) {
  const { p1, p2 } = state;
  const barW = 440;
  const barY = 30;
  const barH = 24;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  portrait(ctx, 60, barY + barH / 2, p1);
  portrait(ctx, ARENA_W - 60, barY + barH / 2, p2);

  ctx.font = F(900, 22);
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.strokeStyle = '#fff8eabf';
  ctx.lineWidth = 3;
  ctx.textAlign = 'left';
  ctx.strokeText(`${p1.def.name} — ${p1.def.epithet}`, 100, 20);
  ctx.fillText(`${p1.def.name} — ${p1.def.epithet}`, 100, 20);
  ctx.textAlign = 'right';
  ctx.strokeText(`${p2.def.epithet} — ${p2.def.name}`, ARENA_W - 100, 20);
  ctx.fillText(`${p2.def.epithet} — ${p2.def.name}`, ARENA_W - 100, 20);

  const p1Frac = Math.max(0, p1.hp / p1.maxHp);
  const p2Frac = Math.max(0, p2.hp / p2.maxHp);
  const p1Chip = Math.max(0, displayHp(p1, state.freezeChip) / p1.maxHp);
  const p2Chip = Math.max(0, displayHp(p2, state.freezeChip) / p2.maxHp);
  healthBar(ctx, 100, barY, barW, barH, p1Frac, p1Chip, false, '#2e7d5b');
  healthBar(ctx, ARENA_W - 100 - barW, barY, barW, barH, p2Frac, p2Chip, true, '#b82924');

  const secs = Math.max(0, Math.ceil(state.timerFrames / 60));
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(640, 42, 30, 0, TAU); ctx.fill();
  const brass = ctx.createRadialGradient(632, 34, 4, 640, 42, 28);
  brass.addColorStop(0, '#ffe9a8');
  brass.addColorStop(0.6, BR);
  brass.addColorStop(1, '#6b5228');
  ctx.fillStyle = brass;
  ctx.beginPath(); ctx.arc(640, 42, 26, 0, TAU); ctx.fill();
  const dial = ctx.createRadialGradient(640, 42, 2, 640, 42, 22);
  dial.addColorStop(0, '#fff8eae6');
  dial.addColorStop(1, '#fff8ea00');
  ctx.fillStyle = dial;
  ctx.beginPath(); ctx.arc(640, 42, 22, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#ffffff8c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(640, 42, 23, -2.6, -0.5);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = F(900, 30);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(secs), 640, 43);

  for (let i = 0; i < 2; i++) {
    pip(ctx, 122 + i * 26, barY + barH + 18, p1.roundsWon > i);
    pip(ctx, ARENA_W - 122 - i * 26, barY + barH + 18, p2.roundsWon > i);
  }

  ctx.font = F(700, 15);
  ctx.fillStyle = INK;
  ctx.strokeStyle = '#fff8eabf';
  ctx.lineWidth = 2;
  ctx.textAlign = 'center';
  if (state.phase !== 'matchEnd') { ctx.strokeText(`ROUND ${state.round}`, 640, 90); ctx.fillText(`ROUND ${state.round}`, 640, 90); }

  meterBar(ctx, 30, 748, 270, 14, p1.meter / 100, false);
  meterBar(ctx, ARENA_W - 300, 748, 270, 14, p2.meter / 100, true);
  ctx.font = F(700, 12);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.fillText('KILN', 30, 742);
  ctx.textAlign = 'right';
  ctx.fillText('KILN', ARENA_W - 30, 742);

  roundRectPath(ctx, 324, 762, 632, 24, 12);
  ctx.fillStyle = '#17151cd1';
  ctx.fill();
  ctx.strokeStyle = BR;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = F(700, 13);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#efe3cf';
  ctx.fillText('P1:  WASD · F / G / H / R      P2:  ARROWS · J / K / L / U', 640, 775);

  if (state.phase === 'matchEnd') {
    const winner = p1.roundsWon > p2.roundsWon ? p1 : p2;
    const loser = winner === p1 ? p2 : p1;
    ctx.save();
    const plaque = ctx.createLinearGradient(380, 90, 900, 272);
    plaque.addColorStop(0, '#14101c');
    plaque.addColorStop(1, '#2a2350');
    roundRectPath(ctx, 380, 90, 520, 182, 14);
    ctx.fillStyle = plaque;
    ctx.fill();
    ctx.strokeStyle = BR;
    ctx.lineWidth = 3;
    ctx.stroke();
    roundRectPath(ctx, 388, 98, 504, 166, 10);
    ctx.strokeStyle = '#c9a24b99';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (const [cx, cy, sx, sy] of [[380, 90, 1, 1], [900, 90, -1, 1], [380, 272, 1, -1], [900, 272, -1, -1]]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * 26, cy + sy * 10);
      ctx.lineTo(cx + sx * 10, cy + sy * 10);
      ctx.lineTo(cx + sx * 10, cy + sy * 26);
      ctx.stroke();
    }
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = F(900, 84);
    ctx.lineWidth = 10;
    ctx.strokeStyle = INK;
    ctx.strokeText('K.O.', 640, 152);
    ctx.fillStyle = '#ffd97a';
    ctx.fillText('K.O.', 640, 152);
    ctx.font = F(900, 32);
    ctx.lineWidth = 6;
    ctx.strokeText(`${winner.def.name} WINS · ${winner.roundsWon}–${loser.roundsWon}`, 640, 214);
    ctx.fillStyle = W;
    ctx.fillText(`${winner.def.name} WINS · ${winner.roundsWon}–${loser.roundsWon}`, 640, 214);

    roundRectPath(ctx, 640 - 160, 238, 320, 26, 13);
    ctx.fillStyle = BR;
    ctx.fill();
    ctx.font = F(900, 15);
    ctx.fillStyle = INK;
    ctx.fillText('PRESS ENTER FOR REMATCH', 640, 252);
    ctx.restore();
    ctx.restore();
    return;
  }

  for (const a of state.announcements) {
    const age = state.frame - a.frame;
    const scale = age < 8 ? 0.7 + (age / 8) * 0.3 : 1;
    const alpha = age > a.ttl - 18 ? Math.max(0, (a.ttl - age) / 18) : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(640, 300);
    ctx.rotate(-0.14);
    ctx.scale(scale, scale);
    ctx.font = F(900, 84, 'italic ');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.lineWidth = 12;
    ctx.strokeStyle = INK;
    ctx.strokeText(a.text, 0, 0);
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(a.text, 0, 0);
    const aw = ctx.measureText(a.text).width;
    ctx.strokeStyle = '#ffd447';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-aw / 2, 52);
    ctx.lineTo(aw / 2, 52);
    ctx.stroke();
    if (a.sub) {
      ctx.font = F(700, 24);
      ctx.lineWidth = 6;
      ctx.strokeText(a.sub, 0, 62);
      ctx.fillStyle = W;
      ctx.fillText(a.sub, 0, 62);
    }
    ctx.restore();
  }
  ctx.restore();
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

function barPath(ctx, x, y, w, h, flip) {
  ctx.beginPath();
  if (flip) {
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
  } else {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - 8, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
  }
  ctx.closePath();
}

function healthBar(ctx, x, y, w, h, frac, chipFrac, flip, color) {
  ctx.save();
  ctx.lineJoin = 'round';

  barPath(ctx, x - 3, y - 3, w + 6, h + 6, flip);
  const bez = ctx.createLinearGradient(x, y - 3, x, y + h + 3);
  bez.addColorStop(0, '#8a6a2e');
  bez.addColorStop(0.5, '#3a2e22');
  bez.addColorStop(1, '#6b5228');
  ctx.fillStyle = bez;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  barPath(ctx, x - 3, y - 3, w + 6, 4, flip);
  ctx.fillStyle = '#fff0c880';
  ctx.fill();

  barPath(ctx, x, y, w, h, flip);
  ctx.clip();

  ctx.fillStyle = '#4a2e22';
  ctx.fillRect(x, y, w, h);

  const chipW = Math.max(0, w * chipFrac);
  ctx.fillStyle = '#ffd447';
  if (flip) ctx.fillRect(x + w - chipW, y, chipW, h);
  else ctx.fillRect(x, y, chipW, h);

  const hpW = Math.max(0, w * frac);
  ctx.fillStyle = color;
  if (flip) ctx.fillRect(x + w - hpW, y, hpW, h);
  else ctx.fillRect(x, y, hpW, h);

  if (chipW > hpW + 1) {
    ctx.fillStyle = '#ffffff';
    if (flip) ctx.fillRect(x + w - hpW - 1, y, 3, h);
    else ctx.fillRect(x + hpW - 1, y, 3, h);
  }

  ctx.fillStyle = '#ffffff61';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = '#17151c59';
  ctx.fillRect(x, y + h - 3, w, 3);

  ctx.fillStyle = '#17151c8c';
  for (let i = 1; i < 4; i++) ctx.fillRect(x + (w / 4) * i - 1, y, 2, h);
  ctx.restore();
}

function pip(ctx, x, y, lit) {

  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill();
  ctx.fillStyle = BR;
  ctx.beginPath(); ctx.arc(x, y, 9.5, 0, TAU); ctx.fill();
  ctx.fillStyle = lit ? '#ffd447' : '#1e1917';
  ctx.beginPath(); ctx.arc(x, y, 7, 0, TAU); ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(x - 2, y - 2, 2.5, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function meterBar(ctx, x, y, w, h, frac, flip) {
  ctx.save();
  ctx.fillStyle = '#17151cd9';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#3a2e22';
  ctx.fillRect(x, y, w, h);
  const fillW = Math.max(0, w * frac);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#f2b234');
  grad.addColorStop(1, '#ff7a2a');
  if (frac >= 0.5) {
    ctx.shadowColor = '#ff7a2a';
    ctx.shadowBlur = 14;
  }
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fillW, y, fillW, h);
  else ctx.fillRect(x, y, fillW, h);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#17151c99';
  for (let i = 1; i < 4; i++) ctx.fillRect(x + (w / 4) * i - 1, y, 2, h);
  ctx.fillStyle = W;
  ctx.fillRect(x + w / 2 - 1.5, y - 2, 3, h + 4);
  if (frac >= 0.25) {
    ctx.fillStyle = '#fff3cf';
    const nx = flip ? x + w * 0.75 : x + w * 0.25;
    ctx.fillRect(nx - 2, y - 3, 4, h + 6);
  }
  ctx.restore();
}

const F=(w,s,i='')=>i+w+' '+s+'px system-ui,sans-serif';

function faceParts(ctx, dir, skin, hair, kind, rim) {
  ctx.save();
  ctx.scale(dir, 1);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.moveTo(-11, -6);
  ctx.quadraticCurveTo(-13, -16, -3, -18);
  ctx.quadraticCurveTo(7, -18, 10, -12);
  ctx.lineTo(13, -7);
  ctx.lineTo(14, -4);
  ctx.lineTo(11, -1);
  ctx.quadraticCurveTo(11, 6, 5, 9);
  ctx.quadraticCurveTo(-1, 10, -6, 9);
  ctx.quadraticCurveTo(-11, 2, -11, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = hair;
  if (kind === 'mara') { ctx.beginPath(); ctx.arc(-9, -15, 5.5, 0, TAU); ctx.fill(); }
  ctx.beginPath();
  ctx.moveTo(-12, -8);
  ctx.quadraticCurveTo(-12, -19, -1, -19);
  ctx.quadraticCurveTo(8, -19, 10, -13);
  ctx.lineTo(5, -15);
  ctx.quadraticCurveTo(-2, -16, -7, -13);
  ctx.closePath();
  ctx.fill();
  if (kind === 'mara') {
    ctx.strokeStyle = '#d9b45c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-12, -11);
    ctx.quadraticCurveTo(0, -14, 10, -11);
    ctx.stroke();
  }
  if (kind === 'tark') {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.moveTo(11, -1);
    ctx.lineTo(10, 4);
    ctx.lineTo(4, 9);
    ctx.lineTo(-6, 9);
    ctx.lineTo(-8, 5);
    ctx.lineTo(-2, 4);
    ctx.lineTo(4, 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = W;
  ctx.beginPath();
  ctx.ellipse(6, -3, 2.4, 0.9, -0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(7, -3, 1.2, 0.9, -0.12, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(3, -5);
  ctx.lineTo(9, -4);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, -7);
  ctx.lineTo(9, -5);
  ctx.stroke();
  ctx.strokeStyle = rim;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 22, -0.9, 0.9);
  ctx.stroke();
  ctx.restore();
}

function portrait(ctx, x, y, fighter) {

  const c = fighter.def.colors;
  const id = fighter.def.id;
  ctx.save();
  ctx.fillStyle = BR;
  ctx.beginPath(); ctx.arc(x, y, 30, 0, TAU); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(x, y, 27, 0, TAU); ctx.fill();

  ctx.beginPath(); ctx.arc(x, y, 24, 0, TAU); ctx.clip();
  if (id === 'mara') {

    ctx.fillStyle = '#1e3a6e';
    ctx.fillRect(x - 24, y - 24, 48, 48);
    ctx.fillStyle = '#0f1f3d';
    ctx.beginPath();
    ctx.moveTo(x - 24, y + 24);
    ctx.lineTo(x - 24, y + 10);
    ctx.quadraticCurveTo(x, y + 2, x + 24, y + 10);
    ctx.lineTo(x + 24, y + 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d9b45c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 12);
    ctx.quadraticCurveTo(x, y + 5, x + 20, y + 12);
    ctx.stroke();

    ctx.save();
    ctx.translate(x, y);
    faceParts(ctx, 1, c.skin, c.hair, 'mara', '#ffd97ae6');
    ctx.restore();
  } else if (id === 'tark') {

    ctx.fillStyle = '#232328';
    ctx.fillRect(x - 24, y - 24, 48, 48);
    ctx.fillStyle = '#8f1f1b';
    ctx.beginPath();
    ctx.moveTo(x - 24, y + 24);
    ctx.lineTo(x - 24, y + 12);
    ctx.quadraticCurveTo(x, y + 4, x + 24, y + 12);
    ctx.lineTo(x + 24, y + 24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4a4a52';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 12);
    ctx.quadraticCurveTo(x, y + 6, x + 16, y + 12);
    ctx.stroke();

    ctx.save();
    ctx.translate(x, y);
    faceParts(ctx, -1, c.skin, c.hair, 'tark', '#ff7a2ab3');
    ctx.restore();
  } else {

    ctx.fillStyle = '#1c6b4e';
    ctx.fillRect(x - 24, y - 24, 48, 48);
    ctx.fillStyle = '#14503a';
    ctx.beginPath();
    ctx.moveTo(x - 24, y + 24);
    ctx.lineTo(x - 24, y + 12);
    ctx.quadraticCurveTo(x, y + 4, x + 24, y + 12);
    ctx.lineTo(x + 24, y + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.skin;
    ctx.beginPath(); ctx.arc(x, y - 3, 12, 0, TAU); ctx.fill();
    ctx.fillStyle = c.hair;
    ctx.beginPath(); ctx.arc(x, y - 8, 12.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 14, 4.5, 0, TAU); ctx.fill();
    ctx.fillStyle = W;
    ctx.beginPath();
    ctx.ellipse(x + 5, y - 3, 2.4, 0.9, -0.12, 0, TAU);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(x + 6, y - 3, 1.2, 0.9, -0.12, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 5);
    ctx.lineTo(x + 8, y - 4);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 7);
    ctx.lineTo(x + 8, y - 5);
    ctx.stroke();
    ctx.strokeStyle = '#a8dcb4e6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 22, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

const TAU = Math.PI * 2;
