

import { ARENA_W, PALETTE } from './config.js';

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
  ctx.fillStyle = 'rgba(23,21,28,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#17151c';
  ctx.lineWidth = 2;
  ctx.stroke();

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

  ctx.fillStyle = 'rgba(255,255,255,0.38)';
  ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = 'rgba(23,21,28,0.35)';
  ctx.fillRect(x, y + h - 3, w, 3);

  ctx.fillStyle = 'rgba(23,21,28,0.55)';
  for (let i = 1; i < 4; i++) ctx.fillRect(x + (w / 4) * i - 1, y, 2, h);
  ctx.restore();
}

function pip(ctx, x, y, lit) {

  ctx.save();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath(); ctx.arc(x, y, 9.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lit ? '#ffd447' : '#1e1917';
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  if (lit) {
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath(); ctx.arc(x - 2, y - 2, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function meterBar(ctx, x, y, w, h, frac, flip) {
  ctx.save();
  ctx.fillStyle = 'rgba(23,21,28,0.85)';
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

  ctx.fillStyle = 'rgba(23,21,28,0.6)';
  for (let i = 1; i < 4; i++) ctx.fillRect(x + (w / 4) * i - 1, y, 2, h);
  ctx.fillStyle = '#fff8ea';
  ctx.fillRect(x + w / 2 - 1.5, y - 2, 3, h + 4);
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function portrait(ctx, x, y, fighter) {

  const c = fighter.def.colors;
  const id = fighter.def.id;
  ctx.save();
  ctx.fillStyle = '#c9a24b';
  ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17151c';
  ctx.beginPath(); ctx.arc(x, y, 27, 0, Math.PI * 2); ctx.fill();

  ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.clip();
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

    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 6);
    ctx.quadraticCurveTo(x - 13, y - 16, x - 3, y - 18);
    ctx.quadraticCurveTo(x + 7, y - 18, x + 10, y - 12);
    ctx.lineTo(x + 13, y - 7);
    ctx.lineTo(x + 14, y - 4);
    ctx.lineTo(x + 11, y - 1);
    ctx.lineTo(x + 10, y + 4);
    ctx.lineTo(x + 4, y + 9);
    ctx.lineTo(x - 6, y + 9);
    ctx.quadraticCurveTo(x - 11, y + 2, x - 11, y - 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = c.hair;
    ctx.beginPath(); ctx.arc(x - 9, y - 15, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 8);
    ctx.quadraticCurveTo(x - 12, y - 19, x - 1, y - 19);
    ctx.quadraticCurveTo(x + 8, y - 19, x + 10, y - 13);
    ctx.lineTo(x + 5, y - 15);
    ctx.quadraticCurveTo(x - 2, y - 16, x - 7, y - 13);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#d9b45c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 11);
    ctx.quadraticCurveTo(x, y - 14, x + 10, y - 11);
    ctx.stroke();

    ctx.strokeStyle = '#17151c';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 3, y - 6);
    ctx.lineTo(x + 9, y - 4);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255,217,122,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 22, -0.9, 0.9);
    ctx.stroke();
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

    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.moveTo(x + 11, y - 6);
    ctx.quadraticCurveTo(x + 13, y - 16, x + 3, y - 18);
    ctx.quadraticCurveTo(x - 7, y - 18, x - 10, y - 12);
    ctx.lineTo(x - 13, y - 7);
    ctx.lineTo(x - 14, y - 4);
    ctx.lineTo(x - 11, y - 1);
    ctx.lineTo(x - 10, y + 4);
    ctx.lineTo(x - 4, y + 9);
    ctx.lineTo(x + 6, y + 9);
    ctx.quadraticCurveTo(x + 11, y + 2, x + 11, y - 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 8);
    ctx.quadraticCurveTo(x + 12, y - 19, x + 1, y - 19);
    ctx.quadraticCurveTo(x - 8, y - 19, x - 10, y - 13);
    ctx.lineTo(x - 5, y - 15);
    ctx.quadraticCurveTo(x + 2, y - 16, x + 7, y - 13);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 1);
    ctx.lineTo(x - 10, y + 4);
    ctx.lineTo(x - 4, y + 9);
    ctx.lineTo(x + 6, y + 9);
    ctx.lineTo(x + 8, y + 5);
    ctx.lineTo(x + 2, y + 4);
    ctx.lineTo(x - 4, y + 4);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#17151c';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 7);
    ctx.lineTo(x - 3, y - 5);
    ctx.stroke();
    ctx.fillStyle = '#17151c';
    ctx.beginPath();
    ctx.ellipse(x - 6, y - 2, 2.2, 1.3, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,122,42,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 22, Math.PI - 0.6, Math.PI + 0.6);
    ctx.stroke();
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
    ctx.beginPath(); ctx.arc(x, y - 3, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = c.hair;
    ctx.beginPath(); ctx.arc(x, y - 8, 12.5, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 14, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#17151c';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 2, y - 6);
    ctx.lineTo(x + 8, y - 4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(168,220,180,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 22, -0.9, 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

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

  ctx.font = '900 22px system-ui, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#17151c';
  ctx.textAlign = 'left';
  ctx.fillText(`${p1.def.name} — ${p1.def.epithet}`, 100, 20);
  ctx.textAlign = 'right';
  ctx.fillText(`${p2.def.epithet} — ${p2.def.name}`, ARENA_W - 100, 20);

  const p1Frac = Math.max(0, p1.hp / p1.maxHp);
  const p2Frac = Math.max(0, p2.hp / p2.maxHp);
  const p1Chip = Math.max(0, displayHp(p1, state.freezeChip) / p1.maxHp);
  const p2Chip = Math.max(0, displayHp(p2, state.freezeChip) / p2.maxHp);
  healthBar(ctx, 100, barY, barW, barH, p1Frac, p1Chip, false, '#2e7d5b');
  healthBar(ctx, ARENA_W - 100 - barW, barY, barW, barH, p2Frac, p2Chip, true, '#b82924');

  const secs = Math.max(0, Math.ceil(state.timerFrames / 60));
  ctx.fillStyle = '#17151c';
  ctx.beginPath(); ctx.arc(640, 42, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b234';
  ctx.beginPath(); ctx.arc(640, 42, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(640, 42, 23, -2.6, -0.5);
  ctx.stroke();
  ctx.fillStyle = '#17151c';
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(secs), 640, 43);

  for (let i = 0; i < 2; i++) {
    pip(ctx, 122 + i * 26, barY + barH + 18, p1.roundsWon > i);
    pip(ctx, ARENA_W - 122 - i * 26, barY + barH + 18, p2.roundsWon > i);
  }

  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillStyle = '#17151c';
  ctx.textAlign = 'center';
  if (state.phase !== 'matchEnd') ctx.fillText(`ROUND ${state.round}`, 640, 90);

  meterBar(ctx, 30, 748, 270, 14, p1.meter / 100, false);
  meterBar(ctx, ARENA_W - 300, 748, 270, 14, p2.meter / 100, true);
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#17151c';
  ctx.fillText('KILN', 30, 742);
  ctx.textAlign = 'right';
  ctx.fillText('KILN', ARENA_W - 30, 742);

  roundRectPath(ctx, 324, 762, 632, 24, 12);
  ctx.fillStyle = 'rgba(23,21,28,0.82)';
  ctx.fill();
  ctx.strokeStyle = '#c9a24b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#efe3cf';
  ctx.fillText('P1:  WASD · F / G / H / R      P2:  ARROWS · J / K / L / U', 640, 775);

  if (state.phase === 'matchEnd') {
    const winner = p1.roundsWon > p2.roundsWon ? p1 : p2;
    const loser = winner === p1 ? p2 : p1;
    ctx.save();
    roundRectPath(ctx, 380, 90, 520, 182, 14);
    ctx.fillStyle = 'rgba(23,21,28,0.93)';
    ctx.fill();
    ctx.strokeStyle = '#c9a24b';
    ctx.lineWidth = 3;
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
    ctx.font = '900 84px system-ui, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#17151c';
    ctx.strokeText('K.O.', 640, 152);
    ctx.fillStyle = '#ffd97a';
    ctx.fillText('K.O.', 640, 152);
    ctx.font = '900 32px system-ui, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(`${winner.def.name} WINS · ${winner.roundsWon}–${loser.roundsWon}`, 640, 214);
    ctx.fillStyle = '#fff8ea';
    ctx.fillText(`${winner.def.name} WINS · ${winner.roundsWon}–${loser.roundsWon}`, 640, 214);

    roundRectPath(ctx, 640 - 160, 238, 320, 26, 13);
    ctx.fillStyle = '#c9a24b';
    ctx.fill();
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillStyle = '#17151c';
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
    ctx.scale(scale, scale);
    ctx.font = '900 84px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#17151c';
    ctx.strokeText(a.text, 0, 0);
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(a.text, 0, 0);
    if (a.sub) {
      ctx.font = '700 24px system-ui, sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeText(a.sub, 0, 62);
      ctx.fillStyle = '#fff8ea';
      ctx.fillText(a.sub, 0, 62);
    }
    ctx.restore();
  }
  ctx.restore();
}
