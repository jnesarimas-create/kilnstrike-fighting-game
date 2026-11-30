

import { FLOOR_Y, PALETTE } from './config.js';
import { movePhase } from './fighters.js';


export function drawFighter(q, fighter, state, frame, ghost) {
  const def = fighter.def;
  const c = ghost ? { ...def.colors, main: '#2c5296', dark: '#162c56', light: '#5a7cc0', skin: '#8fa8d8', hair: '#3a5c9e', accent: '#6f93d4' } : def.colors;
  INK = ghost ? '#2c5296' : PALETTE.ink;
  const s = def.bodyH / 168;
  const bulk = bulkOf(def.id);
  const legLen = 76 * s;
  const torsoLen = 58 * s;
  const headR = 15 * s;

  let shW = (def.id === TK ? 30 : def.id === 'orin' ? 24 : 27) * s * bulk;
  let waW = shW * (def.id === TK ? 0.55 : def.id === MR ? 0.58 : 0.6);
  let hipW = shW * 0.72;

  const airH = Math.max(0, FLOOR_Y - fighter.y);
  const shScale = ghost ? 0 : Math.max(0.45, 1 - airH / 420);
  q.fillStyle = `rgba(52,38,20,${0.38 * shScale})`;
  q.beginPath();
  q.ellipse(fighter.x, FLOOR_Y + 10, 68 * shScale, 11 * shScale, 0, 0, TAU);
  q.fill();
  q.fillStyle = `rgba(52,38,20,${0.22 * shScale})`;
  q.beginPath();
  q.ellipse(fighter.x, FLOOR_Y + 10, 40 * shScale, 7 * shScale, 0, 0, TAU);
  q.fill();

  q.save();
  q.translate(fighter.x, fighter.y);
  q.scale(fighter.facing, 1);

  let squash = 1;
  if (fighter.state === HS && fighter.stateFrame < 4) squash = 0.93;
  if (fighter.airborne && fighter.vy < -6) squash = 1.05;
  q.scale(1, squash);

  const bob = Math.sin(frame * 0.09 + (fighter === state.p2 ? 2 : 0)) * 2;
  const hipY = -legLen + (fighter.state === 'idle' ? bob * 0.4 : 0);
  const lean = fighter.state === 'walk' ? 6 : fighter.state === CR ? 12 : 2;

  let hip = { x: 0, y: hipY };
  let chest = { x: lean, y: hipY - torsoLen };
  let head = { x: lean + 4, y: hipY - torsoLen - headR - 8 };
  let frontFoot = { x: 18, y: 0 };
  let backFoot = { x: -24, y: 0 };
  let frontHand = { x: 26, y: hipY - torsoLen + 16 };
  let backHand = { x: 2, y: hipY - torsoLen + 2 };
  let weaponTip = null;

  const st = fighter.state;
  if (st === 'ko') { shW *= 0.62; waW *= 0.8; hipW = shW * 0.72; }
  if (st === 'walk') {
    const cyc = Math.sin(frame * 0.35);
    frontFoot = { x: 14 + cyc * 16, y: -Math.max(0, Math.cos(frame * 0.35)) * 6 };
    backFoot = { x: -20 - cyc * 16, y: -Math.max(0, -Math.cos(frame * 0.35)) * 6 };
    hip = { x: 0, y: hipY - 3 };
  } else if (st === CR) {
    hip = { x: -4, y: hipY + 26 };
    chest = { x: lean + 10, y: hip.y - torsoLen * 0.8 };
    head = { x: lean + 14, y: chest.y - headR - 6 };
    frontFoot = { x: 22, y: 0 }; backFoot = { x: -18, y: 0 };
  } else if (st === 'jump' || fighter.airborne) {
    frontFoot = { x: 12, y: -26 }; backFoot = { x: -14, y: -34 };
    hip = { x: 0, y: hipY + 4 };
    chest = { x: lean - 2, y: hip.y - torsoLen };
    head = { x: lean, y: chest.y - headR - 8 };
    frontHand = { x: 30, y: chest.y - 6 }; backHand = { x: -4, y: chest.y - 2 };
  } else if (st === HS) {

    const rec = Math.min(1, fighter.stateFrame / 3);
    chest = { x: lean - 38 * rec, y: hipY - torsoLen };
    head = { x: chest.x - 4 - 34 * rec, y: chest.y - headR - 8 - 6 * rec };
    frontHand = { x: -4, y: chest.y + 26 }; backHand = { x: -40, y: chest.y + 42 };
    frontFoot = { x: 10, y: 0 }; backFoot = { x: -34, y: -5 };
  } else if (st === BS) {

    hip = { x: -6, y: hipY + 16 };
    chest = { x: lean - 2, y: hip.y - torsoLen };
    head = { x: lean - 4, y: chest.y - headR - 8 };
    frontHand = { x: chest.x + 72, y: chest.y + 10 };
    backHand = { x: chest.x + 38, y: chest.y + 46 };
    frontFoot = { x: 16, y: 0 }; backFoot = { x: -32, y: 0 };
  } else if (st === 'down') {
    drawFallen(q, fighter, c, s, frame);
    q.restore();
    return;
  } else if (st === 'ko') {

    hip = { x: -10, y: -46 * s };
    chest = { x: 34, y: -46 * s - torsoLen * 0.68 };
    head = { x: chest.x + 20, y: chest.y - headR + 12 };
    frontFoot = { x: 52, y: 0 }; backFoot = { x: -44, y: -2 };
    frontHand = { x: 68, y: -8 }; backHand = { x: -20, y: hip.y + 12 };
  } else if (st === 'win') {
    hip = { x: 0, y: hipY };
    chest = { x: -2, y: hipY - torsoLen - 4 };
    head = { x: 0, y: chest.y - headR - 10 };

    frontHand = { x: 74, y: chest.y + 42 }; backHand = { x: -16, y: hip.y - 14 };
  }

  let ext = 0;
  let poseType = null;
  if (st === AT && fighter.move) {
    poseType = POSE_TYPE[fighter.move.id] || TH;
    ext = attackExtension(fighter.move, fighter.moveFrame);
    const e = ext;
    const phase = movePhase(fighter.move, fighter.moveFrame);

    const foe = fighter === state.p1 ? state.p2 : state.p1;
    const blocked = foe.state === BS && fighter.hasHit;
    const guardLocal = blocked
      ? (foe.x + foe.facing * (foe.def.bodyW / 2 + 8) - fighter.facing * 28 * s - fighter.x) * fighter.facing
      : Infinity;
    if (poseType === TH) {

      hip = { x: 34 * e, y: hipY - 2 };
      chest = { x: lean + 22 * e, y: hipY - torsoLen };
      head = { x: chest.x + 4, y: chest.y - headR - 8 };

      frontHand = { x: 26 + 44 * e + 8 * s, y: chest.y + 22 };
      backHand = { x: 6 + 20 * e, y: chest.y + 32 };
      frontFoot = { x: 46 + 28 * e, y: 0 }; backFoot = { x: -46 - 10 * e, y: 0 };
    } else if (poseType === WV) {

      hip = { x: 8 * e, y: hipY - 2 };
      chest = { x: lean - 6 * e, y: hipY - torsoLen };
      head = { x: chest.x + 4, y: chest.y - headR - 8 };
      frontHand = { x: chest.x + 52, y: chest.y - 32 };
      backHand = { x: chest.x - 24, y: chest.y + 18 };
      frontFoot = { x: 30, y: 0 }; backFoot = { x: -28, y: 0 };
    } else if (poseType === 'sweep') {
      hip = { x: -2, y: hipY + 22 };
      chest = { x: lean + 14, y: hip.y - torsoLen * 0.8 };
      head = { x: chest.x + 6, y: chest.y - headR - 6 };
      frontFoot = { x: 24 + 130 * e, y: -6 };
      backFoot = { x: -22, y: 0 };
      frontHand = { x: 18, y: chest.y + 10 }; backHand = { x: -20, y: hip.y - 2 };
    } else if (poseType === 'upper' || poseType === 'leap' || poseType === 'dive' || poseType === 'crusher') {
      hip = { x: 6 * e, y: hipY - 4 };
      chest = { x: lean - 4 + 8 * e, y: hipY - torsoLen };
      head = { x: chest.x + 2, y: chest.y - headR - 10 };
      frontHand = { x: 26 + 30 * e, y: chest.y - 44 * e - 6 };
      backHand = { x: -14, y: hip.y + 2 };
      frontFoot = { x: 16, y: -4 * e }; backFoot = { x: -26, y: 0 };
    } else if (poseType === 'hook' || poseType === 'haymaker' || poseType === 'slam') {
      hip = { x: 10 * e, y: hipY - 2 };
      chest = { x: lean + 16 * e, y: hipY - torsoLen };
      head = { x: chest.x + 4, y: chest.y - headR - 8 };

      frontHand = { x: Math.min(24 + (fighter.move.range - 24) * e, guardLocal), y: chest.y + 4 };
      backHand = { x: -24, y: chest.y + 34 };
      frontFoot = { x: 24, y: 0 }; backFoot = { x: -28, y: 0 };
      if (poseType === 'slam' && phase === 'recovery') {

        chest = { x: lean + 44, y: hip.y - torsoLen * 0.85 };
        head = { x: chest.x + 12, y: chest.y - headR + 2 };
        frontHand = { x: 96, y: -28 }; backHand = { x: -50, y: hip.y - 10 };
        frontFoot = { x: 30, y: 0 }; backFoot = { x: -26, y: 0 };
      }
    } else if (poseType === 'slash' || poseType === 'dash') {
      hip = { x: 12 * e, y: hipY - 2 };
      chest = { x: lean + 10 * e, y: hipY - torsoLen };
      head = { x: chest.x + 4, y: chest.y - headR - 8 };
      frontHand = { x: 28 + 120 * e, y: chest.y - 10 };
      backHand = { x: 4 + 90 * e, y: chest.y + 2 };
      frontFoot = { x: 26, y: 0 }; backFoot = { x: -28, y: 0 };
    } else {
      hip = { x: 10 * e, y: hipY };
      chest = { x: lean + 10 * e, y: hipY - torsoLen };
      head = { x: chest.x + 4, y: chest.y - headR - 8 };
      frontHand = { x: 26 + 60 * e, y: chest.y + 4 };
      backHand = { x: 20 + 60 * e, y: chest.y + 12 };
    }
  }

  let tilt = 0;
  if (st === 'win') tilt = 0.07;
  else if (st === HS) tilt = -0.31 * Math.min(1, fighter.stateFrame / 3);
  else if (st === BS) tilt = -0.21;
  else if (st === CR) tilt = 0.15;
  else if (st === AT && poseType === TH) tilt = 0.28 * ext;
  else if (st === AT && poseType === WV) tilt = 0.14 * ext;
  else if (st === AT && poseType === 'slam') tilt = 0.2 * ext;
  else if (st === AT) tilt = 0.12 * ext;
  if (tilt) {
    const co = Math.cos(tilt), si = Math.sin(tilt);
    for (const p of [chest, head, frontHand, backHand]) {
      const dx = p.x - hip.x, dy = p.y - hip.y;
      p.x = hip.x + dx * co - dy * si;
      p.y = hip.y + dx * si + dy * co;
    }
  }

  const thighW = 22 * s * bulk, shinW = 16 * s * bulk;
  const armW = 15 * s * bulk, foreW = 12 * s * bulk;

  const deep = st === AT || st === BS || st === CR;
  const bendF = (deep ? 20 : 14) * s, bendB = (deep ? 14 : 10) * s;
  const kneeF = { x: (hip.x + frontFoot.x) / 2 + bendF, y: (hip.y + frontFoot.y) / 2 };
  const kneeB = { x: (hip.x + backFoot.x) / 2 - bendB, y: (hip.y + backFoot.y) / 2 };
  if (st === 'ko') {
    kneeF.x = 34; kneeF.y = -28;
    kneeB.x = -36; kneeB.y = -6;
  }
  const elbowFor = (hx, hy, minB = 6 * s) => {
    const dx = hx - chest.x, dy = hy - chest.y;
    const len = H(dx, dy) || 1;
    const bend = Math.max(minB, (1 - Math.min(1, len / (62 * s))) * 16 * s + 3 * s);
    let px = -dy / len, py = dx / len;
    if (px * -0.45 + py * 0.89 < 0) { px = -px; py = -py; }
    return { x: (chest.x + hx) / 2 + px * bend, y: (chest.y + hy) / 2 + py * bend };
  };
  const slamRec = st === AT && fighter.move && POSE_TYPE[fighter.move.id] === 'slam'
    && movePhase(fighter.move, fighter.moveFrame) === 'recovery';
  const narrowArm = (st === 'ko' || slamRec) ? 0.8 : 1;
  const tarkGrounded = def.id === TK && (st === 'ko' || slamRec);
  const elbowB = elbowFor(backHand.x, backHand.y);
  let elbowF = elbowFor(frontHand.x, frontHand.y);
  if (st === 'ko') elbowF = elbowFor(frontHand.x, frontHand.y, 10 * s);
  else if (slamRec) elbowF = elbowFor(frontHand.x, frontHand.y, 18 * s);

  const armMain = def.id === TK ? c.skin : c.main;
  const armDark = ghost ? c.dark : def.id === TK ? '#a86f45' : def.id === MR ? '#0e1c38' : c.dark;
  const lg = q.createLinearGradient(0, hip.y, 0, 0);
  lg.addColorStop(0, def.id === TK ? '#5c493d' : def.id === MR ? '#254682' : c.light); lg.addColorStop(1, def.id === TK ? '#34271f' : def.id === MR ? '#122347' : c.dark);
  const legMain = lg;
  const legDark = def.id === TK ? '#33261e' : c.dark;
  const legRim = def.id === TK ? '#7a5c48' : c.light;
  limbPoly(q, hip.x, hip.y, kneeB.x, kneeB.y, thighW, shinW * 0.9, legDark, null, 2.5 * s);
  limbPoly(q, kneeB.x, kneeB.y, backFoot.x, backFoot.y, shinW, shinW * 0.7, legDark, null, 2 * s);
  disc(q, kneeB.x, kneeB.y, shinW * 0.55, legDark, false);
  limbPoly(q, chest.x, chest.y, elbowB.x, elbowB.y, armW, foreW, armDark, null, 2 * s);

  drawRibbons(q, fighter, hip, chest, frame, c);

  const tg = q.createLinearGradient(chest.x + shW * 0.5, chest.y - 14 * s, chest.x - shW * 0.4, hip.y + 6);
  tg.addColorStop(0, def.id === MR ? '#2c5296' : def.id === TK ? '#d4352e' : c.light);
  tg.addColorStop(1, def.id === MR ? '#162c56' : def.id === TK ? '#8a1d19' : c.dark);
  if (def.id === MR) {
    const hemY = hip.y + 62 * s;
    const co = Math.cos(tilt), si = Math.sin(tilt);
    const rot = (px, py) => {
      const dx = px - hip.x, dy = py - hip.y;
      return [hip.x + dx * co - dy * si, hip.y + dx * si + dy * co];
    };
    const hemF = rot(hip.x + waW * 1.55 + frontFoot.x * 0.3, hemY);
    const hemB = rot(hip.x - waW * 1.55, hemY);
    q.beginPath();
    const tl = rot(hip.x - waW * 0.9, hip.y - 8);
    const tr = rot(hip.x + waW * 0.9, hip.y - 8);
    q.moveTo(tl[0], tl[1]);
    q.lineTo(tr[0], tr[1]);
    q.quadraticCurveTo((tr[0] + hemF[0]) / 2 + 4, (tr[1] + hemF[1]) / 2 + 8, hemF[0], hemF[1]);
    q.quadraticCurveTo((hemF[0] + hemB[0]) / 2, (hemF[1] + hemB[1]) / 2 + 10, hemB[0], hemB[1]);
    q.closePath();
    q.fillStyle = tg;
    q.fill();
    q.strokeStyle = INK;
    q.lineWidth = 3;
    q.lineJoin = R;
    q.stroke();
    fillPoly(q, [rot(hip.x + 2, hip.y + 8), rot(hip.x + 12, hemY - 6), rot(hip.x - 2, hemY - 6)], c.dark, 0.35);
    const cr1 = rot(hip.x + waW * 0.5, hip.y + 6), cr2 = rot(hip.x + waW * 0.62, hip.y + 30 * s), cr3 = rot(hip.x + waW * 0.72, hemY - 8);
    q.strokeStyle = '#17151c40';
    q.lineWidth = 2 * s;
    q.beginPath();
    q.moveTo(cr1[0], cr1[1]);
    q.quadraticCurveTo(cr2[0], cr2[1], cr3[0], cr3[1]);
    q.stroke();

    const slitTop = rot(hip.x + 2, hip.y + 6);
    const slitBot = rot(hip.x + 6, hemY - 4);
    q.strokeStyle = INK;
    q.lineWidth = 2;
    q.beginPath();
    q.moveTo(slitTop[0], slitTop[1]);
    q.lineTo(slitBot[0], slitBot[1]);
    q.stroke();
    q.strokeStyle = c.accent;
    q.lineWidth = 3 * s;
    q.beginPath();
    q.moveTo(rot(hip.x - waW * 1.5, hemY - 3)[0], rot(hip.x - waW * 1.5, hemY - 3)[1]);
    q.lineTo(rot(hip.x + waW * 1.55 + frontFoot.x * 0.3, hemY - 3)[0], rot(hip.x + waW * 1.55 + frontFoot.x * 0.3, hemY - 3)[1]);
    q.stroke();
  }

  torsoPath(q, hip, chest, shW, waW, s);
  q.fillStyle = tg;
  q.fill();
  q.strokeStyle = INK;
  q.lineWidth = 2;
  q.lineJoin = R;
  q.stroke();
  fillPoly(q, [
    [chest.x - shW * 0.55, chest.y - 12 * s], [chest.x + shW * 0.55, chest.y - 12 * s],
    [chest.x + shW * 0.42, chest.y + 2], [chest.x - shW * 0.42, chest.y + 2],
  ], c.light, 0.4);
  q.strokeStyle = '#17151c59';
  q.lineWidth = 1.2 * s;
  q.lineCap = R;
  q.beginPath();
  q.moveTo(chest.x - shW * 0.18, chest.y - 6 * s);
  q.quadraticCurveTo(chest.x - shW * 0.1, chest.y + 14 * s, chest.x - shW * 0.22, chest.y + 26 * s);
  q.stroke();
  q.beginPath();
  q.moveTo(chest.x + shW * 0.2, chest.y - 6 * s);
  q.quadraticCurveTo(chest.x + shW * 0.12, chest.y + 14 * s, chest.x + shW * 0.24, chest.y + 26 * s);
  q.stroke();
  if (def.id === MR) {
    q.strokeStyle = '#fff8ea8c';
    q.lineWidth = 2 * s;
    q.lineCap = R;
    q.beginPath();
    q.moveTo(chest.x - shW * 0.5, chest.y - 13 * s);
    q.quadraticCurveTo(chest.x, chest.y - 15 * s, chest.x + shW * 0.5, chest.y - 13 * s);
    q.stroke();
    q.strokeStyle = '#17151c59';
    q.lineWidth = 1.6 * s;
    q.beginPath();
    q.moveTo(chest.x - shW * 0.3, chest.y - 13 * s);
    q.lineTo(chest.x, chest.y + 8 * s);
    q.stroke();
  }
  if (def.id === TK) {

    poly(q, [
      [chest.x - shW * 0.34, chest.y - 14 * s],
      [chest.x + shW * 0.34, chest.y - 14 * s],
      [chest.x, chest.y + 16 * s],
    ], c.skin, 2);
    q.strokeStyle = c.dark;
    q.lineWidth = 2.5 * s;
    q.lineCap = R;
    q.beginPath(); q.moveTo(chest.x - shW * 0.55, chest.y - 2); q.quadraticCurveTo(chest.x - shW * 0.3, chest.y + 8, chest.x - shW * 0.05, chest.y + 2); q.stroke();
    q.beginPath(); q.moveTo(chest.x + shW * 0.55, chest.y - 2); q.quadraticCurveTo(chest.x + shW * 0.3, chest.y + 8, chest.x + shW * 0.05, chest.y + 2); q.stroke();
  } else {

    poly(q, [
      [chest.x - shW * 0.3, chest.y - 13 * s],
      [chest.x + shW * 0.3, chest.y - 13 * s],
      [chest.x, chest.y + 8 * s],
    ], c.skin, 2);
  }


  fillPoly(q, [
    [hip.x - waW, hip.y + 2], [chest.x - shW, chest.y],
    [chest.x - shW * 0.55, chest.y - 12 * s], [chest.x - shW * 0.35, chest.y - 12 * s],
    [chest.x - shW * 0.6, chest.y + 2], [hip.x - waW * 0.55, hip.y + 2],
  ], c.dark, 0.5);

  if (def.id === TK) {
    fillPoly(q, [
      [hip.x - waW * 0.95, hip.y - 24], [hip.x + waW * 0.95, hip.y - 24],
      [hip.x + waW * 0.9, hip.y - 6], [hip.x - waW * 0.9, hip.y - 6],
    ], '#2e2a28', 0.85);
    q.strokeStyle = '#3a2a1e';
    q.lineWidth = 10 * s;
    q.lineCap = R;
    q.beginPath();
    q.moveTo(chest.x - shW * 0.62, chest.y - 8 * s);
    q.lineTo(hip.x + waW * 0.5, hip.y - 8);
    q.stroke();
    q.fillStyle = BR;
    q.fillRect((chest.x + hip.x) / 2 - 4 * s, (chest.y + hip.y) / 2 - 12, 8 * s, 8 * s);
    q.strokeStyle = '#6e130fa6';
    q.lineWidth = 4 * s;
    q.beginPath();
    q.moveTo(chest.x - shW * 0.5, chest.y - 12 * s);
    q.quadraticCurveTo(chest.x - shW * 0.95, chest.y + 2, chest.x - shW * 0.7, chest.y + 16 * s);
    q.stroke();

    poly(q, [
      [hip.x - hipW * 0.98, hip.y - 10], [hip.x + hipW * 0.98, hip.y - 10],
      [hip.x + hipW * 0.94, hip.y + 3], [hip.x - hipW * 0.94, hip.y + 3],
    ], '#2b2118', 2);
    q.fillStyle = BR;
    q.fillRect(hip.x - 7 * s, hip.y - 9, 14 * s, 11);
    q.fillStyle = '#1e1a3659'; q.fillRect(hip.x - hipW * 0.94, hip.y + 5, hipW * 1.88, 3 * s);
  } else {
    q.strokeStyle = c.sash;
    q.lineWidth = 5 * s;
    q.beginPath();
    q.moveTo(hip.x - hipW + 2, hip.y - 12);
    q.quadraticCurveTo(hip.x, hip.y - 14, hip.x + hipW - 2, hip.y - 2);
    q.stroke();
    q.strokeStyle = c.accent;
    q.lineWidth = 4 * s;
    q.beginPath();
    q.moveTo(hip.x - hipW, hip.y - 2);
    q.lineTo(hip.x + hipW, hip.y - 2);
    q.stroke();
    q.fillStyle = '#1e1a3659'; q.fillRect(hip.x - hipW, hip.y + 3, hipW * 2, 3 * s);
  }

  if (def.id === TK) {

    q.beginPath();
    q.moveTo(chest.x + shW * 0.22, chest.y - 14 * s);
    q.quadraticCurveTo(chest.x + shW * 0.55, chest.y - 24 * s, chest.x + shW * 0.72, chest.y - 8 * s);
    q.quadraticCurveTo(chest.x + shW * 0.74, chest.y + 4 * s, chest.x + shW * 0.55, chest.y + 8 * s);
    q.quadraticCurveTo(chest.x + shW * 0.4, chest.y - 2 * s, chest.x + shW * 0.22, chest.y - 14 * s);
    q.closePath();
    q.fillStyle = '#4a4a52';
    q.fill();
    q.strokeStyle = INK;
    q.lineWidth = 3;
    q.stroke();
    q.strokeStyle = BR;
    q.lineWidth = 2.5 * s;
    q.lineCap = R;
    q.beginPath();
    q.moveTo(chest.x + shW * 0.3, chest.y - 14 * s);
    q.quadraticCurveTo(chest.x + shW * 0.55, chest.y - 21 * s, chest.x + shW * 0.68, chest.y - 8 * s);
    q.stroke();
    q.fillStyle = BR;
    q.beginPath(); q.arc(chest.x + shW * 0.45, chest.y - 14 * s, 2.4 * s, 0, TAU); q.fill();
    q.beginPath(); q.arc(chest.x + shW * 0.62, chest.y - 4 * s, 2.4 * s, 0, TAU); q.fill();
    q.strokeStyle = '#ffffff8c';
    q.lineWidth = 2 * s;
    q.beginPath();
    q.moveTo(chest.x + shW * 0.3, chest.y - 12 * s);
    q.quadraticCurveTo(chest.x + shW * 0.5, chest.y - 20 * s, chest.x + shW * 0.66, chest.y - 10 * s);
    q.stroke();

    q.strokeStyle = '#3a3a40';
    q.lineWidth = 9 * s;
    q.lineCap = R;
    q.beginPath();
    q.moveTo(chest.x - shW * 0.55, chest.y - 9 * s);
    q.quadraticCurveTo(chest.x, chest.y - 2 * s, chest.x + shW * 0.55, chest.y - 9 * s);
    q.stroke();
    q.fillStyle = '#ff7a2a';
    q.beginPath(); q.arc(chest.x - shW * 0.5, chest.y - 9 * s, 2.6 * s, 0, TAU); q.fill();
    q.beginPath(); q.arc(chest.x + shW * 0.5, chest.y - 9 * s, 2.6 * s, 0, TAU); q.fill();
  }

  drawHead(q, fighter, head, headR, s, frame, c);

  limbPoly(q, hip.x, hip.y, kneeF.x, kneeF.y, thighW, shinW * 0.9, legMain, legRim, -2.5 * s);
  limbPoly(q, kneeF.x, kneeF.y, frontFoot.x, frontFoot.y, shinW, shinW * 0.7, legMain, legRim, -2 * s);
  disc(q, kneeF.x, kneeF.y, shinW * 0.55, legMain, false);
  if (def.id === TK) {
    q.strokeStyle = '#17151c47';
    q.lineWidth = 2 * s;
    q.lineCap = R;
    q.beginPath();
    q.moveTo(kneeF.x - 7 * s, kneeF.y - 4 * s);
    q.quadraticCurveTo(kneeF.x, kneeF.y + 3 * s, kneeF.x + 7 * s, kneeF.y - 3 * s);
    q.stroke();
    q.beginPath();
    q.moveTo((hip.x + kneeF.x) / 2 - 4 * s, (hip.y + kneeF.y) / 2 - 6 * s);
    q.quadraticCurveTo((hip.x + kneeF.x) / 2 + 2 * s, (hip.y + kneeF.y) / 2, (hip.x + kneeF.x) / 2 + 5 * s, (hip.y + kneeF.y) / 2 + 7 * s);
    q.stroke();
  }

  boot(q, frontFoot.x, frontFoot.y, s, c);
  boot(q, backFoot.x, backFoot.y, s, c);
  limbPoly(q, elbowB.x, elbowB.y, backHand.x, backHand.y, foreW, foreW * 0.8, armDark, null, 2 * s);
  disc(q, elbowB.x, elbowB.y, foreW * (st === 'win' && def.id === MR ? 0.75 : 0.55), armDark, false);
  if (def.id === TK) {
    const vmX = (elbowB.x + backHand.x) / 2, vmY = (elbowB.y + backHand.y) / 2;
    const vmA = Math.atan2(backHand.y - elbowB.y, backHand.x - elbowB.x);
    const vmDx = Math.cos(vmA), vmDy = Math.sin(vmA);
    pole(q, vmX - vmDx * 5 * s, vmY - vmDy * 5 * s, vmX + vmDx * 5 * s, vmY + vmDy * 5 * s, 11 * s, '#4a4a52');
    q.strokeStyle = '#f2a93b';
    q.lineWidth = 2 * s;
    q.beginPath(); q.moveTo(vmX - vmDx * 3 * s, vmY - vmDy * 3 * s); q.lineTo(vmX + vmDx * 3 * s, vmY + vmDy * 3 * s); q.stroke();
  }
  limbPoly(q, chest.x, chest.y, elbowF.x, elbowF.y, (def.id === TK ? armW * 1.25 : armW) * narrowArm * (tarkGrounded ? 0.85 : 1), foreW * narrowArm, armMain, c.light, -2.5 * s);
  const fdx = frontHand.x - elbowF.x, fdy = frontHand.y - elbowF.y;
  const flen = H(fdx, fdy) || 1;
  const fnx = -fdy / flen, fny = fdx / flen;
  const fmx = (elbowF.x + frontHand.x) / 2 - chest.x;
  const fmy = (elbowF.y + frontHand.y) / 2 - chest.y;
  const foreBow = ((fnx * fmx + fny * fmy) > 0 ? 1 : -1) * (tarkGrounded ? 4 : 2) * s;
  limbPoly(q, elbowF.x, elbowF.y, frontHand.x, frontHand.y, foreW * narrowArm, foreW * 0.8 * narrowArm, armMain, c.light, foreBow);
  disc(q, elbowF.x, elbowF.y, foreW * 0.55 * narrowArm, armMain, false);
  if (tarkGrounded) {
    const capX = chest.x + 8, capY = chest.y + 10;
    const a0 = Math.atan2(elbowF.y - capY, elbowF.x - capX);
    const ux = Math.cos(a0), uy = Math.sin(a0);
    const nx = -uy, ny = ux;
    const sL = 20 * s, sW = 12 * s;
    q.beginPath();
    q.moveTo(capX - ux * 6 * s + nx * sW * 0.55, capY - uy * 6 * s + ny * sW * 0.55);
    q.quadraticCurveTo(capX + ux * sL * 0.5 + nx * sW, capY + uy * sL * 0.5 + ny * sW,
      capX + ux * sL, capY + uy * sL + ny * sW * 0.25);
    q.quadraticCurveTo(capX + ux * sL * 0.5 - nx * sW * 0.6, capY + uy * sL * 0.5 - ny * sW * 0.6,
      capX - ux * 6 * s - nx * sW * 0.55, capY - uy * 6 * s - ny * sW * 0.55);
    q.closePath();
    q.fillStyle = c.main;
    q.fill();
    q.strokeStyle = INK;
    q.lineWidth = 2 * s;
    q.lineJoin = R;
    q.stroke();
    q.strokeStyle = c.dark;
    q.lineWidth = 1.5 * s;
    q.lineCap = R;
    q.beginPath();
    q.moveTo(capX + ux * 2 * s, capY + uy * 2 * s);
    q.quadraticCurveTo(capX + ux * sL * 0.5, capY + uy * sL * 0.5, capX + ux * (sL - 4 * s), capY + uy * (sL - 4 * s));
    q.stroke();
    q.strokeStyle = armDark;
    q.lineWidth = 2.5 * s;
    q.beginPath();
    const mdx = frontHand.x - elbowF.x, mdy = frontHand.y - elbowF.y;
    const mlen = H(mdx, mdy) || 1;
    let mnx = -mdy / mlen, mny = mdx / mlen;
    if ((chest.x - elbowF.x) * mnx + (chest.y - elbowF.y) * mny < 0) { mnx = -mnx; mny = -mny; }
    q.moveTo(elbowF.x + mnx * foreW * 0.3, elbowF.y + mny * foreW * 0.3);
    q.quadraticCurveTo(
      (elbowF.x + frontHand.x) / 2 + mnx * foreW * 0.42,
      (elbowF.y + frontHand.y) / 2 + mny * foreW * 0.42,
      frontHand.x + mnx * foreW * 0.3, frontHand.y + mny * foreW * 0.3);
    q.stroke();
  }

  if (def.id === MR) {
    const fdx = frontHand.x - elbowF.x, fdy = frontHand.y - elbowF.y;
    const flen = H(fdx, fdy) || 1;
    let fnx = -fdy / flen, fny = fdx / flen;
    if ((chest.x - elbowF.x) * fnx + (chest.y - elbowF.y) * fny < 0) { fnx = -fnx; fny = -fny; }
    q.strokeStyle = c.dark;
    q.lineWidth = 2.5 * s;
    q.lineCap = R;
    q.beginPath();
    q.moveTo(elbowF.x + fnx * foreW * 0.3, elbowF.y + fny * foreW * 0.3);
    q.lineTo(frontHand.x + fnx * foreW * 0.3, frontHand.y + fny * foreW * 0.3);
    q.stroke();
    const dx2 = elbowF.x - chest.x, dy2 = elbowF.y - chest.y, dl = H(dx2, dy2) || 1;
    let nx2 = -dy2 / dl, ny2 = dx2 / dl;
    if (ny2 > 0) { nx2 = -nx2; ny2 = -ny2; }
    if (!ghost) {
      q.strokeStyle = '#8cb2ff59'; q.lineWidth = 1.4 * s;
      q.beginPath();
      q.moveTo(chest.x + nx2 * foreW * 0.32, chest.y + ny2 * foreW * 0.32);
      q.lineTo(elbowF.x + nx2 * foreW * 0.32, elbowF.y + ny2 * foreW * 0.32);
      q.lineTo(frontHand.x - fnx * foreW * 0.32, frontHand.y - fny * foreW * 0.32);
      q.stroke();
    }
    q.strokeStyle = c.accent;
    q.lineWidth = 4 * s;
    q.beginPath();
    q.moveTo(frontHand.x - 6 * s, frontHand.y - 6 * s);
    q.lineTo(frontHand.x + 6 * s, frontHand.y + 2 * s);
    q.stroke();
  }

  if (def.id === TK) {
    fist(q, backHand.x, backHand.y, 6.5 * s, c.skin);
  } else {
    fist(q, frontHand.x, frontHand.y, 7 * s, c.skin);
    fist(q, backHand.x, backHand.y, 6.5 * s, c.skin);
  }

  if (st === AT && poseType === WV && def.id === MR) {
    q.save();
    q.translate(frontHand.x + 8 * s, frontHand.y - 4);
    q.fillStyle = '#ffe9a8';
    q.beginPath();
    q.moveTo(0, -8); q.lineTo(2.5, -2.5); q.lineTo(8, 0); q.lineTo(2.5, 2.5);
    q.lineTo(0, 8); q.lineTo(-2.5, 2.5); q.lineTo(-8, 0); q.lineTo(-2.5, -2.5);
    q.closePath();
    q.fill();
    q.fillStyle = '#fff';
    q.beginPath(); q.arc(0, 0, 2.5, 0, TAU); q.fill();
    q.restore();
  }

  const foeW = fighter === state.p1 ? state.p2 : state.p1;
  const blockedW = foeW.state === BS && fighter.hasHit;
  const guardX = foeW.x + foeW.facing * (foeW.def.bodyW / 2 + 8);
  weaponTip = drawWeapon(q, fighter, frontHand, backHand, chest, hip, ext, poseType, frame, c, s, blockedW, guardX);

  if (st === AT && fighter.move && movePhase(fighter.move, fighter.moveFrame) === 'active') {
    const midX = (frontHand.x + weaponTip.x) / 2;
    const midY = (frontHand.y + weaponTip.y) / 2;
    const radius = Math.max(60, H(weaponTip.x - frontHand.x, weaponTip.y - frontHand.y) / 2 + 20);
    const trail = def.id === TK ? '255,122,42' : def.id === 'orin' ? '74,168,126' : '255,217,122';
    const arc = q.createLinearGradient(midX - radius, midY - radius, midX + radius, midY + radius);
    arc.addColorStop(0, `rgba(${trail},0)`);
    arc.addColorStop(0.7, `rgba(${trail},0.55)`);
    arc.addColorStop(1, '#ffffffcc');
    q.strokeStyle = arc;
    q.lineWidth = 10;
    q.lineCap = R;
    q.beginPath();
    q.arc(midX, midY, radius, -1.1, 0.5);
    q.stroke();
    if (def.id === MR && poseType === TH) {
      const dx = weaponTip.x - frontHand.x, dy = weaponTip.y - frontHand.y, L = H(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, bx = weaponTip.x - ux * L * 0.34, by = weaponTip.y - uy * L * 0.34, cg = q.createLinearGradient(bx, by, weaponTip.x, weaponTip.y);
      cg.addColorStop(0, '#f2b23400'); cg.addColorStop(1, '#f2b23459'); q.fillStyle = cg;
      q.beginPath(); q.moveTo(weaponTip.x, weaponTip.y); q.lineTo(bx + px * 11 * s, by + py * 11 * s); q.lineTo(bx - px * 11 * s, by - py * 11 * s); q.closePath(); q.fill();
    }
  }

  if (st === 'ko' && def.id === TK) {
    for (let i = 0; i < 4; i++) {
      const t = ((frame * 0.4 + i * 37) % 100) / 100;
      q.fillStyle = `rgba(255,${140 + (i % 3) * 30},42,${0.8 * (1 - t)})`;
      q.beginPath();
      q.arc(frontHand.x + 10 * s + Math.sin(t * 7 + i) * 5, frontHand.y - 8 - t * 46, 2.5 + t * 2, 0, TAU);
      q.fill();
    }
  }

  q.restore();
}

const R='round',TK='tark',MR='mara',AT='attack',TH='thrust',WV='wave',BS='blockstun',HS='hitstun',CR='crouch',H=Math.hypot;
const POSE_TYPE = {
  'jab-shaft': TH, 'pike-thrust': TH, 'low-sweep': 'sweep',
  'bell-arc': 'upper', 'resonant-wave': WV, 'pivot-throw': 'grab',
  'forge-hook': 'hook', 'molten-haymaker': 'haymaker', 'cinder-slam': 'slam',
  'kiln-leap': 'leap', 'furnace-crusher': 'crusher', 'clinch-toss': 'grab',
  'sickle-flick': 'slash', 'twin-crescent': 'slash', 'ankle-sickle': 'sweep',
  'dive-slash': 'dive', 'glaze-dash': 'dash', 'ribbon-toss': 'grab',
};

let INK=PALETTE.ink,BR='#c9a24b',WD='#7a5a34';
function poly(ctx, pts, fill, lw = 2) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineJoin = R;
  ctx.stroke();
}

function fillPoly(ctx, pts, fill, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function pole(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = w + 4;
  ctx.lineCap = R;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function limbPoly(ctx, x1, y1, x2, y2, w1, w2, fill, rim, bow = 0) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = H(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const a = [x1 + nx * w1 / 2, y1 + ny * w1 / 2];
  const b = [x2 + nx * w2 / 2, y2 + ny * w2 / 2];
  const c = [x2 - nx * w2 / 2, y2 - ny * w2 / 2];
  const d = [x1 - nx * w1 / 2, y1 - ny * w1 / 2];
  const edge = (p, q, sgn) => {
    if (bow * sgn > 0) {
      const mx = (p[0] + q[0]) / 2 + nx * 2 * bow;
      const my = (p[1] + q[1]) / 2 + ny * 2 * bow;
      ctx.quadraticCurveTo(mx, my, q[0], q[1]);
    } else ctx.lineTo(q[0], q[1]);
  };
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  edge(a, b, 1);
  ctx.lineTo(c[0], c[1]);
  edge(c, d, -1);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = R;
  ctx.stroke();
  if (rim) {
    const topIsAB = (a[1] + b[1]) <= (c[1] + d[1]);
    const top = topIsAB ? [a, b] : [d, c];
    const sgn = topIsAB ? 1 : -1;
    ctx.strokeStyle = rim;
    ctx.lineWidth = 2.5;
    ctx.lineCap = R;
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    if (bow * sgn > 0) {
      const mx = (top[0][0] + top[1][0]) / 2 + nx * 2 * bow;
      const my = (top[0][1] + top[1][1]) / 2 + ny * 2 * bow;
      ctx.quadraticCurveTo(mx, my, top[1][0], top[1][1]);
    } else ctx.lineTo(top[1][0], top[1][1]);
    ctx.stroke();
  }
}

function boot(ctx, x, y, s, c) {
  const toe = 14 * s, heel = -8 * s, h = 12 * s;
  ctx.beginPath();
  ctx.moveTo(x + heel, y);
  ctx.lineTo(x + heel, y - h * 0.55);
  ctx.quadraticCurveTo(x + heel, y - h, x + (heel + 5 * s), y - h);
  ctx.lineTo(x + toe * 0.4, y - h * 0.9);
  ctx.quadraticCurveTo(x + toe, y - h * 0.75, x + toe, y - h * 0.35);
  ctx.quadraticCurveTo(x + toe, y - 2 * s, x + toe * 0.7, y);
  ctx.closePath();
  ctx.fillStyle = c.dark;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.lineJoin = R;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + heel, y - 1);
  ctx.lineTo(x + toe * 0.7, y - 1);
  ctx.stroke();
  ctx.strokeStyle = c.accent;
  ctx.lineWidth = 3 * s;
  ctx.lineCap = R;
  ctx.beginPath();
  ctx.moveTo(x + (heel + 2 * s), y - h * 0.62);
  ctx.lineTo(x + toe * 0.45, y - h * 0.62);
  ctx.stroke();
  ctx.strokeStyle = '#ffecc8b3';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(x + toe * 0.2, y - h * 0.8);
  ctx.quadraticCurveTo(x + toe * 0.7, y - h * 0.7, x + toe * 0.9, y - h * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#17151c4d';
  ctx.beginPath();
  ctx.ellipse(x + toe * 0.3, y - 3 * s, 8 * s, 2.5 * s, 0, 0, TAU);
  ctx.fill();
}

function disc(ctx, x, y, r, color, outline = true) {
  if (outline) {
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(x, y, r + 2, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

function fist(ctx, x, y, r, fill) {
  poly(ctx, [
    [x - r * 0.7, y - r * 0.8], [x + r * 0.9, y - r * 0.6], [x + r, y + r * 0.4],
    [x + r * 0.2, y + r * 0.9], [x - r * 0.8, y + r * 0.6],
  ], fill, 2);
}

function gauntlet(ctx, x, y, s) {
  const r = 24 * s;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.8, y + r * 0.55);
  ctx.quadraticCurveTo(x - r * 1.05, y - r * 0.35, x - r * 0.45, y - r * 0.85);
  ctx.quadraticCurveTo(x + r * 0.3, y - r * 1.05, x + r * 0.9, y - r * 0.55);
  ctx.quadraticCurveTo(x + r * 1.05, y + r * 0.1, x + r * 0.75, y + r * 0.6);
  ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.95, x - r * 0.5, y + r * 0.85);
  ctx.closePath();
  ctx.fillStyle = '#3a3a40';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = R;
  ctx.stroke();

  ctx.strokeStyle = '#8a8a96';
  ctx.lineWidth = 3 * s;
  ctx.lineCap = R;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.4, y - r * 0.78);
  ctx.quadraticCurveTo(x + r * 0.3, y - r * 0.95, x + r * 0.85, y - r * 0.5);
  ctx.stroke();

  ctx.strokeStyle = '#232328';
  ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(x - r * 0.55, y - r * 0.25); ctx.lineTo(x + r * 0.6, y - r * 0.45); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - r * 0.6, y + r * 0.3); ctx.lineTo(x + r * 0.5, y + r * 0.15); ctx.stroke();

  ctx.strokeStyle = '#ff7a2a';
  ctx.lineWidth = 2.5 * s;
  ctx.lineCap = R;
  for (const [x1, y1, x2, y2] of [[-0.35, -0.55, 0.1, -0.72], [0.15, -0.7, 0.55, -0.5], [0.5, -0.35, 0.8, 0.05]]) {
    ctx.beginPath(); ctx.moveTo(x + x1 * r, y + y1 * r); ctx.lineTo(x + x2 * r, y + y2 * r); ctx.stroke();
  }

  ctx.strokeStyle = '#2a2a30';
  ctx.lineWidth = 8 * s;
  ctx.beginPath(); ctx.moveTo(x - r * 0.85, y + r * 0.1); ctx.lineTo(x - r * 0.85, y + r * 0.55); ctx.stroke();
  ctx.fillStyle = BR;
  ctx.beginPath(); ctx.arc(x - r * 0.85, y + r * 0.18, 2 * s, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * 0.85, y + r * 0.45, 2 * s, 0, TAU); ctx.fill();
}

function crescentBlade(ctx, x, y, angle, len, s) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const px = -dy, py = dx;
  ctx.fillStyle = '#b98a3e';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + dx * len * 0.6 + px * len * 0.65, y + dy * len * 0.6 + py * len * 0.65,
    x + dx * len + px * len * 0.12, y + dy * len + py * len * 0.12);
  ctx.quadraticCurveTo(x + dx * len * 0.55 - px * len * 0.08, y + dy * len * 0.55 - py * len * 0.08, x, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3210';
  ctx.lineWidth = 1.8;
  ctx.lineJoin = R;
  ctx.stroke();
  ctx.strokeStyle = '#f2d98c';
  ctx.lineWidth = 2 * s;
  ctx.lineCap = R;
  ctx.beginPath();
  ctx.moveTo(x + dx * len * 0.25 + px * len * 0.05, y + dy * len * 0.25 + py * len * 0.05);
  ctx.quadraticCurveTo(x + dx * len * 0.6 + px * len * 0.38, y + dy * len * 0.6 + py * len * 0.38,
    x + dx * len * 0.9 + px * len * 0.12, y + dy * len * 0.9 + py * len * 0.12);
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.0 * s;
  ctx.beginPath();
  ctx.moveTo(x + dx * len * 0.45 + px * len * 0.58, y + dy * len * 0.45 + py * len * 0.58);
  ctx.quadraticCurveTo(x + dx * len * 0.7 + px * len * 0.55, y + dy * len * 0.7 + py * len * 0.55,
    x + dx * len * 0.98 + px * len * 0.16, y + dy * len * 0.98 + py * len * 0.16);
  ctx.stroke();
}

function drawHead(ctx, fighter, head, headR, s, frame, c) {
  const id = fighter.def.id;
  if (id === TK) {

    ctx.beginPath();
    ctx.moveTo(head.x - headR * 0.95, head.y - headR * 0.55);
    ctx.quadraticCurveTo(head.x - headR * 1.05, head.y - headR * 1.0, head.x - headR * 0.2, head.y - headR * 1.02);
    ctx.quadraticCurveTo(head.x + headR * 0.55, head.y - headR * 1.0, head.x + headR * 0.72, head.y - headR * 0.62);
    ctx.lineTo(head.x + headR * 0.98, head.y - headR * 0.28);
    ctx.lineTo(head.x + headR * 1.08, head.y - headR * 0.02);
    ctx.lineTo(head.x + headR * 0.82, head.y + headR * 0.22);
    ctx.lineTo(head.x + headR * 0.78, head.y + headR * 0.5);
    ctx.lineTo(head.x + headR * 0.4, head.y + headR * 0.92);
    ctx.lineTo(head.x - headR * 0.55, head.y + headR * 0.92);
    ctx.quadraticCurveTo(head.x - headR * 0.95, head.y + headR * 0.6, head.x - headR * 0.95, head.y - headR * 0.55);
    ctx.closePath();
    ctx.fillStyle = c.skin;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5 * s;
    ctx.lineJoin = R;
    ctx.stroke();

    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.moveTo(head.x - headR * 0.95, head.y - headR * 0.4);
    ctx.quadraticCurveTo(head.x - headR * 1.05, head.y - headR * 1.0, head.x - headR * 0.1, head.y - headR * 1.05);
    ctx.quadraticCurveTo(head.x + headR * 0.6, head.y - headR * 1.0, head.x + headR * 0.75, head.y - headR * 0.55);
    ctx.lineTo(head.x + headR * 0.45, head.y - headR * 0.72);
    ctx.quadraticCurveTo(head.x, head.y - headR * 0.85, head.x - headR * 0.5, head.y - headR * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff8ea59';
    ctx.lineWidth = 2 * s;
    ctx.lineCap = R;
    ctx.beginPath();
    ctx.moveTo(head.x - headR * 0.7, head.y - headR * 0.75);
    ctx.quadraticCurveTo(head.x, head.y - headR * 1.0, head.x + headR * 0.55, head.y - headR * 0.7);
    ctx.stroke();

    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.moveTo(head.x + headR * 0.82, head.y + headR * 0.18);
    ctx.lineTo(head.x + headR * 0.78, head.y + headR * 0.5);
    ctx.lineTo(head.x + headR * 0.4, head.y + headR * 0.92);
    ctx.lineTo(head.x - headR * 0.55, head.y + headR * 0.92);
    ctx.lineTo(head.x - headR * 0.75, head.y + headR * 0.55);
    ctx.lineTo(head.x - headR * 0.45, head.y + headR * 0.42);
    ctx.lineTo(head.x - headR * 0.1, head.y + headR * 0.5);
    ctx.lineTo(head.x + headR * 0.35, head.y + headR * 0.42);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2 * s;
    ctx.lineCap = R;
    ctx.beginPath();
    ctx.moveTo(head.x + headR * 0.45, head.y + headR * 0.3);
    ctx.lineTo(head.x + headR * 0.78, head.y + headR * 0.26);
    ctx.stroke();
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(head.x + headR * 0.05, head.y - headR * 0.42);
    ctx.lineTo(head.x + headR * 0.62, head.y - headR * 0.28);
    ctx.stroke();
    ctx.fillStyle = '#fff8ea';
    ctx.beginPath();
    ctx.ellipse(head.x + headR * 0.36, head.y - headR * 0.14, 3.2 * s, 1.1 * s, -0.18, 0, TAU);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(head.x + headR * 0.44, head.y - headR * 0.14, 2.1 * s, 1.1 * s, -0.18, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#e9be9673';
    ctx.lineWidth = 0.9 * s;
    ctx.beginPath();
    ctx.moveTo(head.x + headR * 0.18, head.y - headR * 0.52);
    ctx.lineTo(head.x + headR * 0.5, head.y - headR * 0.18);
    ctx.stroke();
    if (fighter.state === HS) {
      ctx.fillStyle = '#5a2320';
      ctx.beginPath();
      ctx.ellipse(head.x + headR * 0.6, head.y + headR * 0.34, 3 * s, 2.2 * s, 0.15, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5 * s;
      ctx.stroke();
      ctx.strokeStyle = '#fff8ea';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(head.x + headR * 0.42, head.y + headR * 0.28);
      ctx.lineTo(head.x + headR * 0.78, head.y + headR * 0.26);
      ctx.stroke();
    }
    return;
  }
  ctx.beginPath();
  ctx.moveTo(head.x - headR * 0.92, head.y - headR * 0.5);
  ctx.quadraticCurveTo(head.x - headR * 1.02, head.y - headR * 1.0, head.x - headR * 0.25, head.y - headR * 1.04);
  ctx.quadraticCurveTo(head.x + headR * 0.45, head.y - headR * 1.02, head.x + headR * 0.72, head.y - headR * 0.6);
  ctx.quadraticCurveTo(head.x + headR * 0.92, head.y - headR * 0.3, head.x + headR * 0.98, head.y - headR * 0.05);
  ctx.quadraticCurveTo(head.x + headR * 0.86, head.y + headR * 0.18, head.x + headR * 0.72, head.y + headR * 0.36);
  ctx.quadraticCurveTo(head.x + headR * 0.45, head.y + headR * 0.82, head.x + headR * 0.05, head.y + headR * 0.9);
  ctx.quadraticCurveTo(head.x - headR * 0.4, head.y + headR * 0.9, head.x - headR * 0.62, head.y + headR * 0.62);
  ctx.quadraticCurveTo(head.x - headR * 0.95, head.y + headR * 0.55, head.x - headR * 0.92, head.y - headR * 0.5);
  ctx.closePath();
  ctx.fillStyle = c.skin;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2 * s;
  ctx.lineJoin = R;
  ctx.stroke();
  ctx.fillStyle = '#78462326';
  ctx.beginPath();
  ctx.moveTo(head.x + headR * 0.08, head.y + headR * 0.88);
  ctx.lineTo(head.x - headR * 0.5, head.y + headR * 0.9);
  ctx.lineTo(head.x - headR * 0.1, head.y + headR * 0.42);
  ctx.lineTo(head.x + headR * 0.52, head.y + headR * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffecc8d9';
  ctx.lineWidth = 2 * s;
  ctx.lineCap = R;
  ctx.beginPath();
  ctx.moveTo(head.x + headR * 0.1, head.y - headR * 0.95);
  ctx.quadraticCurveTo(head.x + headR * 0.6, head.y - headR * 0.85, head.x + headR * 0.78, head.y - headR * 0.5);
  ctx.stroke();
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.ellipse(head.x + headR * 0.42, head.y - headR * 0.18, 3.2 * s, 1.1 * s, -0.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(head.x + headR * 0.5, head.y - headR * 0.18, 2.1 * s, 1.1 * s, -0.12, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(head.x + headR * 0.18, head.y - headR * 0.42);
  ctx.lineTo(head.x + headR * 0.68, head.y - headR * 0.32);
  ctx.stroke();
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  ctx.moveTo(head.x + headR * 0.44, head.y + headR * 0.44);
  ctx.lineTo(head.x + headR * 0.64, head.y + headR * 0.44);
  ctx.stroke();
  if (id === MR) {
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.moveTo(head.x - headR * 0.92, head.y - headR * 0.4);
    ctx.quadraticCurveTo(head.x - headR * 1.02, head.y - headR * 1.0, head.x - headR * 0.2, head.y - headR * 1.04);
    ctx.quadraticCurveTo(head.x + headR * 0.4, head.y - headR * 1.0, head.x + headR * 0.62, head.y - headR * 0.62);
    ctx.lineTo(head.x + headR * 0.3, head.y - headR * 0.78);
    ctx.quadraticCurveTo(head.x - headR * 0.1, head.y - headR * 0.82, head.x - headR * 0.55, head.y - headR * 0.62);
    ctx.closePath();
    ctx.fill();
    disc(ctx, head.x - headR * 0.55, head.y - headR * 0.95, headR * 0.55, c.hair);
    ctx.strokeStyle = '#fff8ea80';
    ctx.lineWidth = 2 * s;
    ctx.lineCap = R;
    ctx.beginPath();
    ctx.arc(head.x - headR * 0.55, head.y - headR * 0.95, headR * 0.38, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 3.5 * s;
    ctx.beginPath();
    ctx.moveTo(head.x - headR, head.y - headR * 0.45);
    ctx.lineTo(head.x + headR * 0.80, head.y - headR * 0.45);
    ctx.stroke();
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(head.x - headR, head.y - 4);
    ctx.quadraticCurveTo(head.x - headR - 16, head.y + 2 + Math.sin(frame * 0.12) * 3, head.x - headR - 26, head.y + 10);
    ctx.stroke();
  } else {
    disc(ctx, head.x, head.y - headR * 1.05, headR * 0.42, c.hair);
    ctx.fillStyle = c.hair;
    ctx.beginPath();
    ctx.moveTo(head.x - headR * 0.9, head.y - headR * 0.35);
    ctx.quadraticCurveTo(head.x - headR, head.y - headR * 0.95, head.x - headR * 0.2, head.y - headR);
    ctx.quadraticCurveTo(head.x + headR * 0.35, head.y - headR * 0.98, head.x + headR * 0.55, head.y - headR * 0.6);
    ctx.lineTo(head.x + headR * 0.25, head.y - headR * 0.75);
    ctx.quadraticCurveTo(head.x - headR * 0.15, head.y - headR * 0.78, head.x - headR * 0.55, head.y - headR * 0.6);
    ctx.closePath();
    ctx.fill();
  }
}

function attackExtension(move, moveFrame) {
  const phase = movePhase(move, moveFrame);
  if (phase === 'startup') return -0.35 * (moveFrame / Math.max(1, move.startup));
  if (phase === 'active') return 0.3 + 0.7 * ((moveFrame - move.startup) / Math.max(1, move.active));
  if (phase === 'recovery') {
    const t = (moveFrame - move.startup - move.active) / Math.max(1, move.recovery);
    return 1 - t;
  }
  return 0;
}

function bulkOf(id) {
  return id === TK ? 1.5 : id === 'orin' ? 0.88 : 1;
}

function torsoPath(ctx, hip, chest, shW, waW, s) {
  const midY = (hip.y + chest.y) / 2;
  const topY = chest.y - 16 * s;
  const hipW = shW * 0.72;
  ctx.beginPath();
  ctx.moveTo(hip.x - hipW, hip.y + 4);
  ctx.quadraticCurveTo(hip.x - waW * 1.04, midY, chest.x - shW * 0.95, chest.y + 6);
  ctx.quadraticCurveTo(chest.x - shW * 1.04, chest.y - 10 * s, chest.x - shW * 0.55, topY);
  ctx.quadraticCurveTo(chest.x, topY + 2 * s, chest.x + shW * 0.55, topY);
  ctx.quadraticCurveTo(chest.x + shW * 1.04, chest.y - 10 * s, chest.x + shW * 0.95, chest.y + 6);
  ctx.quadraticCurveTo(hip.x + waW * 1.04, midY, hip.x + hipW, hip.y + 4);
  ctx.quadraticCurveTo(hip.x, hip.y + 10, hip.x - hipW, hip.y + 4);
  ctx.closePath();
}

function drawFallen(ctx, fighter, c, s, frame) {
  const y = -14 * s;
  const len = 150 * s;

  poly(ctx, [
    [-len / 2, y - 16 * s], [len / 2 - 14, y - 20 * s],
    [len / 2 - 4, y + 2], [-len / 2 - 6, y + 4],
  ], c.main, 3);
  disc(ctx, len / 2 - 4, y - 12, 14 * s, c.skin);
  ctx.fillStyle = c.hair;
  ctx.beginPath(); ctx.arc(len / 2 - 4, y - 16, 14 * s, Math.PI, TAU); ctx.fill();

  limbPoly(ctx, -len / 2, y, -len / 2 - 26, y - 2, 12 * s, 9 * s, c.dark, null);
  limbPoly(ctx, -len / 2, y, -len / 2 - 18, y + 6, 12 * s, 9 * s, c.dark, null);

  limbPoly(ctx, len / 4, y - 6, len / 4 + 30, y - 22, 11 * s, 9 * s, c.main, null);

  for (let i = 0; i < 3; i++) {
    const t = ((frame * 0.2 + i * 31) % 90) / 90;
    ctx.fillStyle = `rgba(216,201,168,${0.35 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(-len / 4 + i * 40 + Math.sin(t * 6 + i) * 5, y - 24 - t * 26, 5 + t * 7, 0, TAU);
    ctx.fill();
  }
}

function ribbonBand(ctx, x0, y0, x1, y1, x2, y2, x3, y3, w0, w1, fill, stroke = INK, lw = 2) {
  const N = 10, top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
    const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
    const dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2);
    const dy = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2);
    const len = H(dx, dy) || 1;
    const w = (w0 + (w1 - w0) * t) / 2;
    top.push([x - dy / len * w, y + dx / len * w]);
    bot.push([x + dy / len * w, y - dx / len * w]);
  }
  ctx.beginPath();
  ctx.moveTo(top[0][0], top[0][1]);
  for (const p of top) ctx.lineTo(p[0], p[1]);
  for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.lineJoin = R;
  ctx.stroke();
}

function tassel(ctx, x, y, dx, dy, s, frame) {
  const len = H(dx, dy) || 1;
  dx /= len; dy /= len;
  const px = -dy, py = dx;
  ctx.strokeStyle = '#b82924';
  ctx.lineCap = R;
  let cx = x, cy = y;
  const segs = [11, 10, 9];
  for (let i = 0; i < 3; i++) {
    const wob = Math.sin(frame * 0.15 + i * 0.9) * 3 * s;
    const nx = cx + dx * segs[i] * s + px * wob;
    const ny = cy + dy * segs[i] * s + py * wob;
    ctx.lineWidth = (3.5 - i * 0.6) * s;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(nx, ny); ctx.stroke();
    cx = nx; cy = ny;
  }
  ctx.fillStyle = BR;
  ctx.beginPath(); ctx.arc(x, y, 2.5 * s, 0, TAU); ctx.fill();
}

function drawRibbons(ctx, fighter, hip, chest, frame, c) {
  const wave = Math.sin(frame * 0.14) * 6;
  const wave2 = Math.sin(frame * 0.11 + 1.5) * 8;
  ctx.lineCap = R;
  if (fighter.def.id === MR) {
    const mv = fighter.move?.id;
    const st2 = fighter.state;
    let endX = -85, endY = 16, lift = -6, dip = 22;
    if (st2 === BS) { endX = -76; endY = 14; lift = -4; dip = 20; }
    else if (st2 === AT && mv === 'resonant-wave') { endX = -70; endY = 44; lift = 6; dip = 34; }
    else if (st2 === 'win') { endX = -96; endY = 8; lift = -12; dip = 18; }
    else if (st2 === AT && (mv === 'pike-thrust' || mv === 'jab-shaft')) { endX = -98; endY = -18; lift = -24; dip = -2; }
    const sx = chest.x - 8, sy = chest.y + 4;
    const thrust = st2 === AT && (mv === 'pike-thrust' || mv === 'jab-shaft');
    ribbonBand(ctx, sx, sy, sx - 30, sy + lift + wave, sx - 58, sy + dip + wave2, chest.x + endX, chest.y + endY + wave, 13, 3.5, '#e0b44c', '#7a5418', 1.2);
    ribbonBand(ctx, sx, sy + (thrust ? 6 : 8), sx - 22, sy + (thrust ? -2 : 14) + wave2, sx - 40, sy + (thrust ? 2 : 26) + wave, chest.x + endX * 0.55, chest.y + endY + (thrust ? 8 : 16) + wave2, 6, 2, '#b98a3e', '#7a5418', 1.2);
    ctx.strokeStyle = '#17151c40';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 2);
    ctx.quadraticCurveTo(sx - 12, sy + 6, sx - 22, sy + 4);
    ctx.stroke();
  } else if (fighter.def.id === 'orin') {
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 5;
    for (const [dy, ph] of [[-6, 0], [10, 2]]) {
      const w = Math.sin(frame * 0.16 + ph) * 7;
      ctx.beginPath();
      ctx.moveTo(chest.x - 8, chest.y + dy);
      ctx.quadraticCurveTo(chest.x - 40, chest.y + dy + 12 + w, chest.x - 70, chest.y + dy + 24 + w * 1.4);
      ctx.stroke();
    }
  }
}

function drawWeapon(ctx, fighter, frontHand, backHand, chest, hip, ext, poseType, frame, c, s, blockedW, guardX) {
  const id = fighter.def.id;
  ctx.save();
  if (id === MR) {

    if (fighter.state === 'win') {

      const px = 54;
      const topX = 80;
      const topY = -135 * s;
      pole(ctx, px, 0, topX, topY, 6 * s, WD);
      crescentBlade(ctx, topX, topY, -1.47 - 0.24, 20 * s, s);
      crescentBlade(ctx, topX, topY, -1.47 + 0.24, 20 * s, s);
      tassel(ctx, topX, topY, -0.15, 1, s, frame);
      {
        const gl = H(topX - px, topY);
        const gdx = (topX - px) / gl, gdy = topY / gl;
        const gpx = -gdy, gpy = gdx;
        for (const off of [-4, 0, 4]) {
          const fx = frontHand.x + gdx * off, fy = frontHand.y + gdy * off;
          ctx.strokeStyle = INK;
          ctx.lineWidth = 2.6 * s;
          ctx.lineCap = R;
          ctx.beginPath();
          ctx.moveTo(fx - gpx * 3.8 * s, fy - gpy * 3.8 * s);
          ctx.lineTo(fx + gpx * 3.8 * s, fy + gpy * 3.8 * s);
          ctx.stroke();
          ctx.strokeStyle = c.skin;
          ctx.lineWidth = 1.8 * s;
          ctx.beginPath();
          ctx.moveTo(fx - gpx * 3.8 * s, fy - gpy * 3.8 * s);
          ctx.lineTo(fx + gpx * 3.8 * s, fy + gpy * 3.8 * s);
          ctx.stroke();
        }
      }
      ctx.restore();
      return { x: topX, y: topY };
    }
    if (fighter.state === 'ko') {

      pole(ctx, frontHand.x - 92 * s, -8, frontHand.x + 46 * s, -12, 6 * s, WD);
      crescentBlade(ctx, frontHand.x + 46 * s, -12, -0.28, 24 * s, s);
      crescentBlade(ctx, frontHand.x + 46 * s, -12, 0.24, 24 * s, s);
      tassel(ctx, frontHand.x + 46 * s, -12, 0.3, 1, s, frame);
      ctx.restore();
      return { x: frontHand.x + 46 * s, y: -12 };
    }
    if (fighter.state === BS) {

      const gx1 = hip.x + 4, gy1 = hip.y - 12;
      const gx2 = hip.x + 86, gy2 = hip.y - 152;
      pole(ctx, gx1, gy1, gx2, gy2, 6 * s, WD);
      const gAng = Math.atan2(gy2 - gy1, gx2 - gx1);
      crescentBlade(ctx, gx2, gy2, gAng - 0.35, 30 * s, s);
      crescentBlade(ctx, gx2, gy2, gAng + 0.35, 30 * s, s);
      tassel(ctx, gx2, gy2, -0.32, 0.95, s, frame);
      ctx.restore();
      return { x: gx2, y: gy2 };
    }
    if (fighter.state === HS) {

      const gx1 = chest.x - 62 * s, gy1 = hip.y + 10 * s;
      const gx2 = chest.x + 32 * s, gy2 = chest.y - 12 * s;
      pole(ctx, gx1, gy1, gx2, gy2, 6 * s, WD);
      const gAng = Math.atan2(gy2 - gy1, gx2 - gx1);
      crescentBlade(ctx, gx2, gy2, gAng - 0.35, 30 * s, s);
      crescentBlade(ctx, gx2, gy2, gAng + 0.35, 30 * s, s);
      tassel(ctx, gx2, gy2, -0.32, 0.95, s, frame);
      ctx.restore();
      return { x: gx2, y: gy2 };
    }

    let angle = -0.5;
    let range = 150 * s;
    if (poseType === TH) { angle = -0.03; range = fighter.move ? fighter.move.range : 215; }
    else if (poseType === WV) { angle = -1.95; range = 90 * s; }
    else if (poseType === 'upper') { angle = -1.35; range = 150 * s; }
    else if (poseType === 'sweep') { angle = 0.12; range = fighter.move ? fighter.move.range : 190; }
    else if (fighter.state === CR) { angle = -0.28; range = 150 * s; }
    const midX = poseType === WV ? backHand.x : (frontHand.x + backHand.x) / 2;
    const midY = poseType === WV ? backHand.y : (frontHand.y + backHand.y) / 2;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let len = range * 0.78;
    if (poseType === TH && fighter.move) {

      len = Math.min(len, Math.max(30 * s, (fighter.move.range - midX) / Math.max(0.2, dx)));
    }
    if (blockedW && poseType === TH) {
      const tipLocal = (guardX - fighter.facing * 8 - fighter.x) * fighter.facing;
      len = Math.max(30 * s, Math.min(len, (tipLocal - midX) / Math.max(0.2, dx)));
    }
    const tipX = midX + dx * len;
    const tipY = midY + dy * len;
    const buttX = midX - dx * 46 * s;
    const buttY = midY - dy * 46 * s;
    pole(ctx, buttX, buttY, tipX, tipY, 6 * s, WD);

    const plen = Math.max(1, H(tipX - buttX, tipY - buttY));
    const px = -(tipY - buttY) / plen, py = (tipX - buttX) / plen;
    ctx.strokeStyle = '#5e4636';
    ctx.lineWidth = 7 * s;
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const wx = buttX + (tipX - buttX) * t, wy = buttY + (tipY - buttY) * t;
      ctx.beginPath(); ctx.moveTo(wx - px * 4 * s, wy - py * 4 * s); ctx.lineTo(wx + px * 4 * s, wy + py * 4 * s); ctx.stroke();
    }

    pole(ctx, tipX - dx * 12 * s, tipY - dy * 12 * s, tipX, tipY, 8 * s, BR);
    tassel(ctx, tipX - dx * 30 * s, tipY - dy * 30 * s, -dx * 0.7, -dy * 0.7 + 0.7, s, frame);

    const forkLen = poseType === WV ? 28 * s : poseType === TH ? 36 * s : 44 * s;
    const splay = poseType === TH ? 0.24 : 0.38;
    crescentBlade(ctx, tipX, tipY, angle - splay, forkLen, s);
    crescentBlade(ctx, tipX, tipY, angle + splay, forkLen, s);
    {
      const cx = tipX - dx * 10 * s, cy = tipY - dy * 10 * s;
      const px = -dy, py = dx;
      ctx.beginPath();
      ctx.moveTo(cx - dx * 7 * s + px * 4.5 * s, cy - dy * 7 * s + py * 4.5 * s);
      ctx.lineTo(cx + dx * 7 * s + px * 6 * s, cy + dy * 7 * s + py * 6 * s);
      ctx.lineTo(cx + dx * 7 * s - px * 6 * s, cy + dy * 7 * s - py * 6 * s);
      ctx.lineTo(cx - dx * 7 * s - px * 4.5 * s, cy - dy * 7 * s - py * 4.5 * s);
      ctx.closePath();
      ctx.fillStyle = '#8a6a2e';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5 * s;
      ctx.lineJoin = R;
      ctx.stroke();
      ctx.strokeStyle = '#f2d98c';
      ctx.lineWidth = 1.4 * s;
      ctx.lineCap = R;
      ctx.beginPath();
      ctx.moveTo(cx + dx * 5 * s + px * 5 * s, cy + dy * 5 * s + py * 5 * s);
      ctx.lineTo(cx + dx * 5 * s - px * 5 * s, cy + dy * 5 * s - py * 5 * s);
      ctx.stroke();
    }
    ctx.restore();
    return { x: tipX, y: tipY };
  }
  if (id === TK) {

    const gx = frontHand.x + 8 * s;
    const gy = frontHand.y;
    gauntlet(ctx, gx, gy, s);
    ctx.restore();
    return { x: gx + 22 * s, y: gy };
  }

  for (const [hx, hy, flip] of [[frontHand.x, frontHand.y, 1], [chest.x - 14 * s, chest.y + 14 * s, -1]]) {
    ctx.strokeStyle = '#e8e2d2';
    ctx.lineWidth = 6 * s;
    ctx.lineCap = R;
    ctx.beginPath();
    ctx.arc(hx + flip * 10 * s, hy, 20 * s, flip > 0 ? -0.6 : Math.PI - 0.6, flip > 0 ? 1.9 : Math.PI + 1.9);
    ctx.stroke();
    ctx.strokeStyle = '#6e4a2a';
    ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(hx - flip * 6 * s, hy + 6 * s); ctx.lineTo(hx + flip * 8 * s, hy + 16 * s); ctx.stroke();
  }
  ctx.restore();
  return { x: frontHand.x + 26 * s, y: frontHand.y };
}

const TAU = Math.PI * 2;
