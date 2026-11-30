

import { FLOOR_Y, PALETTE } from './config.js';
import { movePhase } from './fighters.js';


export function drawFighter(q, F, S, frame, ghost) {
  const D = F.def;
  const c = ghost ? { ...D.colors, main: '#2c5296', dark: '#162c56', light: '#5a7cc0', skin: '#8fa8d8', hair: '#3a5c9e', accent: '#6f93d4' } : D.colors;
  INK = ghost ? '#2c5296' : PALETTE.ink;
  const s = D.bodyH / 168;
  const bulk = bulkOf(D.id);
  const legLen = 76 * s;
  const torsoLen = 58 * s;
  const headR = 15 * s;

  let shW = (D.id === TK ? 30 : D.id === 'orin' ? 24 : 27) * s * bulk;
  let waW = shW * (D.id === TK ? 0.55 : D.id === MR ? 0.58 : 0.6);
  let hipW = shW * 0.72;

  const airH = M.max(0, FLOOR_Y - F.y);
  const shScale = ghost ? 0 : M.max(0.45, 1 - airH / 420);
  fs(q, `rgba(52,38,20,${0.38 * shScale})`);
  bp(q);
  el(q, F.x, FLOOR_Y + 10, 68 * shScale, 11 * shScale, 0, 0, TAU);
  fl(q);
  fs(q, `rgba(52,38,20,${0.22 * shScale})`);
  bp(q);
  el(q, F.x, FLOOR_Y + 10, 40 * shScale, 7 * shScale, 0, 0, TAU);
  fl(q);
  fs(q, `rgba(40,28,16,${0.18 * shScale})`);
  bp(q); el(q, F.x - 30 * shScale, FLOOR_Y + 16, 104 * shScale, 12 * shScale, 0, 0, TAU); fl(q);

  sv(q);
  tn(q, F.x, F.y);
  sc(q, F.facing, 1);

  let squash = 1;
  if (F.state === HS && F.stateFrame < 4) squash = 0.93;
  if (F.airborne && F.vy < -6) squash = 1.05;
  sc(q, 1, squash);

  const bob = M.sin(frame * 0.09 + (F === S.p2 ? 2 : 0)) * 2;
  const hipY = -legLen + (F.state === 'idle' ? bob * 0.4 : 0);
  const lean = F.state === 'walk' ? 6 : F.state === CR ? 12 : 2;

  let hip = { x: 0, y: hipY };
  let chest = { x: lean, y: hipY - torsoLen };
  let head = { x: lean + 4, y: hipY - torsoLen - headR - 8 };
  let frontFoot = { x: 18, y: 0 };
  let backFoot = { x: -24, y: 0 };
  let frontHand = { x: 26, y: hipY - torsoLen + 16 };
  let backHand = { x: 2, y: hipY - torsoLen + 2 };
  let weaponTip = null;

  const st = F.state;
  if (st === 'ko') { shW *= 0.62; waW *= 0.8; hipW = shW * 0.72; }
  if (st === 'walk') {
    const cyc = M.sin(frame * 0.35);
    frontFoot = { x: 14 + cyc * 16, y: -M.max(0, M.cos(frame * 0.35)) * 6 };
    backFoot = { x: -20 - cyc * 16, y: -M.max(0, -M.cos(frame * 0.35)) * 6 };
    hip = { x: 0, y: hipY - 3 };
  } else if (st === CR) {
    hip = { x: -4, y: hipY + 26 };
    chest = { x: lean + 10, y: hip.y - torsoLen * 0.8 };
    head = { x: lean + 14, y: chest.y - headR - 6 };
    frontFoot = { x: 22, y: 0 }; backFoot = { x: -18, y: 0 };
  } else if (st === 'jump' || F.airborne) {
    frontFoot = { x: 12, y: -26 }; backFoot = { x: -14, y: -34 };
    hip = { x: 0, y: hipY + 4 };
    chest = { x: lean - 2, y: hip.y - torsoLen };
    head = { x: lean, y: chest.y - headR - 8 };
    frontHand = { x: 30, y: chest.y - 6 }; backHand = { x: -4, y: chest.y - 2 };
  } else if (st === HS) {

    const rec = M.min(1, F.stateFrame / 3);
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
    drawFallen(q, F, c, s, frame);
    rs(q);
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
  if (st === AT && F.move) {
    poseType = POSE_TYPE[F.move.id] || TH;
    ext = attackExtension(F.move, F.moveFrame);
    const e = ext;
    const phase = movePhase(F.move, F.moveFrame);

    const foe = F === S.p1 ? S.p2 : S.p1;
    const blocked = foe.state === BS && F.hasHit;
    const guardLocal = blocked
      ? (foe.x + foe.facing * (foe.def.bodyW / 2 + 8) - F.facing * 28 * s - F.x) * F.facing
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

      frontHand = { x: M.min(24 + (F.move.range - 24) * e, guardLocal), y: chest.y + 4 };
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
  else if (st === HS) tilt = -0.31 * M.min(1, F.stateFrame / 3);
  else if (st === BS) tilt = -0.21;
  else if (st === CR) tilt = 0.15;
  else if (st === AT && poseType === TH) tilt = 0.28 * ext;
  else if (st === AT && poseType === WV) tilt = 0.14 * ext;
  else if (st === AT && poseType === 'slam') tilt = 0.2 * ext;
  else if (st === AT) tilt = 0.12 * ext;
  if (tilt) {
    const co = M.cos(tilt), si = M.sin(tilt);
    for (const p of [chest, head, frontHand, backHand]) {
      const dx = p.x - hip.x, dy = p.y - hip.y;
      p.x = hip.x + dx * co - dy * si;
      p.y = hip.y + dx * si + dy * co;
    }
  }

  const fH = frontHand, bH = backHand, fF = frontFoot, bF = backFoot, C = chest, P = hip;
  const thighW = 22 * s * bulk, shinW = 16 * s * bulk;
  const armW = 15 * s * bulk, foreW = 12 * s * bulk;

  const deep = st === AT || st === BS || st === CR;
  const bendF = (deep ? 20 : 14) * s, bendB = (deep ? 14 : 10) * s;
  const kneeF = { x: (P.x + fF.x) / 2 + bendF, y: (P.y + fF.y) / 2 };
  const kneeB = { x: (P.x + bF.x) / 2 - bendB, y: (P.y + bF.y) / 2 };
  if (st === 'ko') {
    kneeF.x = 34; kneeF.y = -28;
    kneeB.x = -36; kneeB.y = -6;
  }
  const elbowFor = (hx, hy, minB = 6 * s) => {
    const dx = hx - C.x, dy = hy - C.y;
    const len = H(dx, dy) || 1;
    const bend = M.max(minB, (1 - M.min(1, len / (62 * s))) * 16 * s + 3 * s);
    let px = -dy / len, py = dx / len;
    if (px * -0.45 + py * 0.89 < 0) { px = -px; py = -py; }
    return { x: (C.x + hx) / 2 + px * bend, y: (C.y + hy) / 2 + py * bend };
  };
  const slamRec = st === AT && F.move && POSE_TYPE[F.move.id] === 'slam'
    && movePhase(F.move, F.moveFrame) === 'recovery';
  const narrowArm = (st === 'ko' || slamRec) ? 0.8 : 1;
  const tarkGrounded = D.id === TK && (st === 'ko' || slamRec);
  const elbowB = elbowFor(bH.x, bH.y);
  let elbowF = elbowFor(fH.x, fH.y);
  if (st === 'ko') elbowF = elbowFor(fH.x, fH.y, 10 * s);
  else if (slamRec) elbowF = elbowFor(fH.x, fH.y, 18 * s);

  const armMain = D.id === TK ? c.skin : c.main;
  const armDark = ghost ? c.dark : D.id === TK ? '#a86f45' : D.id === MR ? '#0e1c38' : c.dark;
  const lg = gr(q, 0, P.y, 0, 0);
  lg.addColorStop(0, D.id === TK ? '#5c493d' : D.id === MR ? '#254682' : c.light); lg.addColorStop(1, D.id === TK ? '#34271f' : D.id === MR ? '#122347' : c.dark);
  const legMain = lg;
  const legDark = D.id === TK ? '#33261e' : c.dark;
  const legRim = D.id === TK ? '#7a5c48' : c.light;
  limbPoly(q, P.x, P.y, kneeB.x, kneeB.y, thighW, shinW * 0.9, legDark, null, 2.5 * s);
  limbPoly(q, kneeB.x, kneeB.y, bF.x, bF.y, shinW, shinW * 0.7, legDark, null, 2 * s);
  disc(q, kneeB.x, kneeB.y, shinW * 0.55, legDark, false);
  limbPoly(q, C.x, C.y, elbowB.x, elbowB.y, armW, foreW, armDark, null, 2 * s);

  drawRibbons(q, F, P, C, frame, c);

  const tg = gr(q, C.x + shW * 0.5, C.y - 14 * s, C.x - shW * 0.4, P.y + 6);
  tg.addColorStop(0, D.id === MR ? '#2c5296' : D.id === TK ? '#d4352e' : c.light);
  tg.addColorStop(1, D.id === MR ? '#162c56' : D.id === TK ? '#8a1d19' : c.dark);
  if (D.id === MR) {
    const hemY = P.y + 62 * s;
    const co = M.cos(tilt), si = M.sin(tilt);
    const rot = (px, py) => {
      const dx = px - P.x, dy = py - P.y;
      return [P.x + dx * co - dy * si, P.y + dx * si + dy * co];
    };
    const hemF = rot(P.x + waW * 1.55 + fF.x * 0.3, hemY);
    const hemB = rot(P.x - waW * 1.55, hemY);
    bp(q);
    const tl = rot(P.x - waW * 0.9, P.y - 8);
    const tr = rot(P.x + waW * 0.9, P.y - 8);
    mt(q, tl[0], tl[1]);
    lt(q, tr[0], tr[1]);
    qc(q, (tr[0] + hemF[0]) / 2 + 4, (tr[1] + hemF[1]) / 2 + 8, hemF[0], hemF[1]);
    qc(q, (hemF[0] + hemB[0]) / 2, (hemF[1] + hemB[1]) / 2 + 10, hemB[0], hemB[1]);
    cl(q);
    fs(q, tg);
    fl(q);
    ss(q, INK);
    wd(q, 3);
    lj(q, R);
    sk(q);
    sv(q);
    bp(q);
    mt(q, tl[0], tl[1]);
    lt(q, tr[0], tr[1]);
    qc(q, (tr[0] + hemF[0]) / 2 + 4, (tr[1] + hemF[1]) / 2 + 8, hemF[0], hemF[1]);
    qc(q, (hemF[0] + hemB[0]) / 2, (hemF[1] + hemB[1]) / 2 + 10, hemB[0], hemB[1]);
    cl(q);
    cp(q);
    fp(q, [rot(P.x + 2, P.y + 8), rot(P.x + 12, hemY - 6), rot(P.x - 2, hemY - 6)], c.dark, 0.35);
    fp(q, [rot(P.x + waW * 1.5, P.y + 2), rot(P.x + waW * 1.45, hemY - 4), rot(P.x - waW * 0.2, hemY - 2), rot(P.x - waW * 0.1, P.y + 10)], '#0e1a38', 0.45);
    fp(q, [rot(P.x + waW * 0.95, P.y + 4), rot(P.x + waW * 1.12, P.y + 10), rot(P.x + waW * 1.32, hemY - 6), rot(P.x + waW * 1.08, hemY - 4)], '#0e1a38', 0.4);
    fp(q, [rot(P.x + waW * 0.05, P.y + 6), rot(P.x + waW * 0.3, P.y + 12), rot(P.x + waW * 0.52, hemY - 6), rot(P.x + waW * 0.26, hemY - 4)], '#0e1a38', 0.35);
    fp(q, [rot(P.x - waW * 0.55, P.y + 6), rot(P.x - waW * 0.32, P.y + 12), rot(P.x - waW * 0.72, hemY - 6), rot(P.x - waW * 0.92, hemY - 4)], '#0e1a38', 0.35);
    fp(q, [rot(P.x - waW * 1.5, hemY - 12), rot(P.x + waW * 1.5 + fF.x * 0.3, hemY - 12), rot(P.x + waW * 1.55 + fF.x * 0.3, hemY - 4), rot(P.x - waW * 1.55, hemY - 4)], '#2c5296', 0.5);
    ga(q, 1);
    rs(q);
    const cr1 = rot(P.x + waW * 0.5, P.y + 6), cr2 = rot(P.x + waW * 0.62, P.y + 30 * s), cr3 = rot(P.x + waW * 0.72, hemY - 8);
    ss(q, '#17151c40');
    wd(q, 2 * s);
    bp(q);
    mt(q, cr1[0], cr1[1]);
    qc(q, cr2[0], cr2[1], cr3[0], cr3[1]);
    sk(q);

    const slitTop = rot(P.x + 2, P.y + 6);
    const slitBot = rot(P.x + 6, hemY - 4);
    ss(q, INK);
    wd(q, 2);
    bp(q);
    mt(q, slitTop[0], slitTop[1]);
    lt(q, slitBot[0], slitBot[1]);
    sk(q);
    ss(q, c.accent);
    wd(q, 3 * s);
    bp(q);
    mt(q, rot(P.x - waW * 1.5, hemY - 3)[0], rot(P.x - waW * 1.5, hemY - 3)[1]);
    lt(q, rot(P.x + waW * 1.55 + fF.x * 0.3, hemY - 3)[0], rot(P.x + waW * 1.55 + fF.x * 0.3, hemY - 3)[1]);
    sk(q);
  }

  torsoPath(q, P, C, shW, waW, s);
  fs(q, tg);
  fl(q);
  ss(q, INK);
  wd(q, 3);
  lj(q, R);
  sk(q);
  sv(q);
  cp(q);
  for (let i = 0; i < 9; i++) { const u = hs(i * 7 + (D.id === TK ? 11 : 3)), v = hs(i * 13 + 5); fs(q, u < 0.5 ? '#ffe9a8' : '#17151c'); ga(q, 0.12 + u * 0.1); bp(q); el(q, C.x - shW + u * shW * 2, C.y - 14 * s + v * 58 * s, 4 + u * 6, 2 + v * 2.5, u * 1.4, 0, TAU); fl(q); }
  ga(q, 1);
  rs(q);
  if (D.id === MR && !ghost && S.hitstop > 0 && S.lastHit && S.lastHit.kind === 'block') fp(q, [[C.x - shW * 0.2, C.y - 14 * s], [C.x + shW * 0.6, C.y - 12 * s], [C.x + shW * 0.5, P.y - 4], [C.x - shW * 0.1, P.y - 2]], '#9adcff', 0.14);
  if (!ghost && S.hitstop > 0 && S.lastHit && S.lastHit.kind === 'block') {
    ss(q, '#9adcff66');
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    mt(q, P.x + waW * 0.9, P.y);
    qc(q, C.x + shW * 0.95, C.y, C.x + shW * 0.7, C.y - 12 * s);
    sk(q);
    ss(q, '#8cb2ff59');
    bp(q);
    mt(q, P.x - waW * 0.9, P.y);
    qc(q, C.x - shW * 0.95, C.y, C.x - shW * 0.7, C.y - 12 * s);
    sk(q);
  }
  if (!ghost && S.hitstop > 0 && S.lastHit && S.lastHit.kind !== 'block') {
    if (D.id === MR) fp(q, [[C.x - shW * 0.2, C.y - 14 * s], [C.x + shW * 0.6, C.y - 12 * s], [C.x + shW * 0.5, P.y - 4], [C.x - shW * 0.1, P.y - 2]], '#ffd98a', 0.26);
    ss(q, '#ff7a2a66');
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    mt(q, P.x + waW * 0.9, P.y);
    qc(q, C.x + shW * 0.95, C.y, C.x + shW * 0.7, C.y - 12 * s);
    sk(q);
    ss(q, '#8cb2ff59');
    bp(q);
    mt(q, P.x - waW * 0.9, P.y);
    qc(q, C.x - shW * 0.95, C.y, C.x - shW * 0.7, C.y - 12 * s);
    sk(q);
    fp(q, [[P.x + waW * 0.92, P.y], [C.x + shW * 0.97, C.y], [C.x + shW * 0.72, C.y - 12 * s], [C.x + shW * 0.5, C.y - 12 * s], [P.x + waW * 0.7, P.y - 2]], '#ff7a2a', 0.2);
    fp(q, [[P.x - waW * 0.92, P.y], [C.x - shW * 0.97, C.y], [C.x - shW * 0.72, C.y - 12 * s], [C.x - shW * 0.5, C.y - 12 * s], [P.x - waW * 0.7, P.y - 2]], '#8cb2ff', 0.14);
  }
  if (D.id === MR && !ghost && st === 'win') {
    ss(q, '#ffca6a80');
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    mt(q, P.x + waW * 0.9, P.y);
    qc(q, C.x + shW * 0.95, C.y, C.x + shW * 0.7, C.y - 12 * s);
    sk(q);
    fp(q, [[C.x - shW * 0.2, C.y - 14 * s], [C.x + shW * 0.6, C.y - 12 * s], [C.x + shW * 0.5, P.y - 4], [C.x - shW * 0.1, P.y - 2]], '#ffd98a', 0.18);
  }
  fp(q, [
    [C.x - shW * 0.55, C.y - 12 * s], [C.x + shW * 0.55, C.y - 12 * s],
    [C.x + shW * 0.42, C.y + 2], [C.x - shW * 0.42, C.y + 2],
  ], c.light, 0.4);
  ss(q, '#17151c59');
  wd(q, 1.2 * s);
  lc(q, R);
  bp(q);
  mt(q, C.x - shW * 0.18, C.y - 6 * s);
  qc(q, C.x - shW * 0.1, C.y + 14 * s, C.x - shW * 0.22, C.y + 26 * s);
  sk(q);
  bp(q);
  mt(q, C.x + shW * 0.2, C.y - 6 * s);
  qc(q, C.x + shW * 0.12, C.y + 14 * s, C.x + shW * 0.24, C.y + 26 * s);
  sk(q);
  bp(q);
  mt(q, C.x - shW * 0.42, C.y - 6 * s);
  qc(q, C.x - shW * 0.36, C.y + 14 * s, C.x - shW * 0.46, C.y + 26 * s);
  sk(q);
  if (D.id === TK) {
    fp(q, [[C.x - shW * 0.45, C.y - 10 * s], [C.x + shW * 0.45, C.y - 10 * s], [C.x + shW * 0.3, C.y + 6 * s], [C.x - shW * 0.3, C.y + 6 * s]], '#ffd9a8', 0.22);
    fp(q, [[C.x - shW * 0.3, C.y + 10 * s], [C.x + shW * 0.3, C.y + 10 * s], [C.x + shW * 0.2, P.y - 6], [C.x - shW * 0.2, P.y - 6]], '#1c1410', 0.3);
  } else {
    if (S.lastHit?.kind !== 'block') fp(q, [[C.x - shW * 0.4, C.y - 8 * s], [C.x + shW * 0.4, C.y - 8 * s], [C.x + shW * 0.28, C.y + 8 * s], [C.x - shW * 0.28, C.y + 8 * s]], '#ffe9a8', 0.2);
    fp(q, [[C.x - shW * 0.35, C.y + 12 * s], [C.x + shW * 0.35, C.y + 12 * s], [C.x + shW * 0.22, P.y - 4], [C.x - shW * 0.22, P.y - 4]], '#0e1a38', 0.28);
  }
  if (D.id === MR) {
    ss(q, '#fff8ea8c');
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    mt(q, C.x - shW * 0.5, C.y - 13 * s);
    qc(q, C.x, C.y - 15 * s, C.x + shW * 0.5, C.y - 13 * s);
    sk(q);
    ss(q, '#17151c59');
    wd(q, 1.6 * s);
    bp(q);
    mt(q, C.x - shW * 0.3, C.y - 13 * s);
    lt(q, C.x, C.y + 8 * s);
    sk(q);
  }
  if (D.id === TK) {

    poly(q, [
      [C.x - shW * 0.34, C.y - 14 * s],
      [C.x + shW * 0.34, C.y - 14 * s],
      [C.x, C.y + 16 * s],
    ], c.skin, 2);
    ss(q, c.dark);
    wd(q, 2.5 * s);
    lc(q, R);
    bp(q); mt(q, C.x - shW * 0.55, C.y - 2); qc(q, C.x - shW * 0.3, C.y + 8, C.x - shW * 0.05, C.y + 2); sk(q);
    bp(q); mt(q, C.x + shW * 0.55, C.y - 2); qc(q, C.x + shW * 0.3, C.y + 8, C.x + shW * 0.05, C.y + 2); sk(q);
  } else {

    poly(q, [
      [C.x - shW * 0.3, C.y - 13 * s],
      [C.x + shW * 0.3, C.y - 13 * s],
      [C.x, C.y + 8 * s],
    ], c.skin, 2);
  }


  fp(q, [
    [P.x - waW, P.y + 2], [C.x - shW, C.y],
    [C.x - shW * 0.55, C.y - 12 * s], [C.x - shW * 0.35, C.y - 12 * s],
    [C.x - shW * 0.6, C.y + 2], [P.x - waW * 0.55, P.y + 2],
  ], c.dark, 0.5);
  if (D.id === TK) {
    fp(q, [[C.x - shW * 0.5, C.y - 10 * s], [C.x + shW * 0.55, C.y - 12 * s], [C.x + shW * 0.4, C.y + 14 * s], [C.x - shW * 0.45, C.y + 12 * s]], '#1c1410', 0.5);
    fp(q, [[P.x - waW * 0.9, P.y - 22], [P.x + waW * 0.9, P.y - 22], [P.x + waW * 0.6, P.y - 2], [P.x - waW * 0.6, P.y - 2]], '#241a12', 0.45);
  }

  if (D.id === TK) {
    fp(q, [
      [P.x - waW * 0.95, P.y - 24], [P.x + waW * 0.95, P.y - 24],
      [P.x + waW * 0.9, P.y - 6], [P.x - waW * 0.9, P.y - 6],
    ], '#2e2a28', 0.85);
    ss(q, '#3a2a1e');
    wd(q, 10 * s);
    lc(q, R);
    bp(q);
    mt(q, C.x - shW * 0.62, C.y - 8 * s);
    lt(q, P.x + waW * 0.5, P.y - 8);
    sk(q);
    fs(q, BR);
    rt(q, (C.x + P.x) / 2 - 4 * s, (C.y + P.y) / 2 - 12, 8 * s, 8 * s);
    ss(q, '#6e130fa6');
    wd(q, 4 * s);
    bp(q);
    mt(q, C.x - shW * 0.5, C.y - 12 * s);
    qc(q, C.x - shW * 0.95, C.y + 2, C.x - shW * 0.7, C.y + 16 * s);
    sk(q);
    ss(q, '#3a2a1e');
    wd(q, 2 * s);
    bp(q);
    mt(q, C.x - shW * 0.5, C.y - 8 * s);
    qc(q, C.x - shW * 0.2, C.y + 4, C.x + shW * 0.1, C.y + 10);
    sk(q);

    poly(q, [
      [P.x - hipW * 0.98, P.y - 10], [P.x + hipW * 0.98, P.y - 10],
      [P.x + hipW * 0.94, P.y + 3], [P.x - hipW * 0.94, P.y + 3],
    ], '#2b2118', 2);
    fs(q, BR);
    rt(q, P.x - 7 * s, P.y - 9, 14 * s, 11);
    fs(q, '#1e1a3659'); rt(q, P.x - hipW * 0.94, P.y + 5, hipW * 1.88, 3 * s);
  } else {
    ss(q, c.sash);
    wd(q, 5 * s);
    bp(q);
    mt(q, P.x - hipW + 2, P.y - 12);
    qc(q, P.x, P.y - 14, P.x + hipW - 2, P.y - 2);
    sk(q);
    ss(q, c.accent);
    wd(q, 4 * s);
    bp(q);
    mt(q, P.x - hipW, P.y - 2);
    lt(q, P.x + hipW, P.y - 2);
    sk(q);
    fs(q, '#1e1a3659'); rt(q, P.x - hipW, P.y + 3, hipW * 2, 3 * s);
  }

  if (D.id === TK) {

    bp(q);
    mt(q, C.x + shW * 0.22, C.y - 14 * s);
    qc(q, C.x + shW * 0.55, C.y - 24 * s, C.x + shW * 0.72, C.y - 8 * s);
    qc(q, C.x + shW * 0.74, C.y + 4 * s, C.x + shW * 0.55, C.y + 8 * s);
    qc(q, C.x + shW * 0.4, C.y - 2 * s, C.x + shW * 0.22, C.y - 14 * s);
    cl(q);
    fs(q, '#4a4a52');
    fl(q);
    ss(q, INK);
    wd(q, 3);
    sk(q);
    ss(q, BR);
    wd(q, 2.5 * s);
    lc(q, R);
    bp(q);
    mt(q, C.x + shW * 0.3, C.y - 14 * s);
    qc(q, C.x + shW * 0.55, C.y - 21 * s, C.x + shW * 0.68, C.y - 8 * s);
    sk(q);
    fs(q, BR);
    bp(q); ar(q, C.x + shW * 0.45, C.y - 14 * s, 2.4 * s, 0, TAU); fl(q);
    bp(q); ar(q, C.x + shW * 0.62, C.y - 4 * s, 2.4 * s, 0, TAU); fl(q);
    ss(q, '#ffffff8c');
    wd(q, 2 * s);
    bp(q);
    mt(q, C.x + shW * 0.3, C.y - 12 * s);
    qc(q, C.x + shW * 0.5, C.y - 20 * s, C.x + shW * 0.66, C.y - 10 * s);
    sk(q);

    ss(q, '#3a3a40');
    wd(q, 9 * s);
    lc(q, R);
    bp(q);
    mt(q, C.x - shW * 0.55, C.y - 9 * s);
    qc(q, C.x, C.y - 2 * s, C.x + shW * 0.55, C.y - 9 * s);
    sk(q);
    fs(q, '#ff7a2a');
    bp(q); ar(q, C.x - shW * 0.5, C.y - 9 * s, 2.6 * s, 0, TAU); fl(q);
    bp(q); ar(q, C.x + shW * 0.5, C.y - 9 * s, 2.6 * s, 0, TAU); fl(q);
  }

  drawHead(q, F, head, headR, s, frame, c);

  limbPoly(q, P.x, P.y, kneeF.x, kneeF.y, thighW, shinW * 0.9, legMain, legRim, -2.5 * s);
  limbPoly(q, kneeF.x, kneeF.y, fF.x, fF.y, shinW, shinW * 0.7, legMain, legRim, -2 * s);
  disc(q, kneeF.x, kneeF.y, shinW * 0.55, legMain, false);
  vp(q, P.x, P.y, kneeF.x, kneeF.y, thighW * 0.45, shinW * 0.4, D.id === TK ? '#ffd9a8' : '#ffe9a8', 0.25);
  vp(q, kneeF.x, kneeF.y, fF.x, fF.y, -shinW * 0.4, -shinW * 0.35, D.id === TK ? '#1c1410' : '#0e1a38', 0.3);
  if (D.id === TK) {
    ss(q, '#17151c47');
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    mt(q, kneeF.x - 7 * s, kneeF.y - 4 * s);
    qc(q, kneeF.x, kneeF.y + 3 * s, kneeF.x + 7 * s, kneeF.y - 3 * s);
    sk(q);
    bp(q);
    mt(q, (P.x + kneeF.x) / 2 - 4 * s, (P.y + kneeF.y) / 2 - 6 * s);
    qc(q, (P.x + kneeF.x) / 2 + 2 * s, (P.y + kneeF.y) / 2, (P.x + kneeF.x) / 2 + 5 * s, (P.y + kneeF.y) / 2 + 7 * s);
    sk(q);
  }

  boot(q, fF.x, fF.y, s, c);
  boot(q, bF.x, bF.y, s, c);
  limbPoly(q, elbowB.x, elbowB.y, bH.x, bH.y, foreW, foreW * 0.8, armDark, null, 2 * s);
  disc(q, elbowB.x, elbowB.y, foreW * (st === 'win' && D.id === MR ? 0.75 : 0.55), armDark, false);
  if (D.id === TK) {
    const vmX = (elbowB.x + bH.x) / 2, vmY = (elbowB.y + bH.y) / 2;
    const vmA = M.atan2(bH.y - elbowB.y, bH.x - elbowB.x);
    const vmDx = M.cos(vmA), vmDy = M.sin(vmA);
    pole(q, vmX - vmDx * 5 * s, vmY - vmDy * 5 * s, vmX + vmDx * 5 * s, vmY + vmDy * 5 * s, 11 * s, '#4a4a52');
    ss(q, '#f2a93b');
    wd(q, 2 * s);
    bp(q); mt(q, vmX - vmDx * 3 * s, vmY - vmDy * 3 * s); lt(q, vmX + vmDx * 3 * s, vmY + vmDy * 3 * s); sk(q);
  }
  limbPoly(q, C.x, C.y, elbowF.x, elbowF.y, (D.id === TK ? armW * 1.25 : armW) * narrowArm * (tarkGrounded ? 0.85 : 1), foreW * narrowArm, armMain, c.light, -2.5 * s);
  const fdx = fH.x - elbowF.x, fdy = fH.y - elbowF.y;
  const flen = H(fdx, fdy) || 1;
  const fnx = -fdy / flen, fny = fdx / flen;
  const fmx = (elbowF.x + fH.x) / 2 - C.x;
  const fmy = (elbowF.y + fH.y) / 2 - C.y;
  const foreBow = ((fnx * fmx + fny * fmy) > 0 ? 1 : -1) * (tarkGrounded ? 4 : 2) * s;
  limbPoly(q, elbowF.x, elbowF.y, fH.x, fH.y, foreW * narrowArm, foreW * 0.8 * narrowArm, armMain, c.light, foreBow);
  vp(q, C.x, C.y, elbowF.x, elbowF.y, armW * 0.4, foreW * 0.35, D.id === TK ? '#ffd9a8' : '#ffe9a8', 0.22);
  disc(q, elbowF.x, elbowF.y, foreW * 0.55 * narrowArm, armMain, false);
  if (tarkGrounded) {
    const capX = C.x + 8, capY = C.y + 10;
    const a0 = M.atan2(elbowF.y - capY, elbowF.x - capX);
    const ux = M.cos(a0), uy = M.sin(a0);
    const nx = -uy, ny = ux;
    const sL = 20 * s, sW = 12 * s;
    bp(q);
    mt(q, capX - ux * 6 * s + nx * sW * 0.55, capY - uy * 6 * s + ny * sW * 0.55);
    qc(q, capX + ux * sL * 0.5 + nx * sW, capY + uy * sL * 0.5 + ny * sW,
      capX + ux * sL, capY + uy * sL + ny * sW * 0.25);
    qc(q, capX + ux * sL * 0.5 - nx * sW * 0.6, capY + uy * sL * 0.5 - ny * sW * 0.6,
      capX - ux * 6 * s - nx * sW * 0.55, capY - uy * 6 * s - ny * sW * 0.55);
    cl(q);
    fs(q, c.main);
    fl(q);
    ss(q, INK);
    wd(q, 2 * s);
    lj(q, R);
    sk(q);
    ss(q, c.dark);
    wd(q, 1.5 * s);
    lc(q, R);
    bp(q);
    mt(q, capX + ux * 2 * s, capY + uy * 2 * s);
    qc(q, capX + ux * sL * 0.5, capY + uy * sL * 0.5, capX + ux * (sL - 4 * s), capY + uy * (sL - 4 * s));
    sk(q);
    ss(q, armDark);
    wd(q, 2.5 * s);
    bp(q);
    const mdx = fH.x - elbowF.x, mdy = fH.y - elbowF.y;
    const mlen = H(mdx, mdy) || 1;
    let mnx = -mdy / mlen, mny = mdx / mlen;
    if ((C.x - elbowF.x) * mnx + (C.y - elbowF.y) * mny < 0) { mnx = -mnx; mny = -mny; }
    mt(q, elbowF.x + mnx * foreW * 0.3, elbowF.y + mny * foreW * 0.3);
    qc(q, 
      (elbowF.x + fH.x) / 2 + mnx * foreW * 0.42,
      (elbowF.y + fH.y) / 2 + mny * foreW * 0.42,
      fH.x + mnx * foreW * 0.3, fH.y + mny * foreW * 0.3);
    sk(q);
  }

  if (D.id === MR) {
    const fdx = fH.x - elbowF.x, fdy = fH.y - elbowF.y;
    const flen = H(fdx, fdy) || 1;
    let fnx = -fdy / flen, fny = fdx / flen;
    if ((C.x - elbowF.x) * fnx + (C.y - elbowF.y) * fny < 0) { fnx = -fnx; fny = -fny; }
    ss(q, c.dark);
    wd(q, 2.5 * s);
    lc(q, R);
    bp(q);
    mt(q, elbowF.x + fnx * foreW * 0.3, elbowF.y + fny * foreW * 0.3);
    lt(q, fH.x + fnx * foreW * 0.3, fH.y + fny * foreW * 0.3);
    sk(q);
    const dx2 = elbowF.x - C.x, dy2 = elbowF.y - C.y, dl = H(dx2, dy2) || 1;
    let nx2 = -dy2 / dl, ny2 = dx2 / dl;
    if (ny2 > 0) { nx2 = -nx2; ny2 = -ny2; }
    if (!ghost) {
      ss(q, '#8cb2ff59'); wd(q, 1.4 * s);
      bp(q);
      mt(q, C.x + nx2 * foreW * 0.32, C.y + ny2 * foreW * 0.32);
      qc(q, elbowF.x + nx2 * foreW * 0.32, elbowF.y + ny2 * foreW * 0.32, fH.x - fnx * foreW * 0.32, fH.y - fny * foreW * 0.32);
      sk(q);
    }
    ss(q, c.accent);
    wd(q, 4 * s);
    bp(q);
    mt(q, fH.x - 6 * s, fH.y - 6 * s);
    lt(q, fH.x + 6 * s, fH.y + 2 * s);
    sk(q);
  }

  if (D.id === TK) {
    fist(q, bH.x, bH.y, 6.5 * s, c.skin);
  } else {
    fist(q, fH.x, fH.y, 7 * s, c.skin);
    fist(q, bH.x, bH.y, 6.5 * s, c.skin);
  }

  if (st === AT && poseType === WV && D.id === MR) {
    sv(q);
    tn(q, fH.x + 8 * s, fH.y - 4);
    fs(q, '#ffe9a8');
    bp(q);
    mt(q, 0, -8); lt(q, 2.5, -2.5); lt(q, 8, 0); lt(q, 2.5, 2.5);
    lt(q, 0, 8); lt(q, -2.5, 2.5); lt(q, -8, 0); lt(q, -2.5, -2.5);
    cl(q);
    fl(q);
    fs(q, '#fff');
    bp(q); ar(q, 0, 0, 2.5, 0, TAU); fl(q);
    rs(q);
  }

  const foeW = F === S.p1 ? S.p2 : S.p1;
  const blockedW = foeW.state === BS && F.hasHit;
  const guardX = foeW.x + foeW.facing * (foeW.def.bodyW / 2 + 8);
  weaponTip = drawWeapon(q, F, fH, bH, C, P, ext, poseType, frame, c, s, blockedW, guardX);

  if (st === AT && F.move && movePhase(F.move, F.moveFrame) === 'active') {
    const midX = (fH.x + weaponTip.x) / 2;
    const midY = (fH.y + weaponTip.y) / 2;
    const radius = M.max(60, H(weaponTip.x - fH.x, weaponTip.y - fH.y) / 2 + 20);
    const trail = D.id === TK ? '255,122,42' : D.id === 'orin' ? '74,168,126' : '255,217,122';
    const arc = gr(q, midX - radius, midY - radius, midX + radius, midY + radius);
    arc.addColorStop(0, `rgba(${trail},0)`);
    arc.addColorStop(0.7, `rgba(${trail},0.55)`);
    arc.addColorStop(1, '#ffffffcc');
    ss(q, arc);
    wd(q, 10);
    lc(q, R);
    bp(q);
    ar(q, midX, midY, radius, -1.1, 0.5);
    sk(q);
    if (D.id === MR && poseType === TH) {
      const dx = weaponTip.x - fH.x, dy = weaponTip.y - fH.y, L = H(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, bx = weaponTip.x - ux * L * 0.34, by = weaponTip.y - uy * L * 0.34, cg = gr(q, bx, by, weaponTip.x, weaponTip.y);
      cg.addColorStop(0, '#f2b23400'); cg.addColorStop(1, '#f2b23459'); fs(q, cg);
      bp(q); mt(q, weaponTip.x, weaponTip.y); lt(q, bx + px * 11 * s, by + py * 11 * s); lt(q, bx - px * 11 * s, by - py * 11 * s); cl(q); fl(q);
    }
  }

  if (st === 'ko' && D.id === TK) {
    for (let i = 0; i < 4; i++) {
      const t = ((frame * 0.4 + i * 37) % 100) / 100;
      fs(q, `rgba(255,${140 + (i % 3) * 30},42,${0.8 * (1 - t)})`);
      bp(q);
      ar(q, fH.x + 10 * s + M.sin(t * 7 + i) * 5, fH.y - 8 - t * 46, 2.5 + t * 2, 0, TAU);
      fl(q);
    }
  }

  rs(q);
}

const R='round',TK='tark',MR='mara',AT='attack',TH='thrust',WV='wave',BS='blockstun',HS='hitstun',CR='crouch',H=Math.hypot,M=Math;
const POSE_TYPE = {
  'jab-shaft': TH, 'pike-thrust': TH, 'low-sweep': 'sweep',
  'bell-arc': 'upper', 'resonant-wave': WV, 'pivot-throw': 'grab',
  'forge-hook': 'hook', 'molten-haymaker': 'haymaker', 'cinder-slam': 'slam',
  'kiln-leap': 'leap', 'furnace-crusher': 'crusher', 'clinch-toss': 'grab',
  'sickle-flick': 'slash', 'twin-crescent': 'slash', 'ankle-sickle': 'sweep',
  'dive-slash': 'dive', 'glaze-dash': 'dash', 'ribbon-toss': 'grab',
};

let INK=PALETTE.ink,BR='#c9a24b',WD='#7a5a34';
const bp=q=>q.beginPath(),cl=q=>q.closePath(),mt=(q,a,b)=>q.moveTo(a,b),lt=(q,a,b)=>q.lineTo(a,b),qc=(q,a,b,c,d,e,f)=>q.quadraticCurveTo(a,b,c,d,e,f),sk=q=>q.stroke(),fl=q=>q.fill(),fs=(q,v)=>{q.fillStyle=v;},ss=(q,v)=>{q.strokeStyle=v;},wd=(q,v)=>{q.lineWidth=v;},lc=(q,v)=>{q.lineCap=v;},lj=(q,v)=>{q.lineJoin=v;},ga=(q,v)=>{q.globalAlpha=v;},ar=(q,a,b,c,d,e)=>q.arc(a,b,c,d,e),el=(q,a,b,c,d,e,f,g)=>q.ellipse(a,b,c,d,e,f,g),sv=q=>q.save(),rs=q=>q.restore(),rt=(q,a,b,c,d)=>q.fillRect(a,b,c,d),gr=(q,a,b,c,d)=>q.createLinearGradient(a,b,c,d),cp=q=>q.clip(),tn=(q,a,b)=>q.translate(a,b),sc=(q,a,b)=>q.scale(a,b);
function vp(q, ax, ay, bx, by, w1, w2, fill, al) { const dx = bx - ax, dy = by - ay, L = H(dx, dy) || 1, nx = -dy / L, ny = dx / L, sg = nx < 0 ? -1 : 1; fp(q, [[ax + nx * w1 * sg, ay + ny * w1 * sg], [bx + nx * w2 * sg, by + ny * w2 * sg], [bx, by], [ax, ay]], fill, al); }
function poly(q, pts, fill, lw = 3) {
  bp(q);
  mt(q, pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) lt(q, pts[i][0], pts[i][1]);
  cl(q);
  fs(q, fill);
  fl(q);
  ss(q, INK);
  wd(q, lw);
  lj(q, R);
  sk(q);
}

function hs(n) { const s = M.sin(n * 127.1 + 311.7) * 43758.5453; return s - M.floor(s); }
function fp(q, pts, fill, alpha = 1) {
  sv(q);
  ga(q, alpha);
  bp(q);
  mt(q, pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) lt(q, pts[i][0], pts[i][1]);
  cl(q);
  fs(q, fill);
  fl(q);
  rs(q);
}

function pole(q, x1, y1, x2, y2, w, color) {
  ss(q, INK);
  wd(q, w + 4);
  lc(q, R);
  bp(q); mt(q, x1, y1); lt(q, x2, y2); sk(q);
  ss(q, color);
  wd(q, w);
  bp(q); mt(q, x1, y1); lt(q, x2, y2); sk(q);
}

function limbPoly(q, x1, y1, x2, y2, w1, w2, fill, rim, bow = 0) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = H(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const a = [x1 + nx * w1 / 2, y1 + ny * w1 / 2];
  const b = [x2 + nx * w2 / 2, y2 + ny * w2 / 2];
  const c = [x2 - nx * w2 / 2, y2 - ny * w2 / 2];
  const d = [x1 - nx * w1 / 2, y1 - ny * w1 / 2];
  const edge = (p, w, sgn) => {
    if (bow * sgn > 0) {
      const mx = (p[0] + w[0]) / 2 + nx * 2 * bow;
      const my = (p[1] + w[1]) / 2 + ny * 2 * bow;
      qc(q, mx, my, w[0], w[1]);
    } else lt(q, w[0], w[1]);
  };
  bp(q);
  mt(q, a[0], a[1]);
  edge(a, b, 1);
  lt(q, c[0], c[1]);
  edge(c, d, -1);
  cl(q);
  fs(q, fill);
  fl(q);
  ss(q, INK);
  wd(q, 3);
  lj(q, R);
  sk(q);
  if (rim) {
    const topIsAB = (a[1] + b[1]) <= (c[1] + d[1]);
    const top = topIsAB ? [a, b] : [d, c];
    const sgn = topIsAB ? 1 : -1;
    ss(q, rim);
    wd(q, 2.5);
    lc(q, R);
    bp(q);
    mt(q, top[0][0], top[0][1]);
    if (bow * sgn > 0) {
      const mx = (top[0][0] + top[1][0]) / 2 + nx * 2 * bow;
      const my = (top[0][1] + top[1][1]) / 2 + ny * 2 * bow;
      qc(q, mx, my, top[1][0], top[1][1]);
    } else lt(q, top[1][0], top[1][1]);
    sk(q);
  }
}

function boot(q, x, y, s, c) {
  const toe = 14 * s, heel = -8 * s, h = 12 * s;
  bp(q);
  mt(q, x + heel, y);
  lt(q, x + heel, y - h * 0.55);
  qc(q, x + heel, y - h, x + (heel + 5 * s), y - h);
  lt(q, x + toe * 0.4, y - h * 0.9);
  qc(q, x + toe, y - h * 0.75, x + toe, y - h * 0.35);
  qc(q, x + toe, y - 2 * s, x + toe * 0.7, y);
  cl(q);
  fs(q, c.dark);
  fl(q);
  ss(q, INK);
  wd(q, 3);
  lj(q, R);
  sk(q);
  ss(q, INK);
  wd(q, 2.5);
  bp(q);
  mt(q, x + heel, y - 1);
  lt(q, x + toe * 0.7, y - 1);
  sk(q);
  ss(q, c.accent);
  wd(q, 3 * s);
  lc(q, R);
  bp(q);
  mt(q, x + (heel + 2 * s), y - h * 0.62);
  lt(q, x + toe * 0.45, y - h * 0.62);
  sk(q);
  ss(q, '#ffecc8b3');
  wd(q, 1.6 * s);
  bp(q);
  mt(q, x + toe * 0.2, y - h * 0.8);
  qc(q, x + toe * 0.7, y - h * 0.7, x + toe * 0.9, y - h * 0.4);
  sk(q);
  fs(q, '#17151c4d');
  bp(q);
  el(q, x + toe * 0.3, y - 3 * s, 8 * s, 2.5 * s, 0, 0, TAU);
  fl(q);
}

function disc(q, x, y, r, color, outline = true) {
  if (outline) {
    fs(q, INK);
    bp(q); ar(q, x, y, r + 2, 0, TAU); fl(q);
  }
  fs(q, color);
  bp(q); ar(q, x, y, r, 0, TAU); fl(q);
}

function fist(q, x, y, r, fill) {
  poly(q, [
    [x - r * 0.7, y - r * 0.8], [x + r * 0.9, y - r * 0.6], [x + r, y + r * 0.4],
    [x + r * 0.2, y + r * 0.9], [x - r * 0.8, y + r * 0.6],
  ], fill, 2);
}

function gauntlet(q, x, y, s) {
  const r = 24 * s;
  bp(q);
  mt(q, x - r * 0.8, y + r * 0.55);
  qc(q, x - r * 1.05, y - r * 0.35, x - r * 0.45, y - r * 0.85);
  qc(q, x + r * 0.3, y - r * 1.05, x + r * 0.9, y - r * 0.55);
  qc(q, x + r * 1.05, y + r * 0.1, x + r * 0.75, y + r * 0.6);
  qc(q, x + r * 0.2, y + r * 0.95, x - r * 0.5, y + r * 0.85);
  cl(q);
  fs(q, '#3a3a40');
  fl(q);
  ss(q, INK);
  wd(q, 3);
  lj(q, R);
  sk(q);

  ss(q, '#8a8a96');
  wd(q, 3 * s);
  lc(q, R);
  bp(q);
  mt(q, x - r * 0.4, y - r * 0.78);
  qc(q, x + r * 0.3, y - r * 0.95, x + r * 0.85, y - r * 0.5);
  sk(q);
  ss(q, '#fff');
  wd(q, 1.6 * s);
  bp(q);
  mt(q, x - r * 0.2, y - r * 0.9);
  lt(q, x + r * 0.5, y - r * 0.75);
  sk(q);

  ss(q, '#232328');
  wd(q, 2 * s);
  bp(q); mt(q, x - r * 0.55, y - r * 0.25); lt(q, x + r * 0.6, y - r * 0.45); sk(q);
  bp(q); mt(q, x - r * 0.6, y + r * 0.3); lt(q, x + r * 0.5, y + r * 0.15); sk(q);

  ss(q, '#ff7a2a');
  wd(q, 2.5 * s);
  lc(q, R);
  for (const [x1, y1, x2, y2] of [[-0.35, -0.55, 0.1, -0.72], [0.15, -0.7, 0.55, -0.5], [0.5, -0.35, 0.8, 0.05]]) {
    bp(q); mt(q, x + x1 * r, y + y1 * r); lt(q, x + x2 * r, y + y2 * r); sk(q);
  }

  ss(q, '#2a2a30');
  wd(q, 8 * s);
  bp(q); mt(q, x - r * 0.85, y + r * 0.1); lt(q, x - r * 0.85, y + r * 0.55); sk(q);
  fs(q, BR);
  bp(q); ar(q, x - r * 0.85, y + r * 0.18, 2 * s, 0, TAU); fl(q);
  bp(q); ar(q, x - r * 0.85, y + r * 0.45, 2 * s, 0, TAU); fl(q);
}

function crescentBlade(q, x, y, angle, len, s) {
  const dx = M.cos(angle), dy = M.sin(angle);
  const px = -dy, py = dx;
  fs(q, '#b98a3e');
  bp(q);
  mt(q, x, y);
  qc(q, x + dx * len * 0.6 + px * len * 0.65, y + dy * len * 0.6 + py * len * 0.65,
    x + dx * len + px * len * 0.12, y + dy * len + py * len * 0.12);
  qc(q, x + dx * len * 0.55 - px * len * 0.08, y + dy * len * 0.55 - py * len * 0.08, x, y);
  cl(q);
  fl(q);
  ss(q, '#4a3210');
  wd(q, 1.8);
  lj(q, R);
  sk(q);
  ss(q, '#f2d98c');
  wd(q, 2 * s);
  lc(q, R);
  bp(q);
  mt(q, x + dx * len * 0.25 + px * len * 0.05, y + dy * len * 0.25 + py * len * 0.05);
  qc(q, x + dx * len * 0.6 + px * len * 0.38, y + dy * len * 0.6 + py * len * 0.38,
    x + dx * len * 0.9 + px * len * 0.12, y + dy * len * 0.9 + py * len * 0.12);
  sk(q);
  ss(q, '#fff');
  wd(q, 2.0 * s);
  bp(q);
  mt(q, x + dx * len * 0.45 + px * len * 0.58, y + dy * len * 0.45 + py * len * 0.58);
  qc(q, x + dx * len * 0.7 + px * len * 0.55, y + dy * len * 0.7 + py * len * 0.55,
    x + dx * len * 0.98 + px * len * 0.16, y + dy * len * 0.98 + py * len * 0.16);
  sk(q);
}

function drawHead(q, f, P, K, s, fr, c) {
  const id = f.def.id;
  const X=P.x,Y=P.y;
  if (id === TK) {
    fp(q, [[X - K * 0.9, Y - K * 0.5], [X - K * 1.3, Y - K * 0.15], [X - K * 1.25, Y + K * 0.55], [X - K * 0.8, Y + K * 0.45]], c.hair, 1);

    bp(q);
    mt(q, X - K * 0.95, Y - K * 0.55);
    qc(q, X - K * 1.05, Y - K * 1.0, X - K * 0.2, Y - K * 1.02);
    qc(q, X + K * 0.55, Y - K * 1.0, X + K * 0.72, Y - K * 0.62);
    lt(q, X + K * 0.98, Y - K * 0.28);
    lt(q, X + K * 1.08, Y - K * 0.02);
    lt(q, X + K * 0.82, Y + K * 0.22);
    lt(q, X + K * 0.78, Y + K * 0.5);
    lt(q, X + K * 0.4, Y + K * 0.92);
    lt(q, X - K * 0.55, Y + K * 0.92);
    qc(q, X - K * 0.95, Y + K * 0.6, X - K * 0.95, Y - K * 0.55);
    cl(q);
    fs(q, c.skin);
    fl(q);
    ss(q, INK);
    wd(q, 3.5 * s);
    lj(q, R);
    sk(q);
    lc(q, R);
    bp(q);
    mt(q, X + K * 0.82, Y + K * 0.22);
    qc(q, X + K * 0.4, Y + K * 0.92, X - K * 0.55, Y + K * 0.92);
    sk(q);

    fs(q, c.hair);
    bp(q);
    mt(q, X - K * 0.95, Y - K * 0.4);
    qc(q, X - K * 1.05, Y - K * 1.0, X - K * 0.1, Y - K * 1.05);
    qc(q, X + K * 0.6, Y - K * 1.0, X + K * 0.75, Y - K * 0.55);
    lt(q, X + K * 0.45, Y - K * 0.72);
    qc(q, X, Y - K * 0.85, X - K * 0.5, Y - K * 0.72);
    cl(q);
    fl(q);
    ss(q, '#fff8ea59');
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    mt(q, X - K * 0.7, Y - K * 0.75);
    qc(q, X, Y - K * 1.0, X + K * 0.55, Y - K * 0.7);
    sk(q);
    wd(q, 1.5 * s);
    bp(q);
    mt(q, X - K * 0.85, Y - K * 0.7);
    qc(q, X - K * 0.2, Y - K * 1.0, X + K * 0.4, Y - K * 0.8);
    sk(q);
    bp(q);
    mt(q, X - K * 0.75, Y - K * 0.5);
    qc(q, X - K * 0.1, Y - K * 0.75, X + K * 0.55, Y - K * 0.6);
    sk(q);
    disc(q, X - K * 0.15, Y - K * 1.18, K * 0.34, c.hair);
    ss(q, BR);
    wd(q, 2 * s);
    bp(q);
    mt(q, X - K * 0.42, Y - K * 1.02);
    qc(q, X - K * 0.15, Y - K * 0.92, X + K * 0.12, Y - K * 1.02);
    sk(q);
    fp(q, [[X - K * 0.4, Y - K * 0.45], [X + K * 0.35, Y - K * 0.5], [X + K * 0.4, Y - K * 0.65], [X - K * 0.35, Y - K * 0.62]], '#ffecc8', 0.22);
    fp(q, [[X - K * 0.9, Y - K * 0.5], [X - K * 0.4, Y - K * 0.55], [X - K * 0.6, Y + K * 0.1]], '#17151c40', 0.5);

    fs(q, '#241a12');
    bp(q);
    mt(q, X + K * 0.82, Y + K * 0.18);
    lt(q, X + K * 0.78, Y + K * 0.5);
    lt(q, X + K * 0.4, Y + K * 0.92);
    lt(q, X - K * 0.55, Y + K * 0.92);
    lt(q, X - K * 0.75, Y + K * 0.55);
    lt(q, X - K * 0.45, Y + K * 0.42);
    lt(q, X - K * 0.1, Y + K * 0.5);
    lt(q, X + K * 0.35, Y + K * 0.42);
    cl(q);
    fl(q);

    ss(q, INK);
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    mt(q, X + K * 0.45, Y + K * 0.3);
    lt(q, X + K * 0.78, Y + K * 0.26);
    sk(q);
    wd(q, 2.5 * s);
    bp(q);
    mt(q, X + K * 0.05, Y - K * 0.42);
    lt(q, X + K * 0.62, Y - K * 0.28);
    sk(q);
    fs(q, '#fff8ea');
    bp(q);
    el(q, X + K * 0.36, Y - K * 0.14, 3.2 * s, 1.1 * s, -0.18, 0, TAU);
    fl(q);
    fs(q, INK);
    bp(q);
    el(q, X + K * 0.44, Y - K * 0.14, 2.1 * s, 1.1 * s, -0.18, 0, TAU);
    fl(q);
    ss(q, '#e9be9673');
    wd(q, 0.9 * s);
    bp(q);
    mt(q, X + K * 0.18, Y - K * 0.52);
    lt(q, X + K * 0.5, Y - K * 0.18);
    sk(q);
    if (f.state === HS) {
      fs(q, '#5a2320');
      bp(q);
      el(q, X + K * 0.6, Y + K * 0.34, 3 * s, 2.2 * s, 0.15, 0, TAU);
      fl(q);
      ss(q, INK);
      wd(q, 1.5 * s);
      sk(q);
      ss(q, '#fff8ea');
      wd(q, 1.2 * s);
      bp(q);
      mt(q, X + K * 0.42, Y + K * 0.28);
      lt(q, X + K * 0.78, Y + K * 0.26);
      sk(q);
    }
    return;
  }
  fs(q, c.hair);
  bp(q);
  mt(q, X - K * 0.85, Y - K * 0.95);
  qc(q, X - K * 1.4, Y - K * 0.8, X - K * 1.58, Y - K * 0.2);
  qc(q, X - K * 1.72, Y + K * 0.45, X - K * 1.3, Y + K * 1.18);
  qc(q, X - K * 1.02, Y + K * 1.2, X - K * 0.7, Y + K * 0.95);
  cl(q);
  fl(q);
  ss(q, INK);
  wd(q, 3);
  lj(q, R);
  sk(q);
  ss(q, '#fff8ea59');
  wd(q, 1.5 * s);
  lc(q, R);
  bp(q);
  mt(q, X - K * 1.35, Y - K * 0.4);
  qc(q, X - K * 1.1, Y + K * 0.3, X - K * 0.95, Y + K * 0.85);
  sk(q);
  bp(q);
  mt(q, X - K * 0.92, Y - K * 0.5);
  qc(q, X - K * 1.02, Y - K * 1.0, X - K * 0.25, Y - K * 1.04);
  qc(q, X + K * 0.45, Y - K * 1.02, X + K * 0.72, Y - K * 0.6);
  qc(q, X + K * 0.92, Y - K * 0.3, X + K * 0.98, Y - K * 0.05);
  qc(q, X + K * 0.86, Y + K * 0.18, X + K * 0.72, Y + K * 0.36);
  qc(q, X + K * 0.45, Y + K * 0.82, X + K * 0.05, Y + K * 0.9);
  qc(q, X - K * 0.4, Y + K * 0.9, X - K * 0.62, Y + K * 0.62);
  qc(q, X - K * 0.95, Y + K * 0.55, X - K * 0.92, Y - K * 0.5);
  cl(q);
  fs(q, c.skin);
  fl(q);
  ss(q, INK);
  wd(q, 3 * s);
  lj(q, R);
  sk(q);
  lc(q, R);
  bp(q);
  mt(q, X + K * 0.72, Y + K * 0.36);
  qc(q, X + K * 0.45, Y + K * 0.82, X + K * 0.05, Y + K * 0.9);
  sk(q);
  fs(q, '#78462326');
  bp(q);
  mt(q, X + K * 0.08, Y + K * 0.88);
  lt(q, X - K * 0.5, Y + K * 0.9);
  lt(q, X - K * 0.1, Y + K * 0.42);
  lt(q, X + K * 0.52, Y + K * 0.45);
  cl(q);
  fl(q);
  fp(q, [[X + K * 0.2, Y], [X + K * 0.6, Y - K * 0.1], [X + K * 0.55, Y + K * 0.25]], '#ffecc8', 0.3);
  ss(q, '#e9be9673');
  wd(q, 1 * s);
  bp(q);
  mt(q, X + K * 0.52, Y + K * 0.08);
  lt(q, X + K * 0.68, Y + K * 0.3);
  sk(q);
  ss(q, '#ffecc8d9');
  wd(q, 2 * s);
  lc(q, R);
  bp(q);
  mt(q, X + K * 0.1, Y - K * 0.95);
  qc(q, X + K * 0.6, Y - K * 0.85, X + K * 0.78, Y - K * 0.5);
  sk(q);
  fs(q, '#fff8ea');
  bp(q);
  el(q, X + K * 0.42, Y - K * 0.18, 3.2 * s, 1.1 * s, -0.12, 0, TAU);
  fl(q);
  fs(q, INK);
  bp(q);
  el(q, X + K * 0.5, Y - K * 0.18, 2.1 * s, 1.1 * s, -0.12, 0, TAU);
  fl(q);
  ss(q, INK);
  wd(q, 2 * s);
  bp(q);
  mt(q, X + K * 0.18, Y - K * 0.42);
  lt(q, X + K * 0.68, Y - K * 0.32);
  sk(q);
  wd(q, 1.6 * s);
  bp(q);
  mt(q, X + K * 0.44, Y + K * 0.44);
  lt(q, X + K * 0.64, Y + K * 0.44);
  sk(q);
  if (id === MR) {
    fs(q, c.hair);
    bp(q);
    mt(q, X - K * 0.92, Y - K * 0.4);
    qc(q, X - K * 1.02, Y - K * 1.0, X - K * 0.2, Y - K * 1.04);
    qc(q, X + K * 0.4, Y - K * 1.0, X + K * 0.62, Y - K * 0.62);
    lt(q, X + K * 0.3, Y - K * 0.78);
    qc(q, X - K * 0.1, Y - K * 0.82, X - K * 0.55, Y - K * 0.62);
    cl(q);
    fl(q);
    disc(q, X - K * 0.55, Y - K * 0.95, K * 0.55, c.hair);
    ss(q, '#fff8ea80');
    wd(q, 2 * s);
    lc(q, R);
    bp(q);
    ar(q, X - K * 0.55, Y - K * 0.95, K * 0.38, M.PI * 1.15, M.PI * 1.75);
    sk(q);
    ss(q, c.accent);
    wd(q, 3.5 * s);
    bp(q);
    mt(q, X - K, Y - K * 0.45);
    lt(q, X + K * 0.80, Y - K * 0.45);
    sk(q);
    wd(q, 3 * s);
    bp(q);
    mt(q, X - K, Y - 4);
    qc(q, X - K - 16, Y + 2 + M.sin(fr * 0.12) * 3, X - K - 26, Y + 10);
    sk(q);
    ss(q, '#fff8ea80');
    wd(q, 1.5 * s);
    bp(q);
    mt(q, X - K * 0.8, Y - K * 0.6);
    qc(q, X - K * 0.3, Y - K * 0.95, X + K * 0.3, Y - K * 0.7);
    sk(q);
    bp(q);
    mt(q, X - K * 0.7, Y - K * 0.35);
    qc(q, X - K * 0.1, Y - K * 0.6, X + K * 0.5, Y - K * 0.45);
    sk(q);
  } else {
    disc(q, X, Y - K * 1.05, K * 0.42, c.hair);
    fs(q, c.hair);
    bp(q);
    mt(q, X - K * 0.9, Y - K * 0.35);
    qc(q, X - K, Y - K * 0.95, X - K * 0.2, Y - K);
    qc(q, X + K * 0.35, Y - K * 0.98, X + K * 0.55, Y - K * 0.6);
    lt(q, X + K * 0.25, Y - K * 0.75);
    qc(q, X - K * 0.15, Y - K * 0.78, X - K * 0.55, Y - K * 0.6);
    cl(q);
    fl(q);
  }
}

function attackExtension(move, moveFrame) {
  const phase = movePhase(move, moveFrame);
  if (phase === 'startup') return -0.35 * (moveFrame / M.max(1, move.startup));
  if (phase === 'active') return 0.3 + 0.7 * ((moveFrame - move.startup) / M.max(1, move.active));
  if (phase === 'recovery') {
    const t = (moveFrame - move.startup - move.active) / M.max(1, move.recovery);
    return 1 - t;
  }
  return 0;
}

function bulkOf(id) {
  return id === TK ? 1.5 : id === 'orin' ? 0.88 : 1;
}

function torsoPath(q, hip, chest, shW, waW, s) {
  const midY = (hip.y + chest.y) / 2;
  const topY = chest.y - 16 * s;
  const hipW = shW * 0.72;
  bp(q);
  mt(q, hip.x - hipW, hip.y + 4);
  qc(q, hip.x - waW * 1.04, midY, chest.x - shW * 0.95, chest.y + 6);
  qc(q, chest.x - shW * 1.04, chest.y - 10 * s, chest.x - shW * 0.55, topY);
  qc(q, chest.x, topY + 2 * s, chest.x + shW * 0.55, topY);
  qc(q, chest.x + shW * 1.04, chest.y - 10 * s, chest.x + shW * 0.95, chest.y + 6);
  qc(q, hip.x + waW * 1.04, midY, hip.x + hipW, hip.y + 4);
  qc(q, hip.x, hip.y + 10, hip.x - hipW, hip.y + 4);
  cl(q);
}

function drawFallen(q, fighter, c, s, frame) {
  const y = -14 * s;
  const len = 150 * s;

  poly(q, [
    [-len / 2, y - 16 * s], [len / 2 - 14, y - 20 * s],
    [len / 2 - 4, y + 2], [-len / 2 - 6, y + 4],
  ], c.main, 3);
  disc(q, len / 2 - 4, y - 12, 14 * s, c.skin);
  fs(q, c.hair);
  bp(q); ar(q, len / 2 - 4, y - 16, 14 * s, M.PI, TAU); fl(q);

  limbPoly(q, -len / 2, y, -len / 2 - 26, y - 2, 12 * s, 9 * s, c.dark, null);
  limbPoly(q, -len / 2, y, -len / 2 - 18, y + 6, 12 * s, 9 * s, c.dark, null);

  limbPoly(q, len / 4, y - 6, len / 4 + 30, y - 22, 11 * s, 9 * s, c.main, null);

  for (let i = 0; i < 3; i++) {
    const t = ((frame * 0.2 + i * 31) % 90) / 90;
    fs(q, `rgba(216,201,168,${0.35 * (1 - t)})`);
    bp(q);
    ar(q, -len / 4 + i * 40 + M.sin(t * 6 + i) * 5, y - 24 - t * 26, 5 + t * 7, 0, TAU);
    fl(q);
  }
}

function ribbonBand(q, x0, y0, x1, y1, x2, y2, x3, y3, w0, w1, fill, stroke = INK, lw = 2) {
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
  bp(q);
  mt(q, top[0][0], top[0][1]);
  for (const p of top) lt(q, p[0], p[1]);
  for (let i = bot.length - 1; i >= 0; i--) lt(q, bot[i][0], bot[i][1]);
  cl(q);
  fs(q, fill);
  fl(q);
  ss(q, stroke);
  wd(q, lw);
  lj(q, R);
  sk(q);
}

function tassel(q, x, y, dx, dy, s, frame) {
  const len = H(dx, dy) || 1;
  dx /= len; dy /= len;
  const px = -dy, py = dx;
  ss(q, '#b82924');
  lc(q, R);
  let cx = x, cy = y;
  const segs = [11, 10, 9];
  for (let i = 0; i < 3; i++) {
    const wob = M.sin(frame * 0.15 + i * 0.9) * 3 * s;
    const nx = cx + dx * segs[i] * s + px * wob;
    const ny = cy + dy * segs[i] * s + py * wob;
    wd(q, (3.5 - i * 0.6) * s);
    bp(q); mt(q, cx, cy); lt(q, nx, ny); sk(q);
    cx = nx; cy = ny;
  }
  fs(q, BR);
  bp(q); ar(q, x, y, 2.5 * s, 0, TAU); fl(q);
}

function drawRibbons(q, fighter, hip, chest, frame, c) {
  const wave = M.sin(frame * 0.14) * 6;
  const wave2 = M.sin(frame * 0.11 + 1.5) * 8;
  lc(q, R);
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
    ribbonBand(q, sx, sy, sx - 30, sy + lift + wave, sx - 58, sy + dip + wave2, chest.x + endX, chest.y + endY + wave, 13, 3.5, '#e0b44c', '#7a5418', 1.2);
    ribbonBand(q, sx, sy + (thrust ? 6 : 8), sx - 22, sy + (thrust ? -2 : 14) + wave2, sx - 40, sy + (thrust ? 2 : 26) + wave, chest.x + endX * 0.55, chest.y + endY + (thrust ? 8 : 16) + wave2, 6, 2, '#b98a3e', '#7a5418', 1.2);
    ss(q, '#17151c40');
    wd(q, 3);
    bp(q);
    mt(q, sx, sy - 2);
    qc(q, sx - 12, sy + 6, sx - 22, sy + 4);
    sk(q);
  } else if (fighter.def.id === 'orin') {
    ss(q, c.accent);
    wd(q, 5);
    for (const [dy, ph] of [[-6, 0], [10, 2]]) {
      const w = M.sin(frame * 0.16 + ph) * 7;
      bp(q);
      mt(q, chest.x - 8, chest.y + dy);
      qc(q, chest.x - 40, chest.y + dy + 12 + w, chest.x - 70, chest.y + dy + 24 + w * 1.4);
      sk(q);
    }
  }
}

function drawWeapon(q, fighter, frontHand, backHand, chest, hip, ext, poseType, frame, c, s, blockedW, guardX) {
  const id = fighter.def.id;
  sv(q);
  if (id === MR) {

    if (fighter.state === 'win') {

      const px = 54;
      const topX = 80;
      const topY = -135 * s;
      pole(q, px, 0, topX, topY, 6 * s, WD);
      crescentBlade(q, topX, topY, -1.47 - 0.24, 20 * s, s);
      crescentBlade(q, topX, topY, -1.47 + 0.24, 20 * s, s);
      tassel(q, topX, topY, -0.15, 1, s, frame);
      {
        const gl = H(topX - px, topY);
        const gdx = (topX - px) / gl, gdy = topY / gl;
        const gpx = -gdy, gpy = gdx;
        for (const off of [-4, 0, 4]) {
          const fx = frontHand.x + gdx * off, fy = frontHand.y + gdy * off;
          ss(q, INK);
          wd(q, 2.6 * s);
          lc(q, R);
          bp(q);
          mt(q, fx - gpx * 3.8 * s, fy - gpy * 3.8 * s);
          lt(q, fx + gpx * 3.8 * s, fy + gpy * 3.8 * s);
          sk(q);
          ss(q, c.skin);
          wd(q, 1.8 * s);
          bp(q);
          mt(q, fx - gpx * 3.8 * s, fy - gpy * 3.8 * s);
          lt(q, fx + gpx * 3.8 * s, fy + gpy * 3.8 * s);
          sk(q);
        }
      }
      rs(q);
      return { x: topX, y: topY };
    }
    if (fighter.state === 'ko') {

      pole(q, frontHand.x - 92 * s, -8, frontHand.x + 46 * s, -12, 6 * s, WD);
      crescentBlade(q, frontHand.x + 46 * s, -12, -0.28, 24 * s, s);
      crescentBlade(q, frontHand.x + 46 * s, -12, 0.24, 24 * s, s);
      tassel(q, frontHand.x + 46 * s, -12, 0.3, 1, s, frame);
      rs(q);
      return { x: frontHand.x + 46 * s, y: -12 };
    }
    if (fighter.state === BS) {

      const gx1 = hip.x + 4, gy1 = hip.y - 12;
      const gx2 = hip.x + 86, gy2 = hip.y - 152;
      pole(q, gx1, gy1, gx2, gy2, 6 * s, WD);
      const gAng = M.atan2(gy2 - gy1, gx2 - gx1);
      crescentBlade(q, gx2, gy2, gAng - 0.35, 30 * s, s);
      crescentBlade(q, gx2, gy2, gAng + 0.35, 30 * s, s);
      tassel(q, gx2, gy2, -0.32, 0.95, s, frame);
      rs(q);
      return { x: gx2, y: gy2 };
    }
    if (fighter.state === HS) {

      const gx1 = chest.x - 62 * s, gy1 = hip.y + 10 * s;
      const gx2 = chest.x + 32 * s, gy2 = chest.y - 12 * s;
      pole(q, gx1, gy1, gx2, gy2, 6 * s, WD);
      const gAng = M.atan2(gy2 - gy1, gx2 - gx1);
      crescentBlade(q, gx2, gy2, gAng - 0.35, 30 * s, s);
      crescentBlade(q, gx2, gy2, gAng + 0.35, 30 * s, s);
      tassel(q, gx2, gy2, -0.32, 0.95, s, frame);
      rs(q);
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
    const dx = M.cos(angle), dy = M.sin(angle);
    let len = range * 0.78;
    if (poseType === TH && fighter.move) {

      len = M.min(len, M.max(30 * s, (fighter.move.range - midX) / M.max(0.2, dx)));
    }
    if (blockedW && poseType === TH) {
      const tipLocal = (guardX - fighter.facing * 8 - fighter.x) * fighter.facing;
      len = M.max(30 * s, M.min(len, (tipLocal - midX) / M.max(0.2, dx)));
    }
    const tipX = midX + dx * len;
    const tipY = midY + dy * len;
    const buttX = midX - dx * 46 * s;
    const buttY = midY - dy * 46 * s;
    pole(q, buttX, buttY, tipX, tipY, 6 * s, WD);

    const plen = M.max(1, H(tipX - buttX, tipY - buttY));
    const px = -(tipY - buttY) / plen, py = (tipX - buttX) / plen;
    ss(q, '#5e4636');
    wd(q, 7 * s);
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const wx = buttX + (tipX - buttX) * t, wy = buttY + (tipY - buttY) * t;
      bp(q); mt(q, wx - px * 4 * s, wy - py * 4 * s); lt(q, wx + px * 4 * s, wy + py * 4 * s); sk(q);
    }

    pole(q, tipX - dx * 12 * s, tipY - dy * 12 * s, tipX, tipY, 8 * s, BR);
    tassel(q, tipX - dx * 30 * s, tipY - dy * 30 * s, -dx * 0.7, -dy * 0.7 + 0.7, s, frame);

    const forkLen = poseType === WV ? 28 * s : poseType === TH ? 36 * s : 44 * s;
    const splay = poseType === TH ? 0.24 : 0.38;
    crescentBlade(q, tipX, tipY, angle - splay, forkLen, s);
    crescentBlade(q, tipX, tipY, angle + splay, forkLen, s);
    {
      const cx = tipX - dx * 10 * s, cy = tipY - dy * 10 * s;
      const px = -dy, py = dx;
      bp(q);
      mt(q, cx - dx * 7 * s + px * 4.5 * s, cy - dy * 7 * s + py * 4.5 * s);
      lt(q, cx + dx * 7 * s + px * 6 * s, cy + dy * 7 * s + py * 6 * s);
      lt(q, cx + dx * 7 * s - px * 6 * s, cy + dy * 7 * s - py * 6 * s);
      lt(q, cx - dx * 7 * s - px * 4.5 * s, cy - dy * 7 * s - py * 4.5 * s);
      cl(q);
      fs(q, '#8a6a2e');
      fl(q);
      ss(q, INK);
      wd(q, 1.5 * s);
      lj(q, R);
      sk(q);
      ss(q, '#f2d98c');
      wd(q, 1.4 * s);
      lc(q, R);
      bp(q);
      mt(q, cx + dx * 5 * s + px * 5 * s, cy + dy * 5 * s + py * 5 * s);
      lt(q, cx + dx * 5 * s - px * 5 * s, cy + dy * 5 * s - py * 5 * s);
      sk(q);
    }
    rs(q);
    return { x: tipX, y: tipY };
  }
  if (id === TK) {

    const gx = frontHand.x + 8 * s;
    const gy = frontHand.y;
    gauntlet(q, gx, gy, s);
    rs(q);
    return { x: gx + 22 * s, y: gy };
  }

  for (const [hx, hy, flip] of [[frontHand.x, frontHand.y, 1], [chest.x - 14 * s, chest.y + 14 * s, -1]]) {
    ss(q, '#e8e2d2');
    wd(q, 6 * s);
    lc(q, R);
    bp(q);
    ar(q, hx + flip * 10 * s, hy, 20 * s, flip > 0 ? -0.6 : M.PI - 0.6, flip > 0 ? 1.9 : M.PI + 1.9);
    sk(q);
    ss(q, '#6e4a2a');
    wd(q, 4 * s);
    bp(q); mt(q, hx - flip * 6 * s, hy + 6 * s); lt(q, hx + flip * 8 * s, hy + 16 * s); sk(q);
  }
  rs(q);
  return { x: frontHand.x + 26 * s, y: frontHand.y };
}

const TAU = M.PI * 2;
