

import { FLOOR_Y, PALETTE } from './config.js';


export function handleEvents(state) {
  for (const e of state.events) {
    if (e.type === 'hit' || e.type === 'counter') {

      addParticle(state, { x: e.x, y: e.y, life: 16, size: 71, color: OR, kind: 'star', dir: e.dir || 1, behind: 1 });
      addParticle(state, { x: e.x, y: e.y, life: 14, size: 53, color: GD, kind: 'star', dir: e.dir || 1, behind: 1 });
      addParticle(state, { x: e.x + (e.dir || 1) * 16, y: e.y, life: 10, size: 25, color: '#fff', kind: 'star', dir: e.dir || 1, points: 6 });
      addParticle(state, { x: e.x, y: e.y, life: 12, size: 95, color: OR, kind: 'flare', behind: 1 });
      addParticle(state, { x: e.x, y: e.y, life: 14, size: 82, color: GD, kind: 'ring', dir: e.dir || 1 });
      const def = [state.p1, state.p2].find((f) => f.facing !== (e.dir || 1));
      if (def) addParticle(state, { x: def.x, y: def.y - def.def.bodyH * 0.62, life: 12, size: 52, color: '#f2b234', kind: 'chestrim', dir: e.dir || 1 });
      burst(state, e.x, e.y, 12, '#f2b234', 5.5, 22, 5);
      burst(state, e.x, e.y, 6, OR, 3.2, 30, 4);
      for (let i = 0; i < 4; i++) {
        addParticle(state, {
          x: e.x + (i - 1.5) * 22, y: e.y + 26, vx: (i - 1.5) * 0.8, vy: -2.4 - i * 0.3,
          life: 34, size: 4, color: AM, grav: 0.16, kind: 'ember',
        });
      }
      if (e.type === 'counter') {

        const bx = Math.max(320, Math.min(960, e.x + 90));
        addParticle(state, { x: bx, y: 300, life: 46, size: 15, color: GD, kind: 'badge', text: 'COUNTER!', sub: `2 HIT · ${e.damage} DMG` });
      }

      const att = [state.p1, state.p2].find((f) => f.facing === (e.dir || 1));
      if (att) {
        for (let i = 0; i < 5; i++) {
          addParticle(state, {
            x: att.x - att.facing * (30 + i * 11), y: FLOOR_Y - 2 - (i % 3) * 5, vx: -att.facing * (1 + i * 0.4),
            vy: -0.5 - (i % 2) * 0.5, life: 20 + i * 3, size: 8 + (i % 3) * 3, color: '#d8c9a8', kind: 'dust', behind: 1,
          });
        }
      }

      for (let i = 0; i < 3; i++) {
        addParticle(state, {
          x: e.x - (e.dir || 1) * (10 + i * 14), y: e.y + (i - 1) * 8, vx: -(e.dir || 1) * (1 + i * 0.5),
          vy: -0.8, life: 20, size: 3, color: YL, grav: 0.1, kind: 'ember',
        });
      }
      state.shake = Math.max(state.shake, e.counter ? 7 : 5);
      state.flash = 1;
      state.lastHit = { x: e.x, y: e.y, dir: e.dir || 1, kind: e.type };
    } else if (e.type === 'block') {

      addParticle(state, { x: e.x, y: e.y, life: 16, size: 48, color: PALETTE.cyan, kind: 'shield', dir: e.dir || 1 });
      burst(state, e.x, e.y, 10, '#bfefff', 4.5, 18, 4);
      burst(state, e.x, e.y, 6, PALETTE.cyan, 3, 22, 4);

      for (let i = 0; i < 9; i++) {
        addParticle(state, {
          x: e.x, y: e.y + (i - 4) * 12, vx: (e.dir || 1) * (2 + (i % 3) * 0.9), vy: (i - 4) * 0.9,
          life: 16, size: 5 + (i % 2) * 2, color: i % 2 ? '#eafcff' : '#9adcff',
          kind: 'diamond', rot: (i * 0.7) % 1.2, vr: 0.1,
        });
      }

      for (let i = 0; i < 6; i++) {
        addParticle(state, {
          x: (e.bx || e.x) - (e.dir || 1) * i * 12, y: (e.by || FLOOR_Y) - 2 - (i % 2) * 6, vx: -(e.dir || 1) * (0.8 + i * 0.3),
          vy: -0.4 - (i % 2) * 0.5, life: 26 + i * 4, size: 12 + (i % 3) * 5, color: '#ecdfc2', kind: 'dust', behind: 1,
        });
      }

      addParticle(state, {
        x: e.x + (e.dir || 1) * 185, y: e.y + 15, life: 16, size: 62, al: 0.78,
        color: AM, kind: 'fisttrail', dir: e.dir || 1, behind: 1,
      });
      addParticle(state, {
        x: e.x + (e.dir || 1) * 52, y: e.y + 8, life: 12, size: 20,
        color: AM, kind: 'fisttrail', dir: e.dir || 1, rim: 1,
      });

      addParticle(state, { x: e.x, y: 300, life: 40, size: 13, color: PALETTE.cyan, kind: 'badge', text: 'BLOCKED', sub: `GUARD · ${e.blockAdv >= 0 ? '+' : ''}${e.blockAdv}F` });
      state.shake = Math.max(state.shake, 2);
      state.flash = Math.max(state.flash || 0, 0.35);
      state.lastHit = { x: e.x, y: e.y, dir: e.dir || 1, kind: 'block' };
    } else if (e.type === 'throw') {
      burst(state, e.x, e.y, 10, '#e8e2d2', 4, 20, 5);
      addParticle(state, { x: e.x, y: e.y - 70, life: 36, size: 13, color: '#fff', kind: 'badge', text: 'THROW!' });
    } else if (e.type === 'tech') {
      addParticle(state, { x: e.x, y: e.y - 70, life: 36, size: 13, color: '#9adcff', kind: 'badge', text: 'TECH!' });
    } else if (e.type === 'whiff') {
      if (e.move === 'cinder-slam') {

        addParticle(state, { x: e.x, y: FLOOR_Y - 2, life: 70, size: 110, color: AM, kind: 'crack' });
        for (let i = 0; i < 5; i++) {
          addParticle(state, {
            x: e.x + (i - 2) * 18, y: FLOOR_Y - 8 - (i % 3) * 5, vx: (i - 2) * 0.4, vy: -1.4 - (i % 2) * 0.4,
            life: 26 + i * 3, size: 8 + (i % 3) * 3, color: '#cbbda8', kind: 'dust', behind: 1,
          });
        }

        for (const [sx, rot] of [[-25, 0.6], [25, 2.2], [-(e.dir || 1) * 80, 1.4]]) {
          addParticle(state, {
            x: e.x + sx, y: FLOOR_Y - 12, vx: 0, vy: -0.7,
            life: 45, size: 14, color: '#f4faf4', kind: 'steam', rot,
          });
        }
      }
    } else if (e.type === 'jump') {
      for (let i = 0; i < 5; i++) {
        addParticle(state, {
          x: e.x + (i - 2) * 14, y: FLOOR_Y - 2 - (i % 2) * 4, vx: (i - 2) * 0.5, vy: -0.7 - (i % 2) * 0.3,
          life: 18 + i * 2, size: 8 + (i % 3) * 3, color: '#d8c9a8', kind: 'dust', behind: 1,
        });
      }
    } else if (e.type === 'ko') {
      burst(state, e.x, e.y, 20, GD, 7, 30, 6);
      burst(state, e.x, e.y, 10, OR, 4, 40, 5);
    }
  }
}

const OR='#ff7a2a',GD='#ffd97a',YL='#ffd447',AM='#ff9a3c';
export function drawHitstopAtmosphere(ctx, state) {
  if (!state.hitstop || state.hitstop <= 0) return;
  const cx = state.lastHit ? state.lastHit.x : (state.p1.x + state.p2.x) / 2;
  const cy = state.lastHit ? state.lastHit.y : 420;
  ctx.save();
  ctx.fillStyle = '#1e1a3624';
  ctx.fillRect(-40, -40, 1360, 880);
  ctx.fillStyle = '#fff8ea42';
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * TAU + 0.12, co = Math.cos(a), si = Math.sin(a);
    const r0 = 130 + ((i * 53) % 70), r1 = r0 + 90 + ((i * 29) % 80);
    const ox = cx + co * r1, oy = cy + si * r1 * 0.8;
    ctx.beginPath();
    ctx.moveTo(cx + co * r0, cy + si * r0 * 0.8);
    ctx.lineTo(ox - si * 2.5, oy + co * 2.5);
    ctx.lineTo(ox + si * 2.5, oy - co * 2.5);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawVfx(q, state, layer = 'front') {
  for (const p of state.particles) {
    if (!!p.behind !== (layer === 'behind')) continue;
    const t = p.life / p.maxLife;
    if (p.kind === 'star') {

      q.save();
      q.translate(p.x, p.y);
      q.rotate(p.rot);
      q.globalAlpha = Math.min(1, t * 1.6);
      q.fillStyle = p.color;
      q.beginPath();
      const spikes = p.points || 8;
      const r1 = p.size * (0.4 + 0.6 * t);
      const r2 = r1 * 0.42;
      for (let i = 0; i < spikes * 2; i++) {
        const asym = spikes === 6 && i % 2 === 0 ? 1 + ((i * 37) % 5) * 0.09 : 1;
        const r = (i % 2 === 0 ? r1 : r2) * asym;
        const a = (i / (spikes * 2)) * TAU;
        if (i === 0) q.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else q.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      q.closePath();
      q.fill();
      if (p.dir) {
        q.strokeStyle = `rgba(217,180,92,${0.75 * t})`;
        q.lineWidth = 7;
        q.lineCap = 'round';
        const a0 = p.dir > 0 ? Math.PI - 0.8 : -0.8;
        q.beginPath();
        q.arc(0, 0, r1 * 1.15, a0, a0 + 1.6);
        q.stroke();
      }
      q.restore();
    } else if (p.kind === 'flare') {
      q.save();
      const fg = q.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.size * (1.2 - 0.2 * t));
      fg.addColorStop(0, `rgba(255,150,50,${0.72 * t})`);
      fg.addColorStop(0.6, `rgba(255,122,42,${0.25 * t})`);
      fg.addColorStop(1, '#ff7a2a00');
      q.fillStyle = fg;
      q.beginPath();
      q.arc(p.x, p.y, p.size * (1.2 - 0.2 * t), 0, TAU);
      q.fill();
      q.restore();
    } else if (p.kind === 'ring') {
      const R = p.size * (1.6 - 0.6 * t);
      q.save();
      q.globalAlpha = 0.65 * t;
      const rg = q.createLinearGradient(0, p.y - R * 0.88, 0, p.y + R * 0.88);
      rg.addColorStop(0, '#ffd97a00');
      rg.addColorStop(0.5, '#fff3c4');
      rg.addColorStop(1, '#ffd97a00');
      q.strokeStyle = rg;
      q.lineWidth = 3.5 * t + 1;
      q.beginPath();
      q.ellipse(p.x, p.y, R * 0.34, R * 0.88, 0.10 * (p.dir || 1), 0, TAU);
      q.stroke();
      q.globalAlpha = 0.3 * t;
      q.beginPath();
      q.ellipse(p.x + (p.dir || 1) * 7, p.y, R * 0.26, R * 0.7, 0.10 * (p.dir || 1), 0, TAU);
      q.stroke();
      q.restore();
    } else if (p.kind === 'chestrim') {
      q.save();
      q.globalAlpha = 0.3 * t;
      q.strokeStyle = p.color;
      q.lineWidth = 5;
      q.lineCap = 'round';
      const c0 = p.dir > 0 ? Math.PI : 0;
      q.beginPath();
      q.arc(p.x, p.y, p.size, c0 - 0.9, c0 + 0.9);
      q.stroke();
      q.restore();
    } else if (p.kind === 'diamond') {

      q.save();
      q.translate(p.x, p.y);
      q.rotate(p.rot);
      q.globalAlpha = Math.min(1, t * 1.8);
      q.fillStyle = p.color;
      const r = p.size * (0.5 + 0.5 * t);
      q.beginPath();
      q.moveTo(0, -r); q.lineTo(r * 0.7, 0); q.lineTo(0, r); q.lineTo(-r * 0.7, 0);
      q.closePath();
      q.fill();
      q.restore();
    } else if (p.kind === 'steam') {
      q.save();
      const sway = Math.sin(p.rot * 2.1) * 10;
      const rise = 52 * (0.7 + 0.3 * t);
      const w0 = p.size * 0.7, w1 = p.size * 0.18;
      const grad = q.createLinearGradient(0, p.y, 0, p.y - rise);
      grad.addColorStop(0, `rgba(244,250,244,${0.85 * t})`);
      grad.addColorStop(1, '#f4faf400');
      q.fillStyle = grad;
      q.beginPath();
      q.moveTo(p.x - w0, p.y);
      q.bezierCurveTo(p.x - w0 - sway * 0.4, p.y - rise * 0.4, p.x + sway * 0.5 - w1, p.y - rise * 0.8, p.x + sway * 0.6 - w1, p.y - rise);
      q.lineTo(p.x + sway * 0.6 + w1, p.y - rise);
      q.bezierCurveTo(p.x + sway * 0.5 + w1, p.y - rise * 0.8, p.x - w0 + sway * 0.4, p.y - rise * 0.4, p.x + w0, p.y);
      q.closePath();
      q.fill();
      q.strokeStyle = `rgba(255,255,255,${0.6 * t})`;
      q.lineWidth = 1.4;
      q.beginPath();
      q.moveTo(p.x, p.y);
      q.bezierCurveTo(p.x - sway * 0.2, p.y - rise * 0.4, p.x + sway * 0.3, p.y - rise * 0.7, p.x + sway * 0.6, p.y - rise);
      q.stroke();
      q.restore();
    } else if (p.kind === 'shield') {
      const centre = p.dir > 0 ? 0 : Math.PI;
      const r = p.size * (0.7 + 0.3 * t);
      q.save();
      q.translate(p.x, p.y);
      q.globalAlpha = Math.min(1, t * 1.8);
      q.lineJoin = 'round';
      q.lineCap = 'round';
      const core = q.createRadialGradient(0, 0, 2, 0, 0, r * 0.95);
      core.addColorStop(0, '#ffffffd9');
      core.addColorStop(0.55, '#a0e6ff80');
      core.addColorStop(1, '#5ac8ff00');
      q.fillStyle = core;
      q.beginPath();
      q.arc(0, 0, r * 0.95, 0, TAU);
      q.fill();
      const layers = [[26, '#3caaff40'], [16, '#5ac8ff73'], [10, '#8ce1ffcc'], [5, '#dcfafff2'], [2.5, '#fff']];
      for (let i = 0; i < layers.length; i++) {
        q.strokeStyle = layers[i][1];
        q.lineWidth = layers[i][0];
        q.beginPath();
        q.arc(0, 0, r - i * 3, centre - Math.PI * 0.48, centre + Math.PI * 0.48);
        q.stroke();
      }
      q.strokeStyle = '#a0e6ffb3';
      q.lineWidth = 2;
      q.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = centre - Math.PI * 0.4 + (i / 5) * Math.PI * 0.8;
        const hx = Math.cos(a) * r * 0.72, hy = Math.sin(a) * r * 0.72;
        if (i === 0) q.moveTo(hx, hy); else q.lineTo(hx, hy);
      }
      q.stroke();
      q.restore();
    } else if (p.kind === 'fisttrail') {
      q.save();
      const d = p.dir || 1;
      if (!p.rim) {
        q.globalAlpha = Math.min(1, t * 1.8) * 0.16;
        q.fillStyle = AM;
        q.beginPath();
        q.ellipse(p.x + d * p.size * 0.75, p.y + 8, p.size * 0.95, 30, 0, 0, TAU);
        q.fill();
      }
      q.globalAlpha = Math.min(1, t * 1.8) * (p.rim ? 0.55 : p.al || 1);
      for (let i = 0; i < 3; i++) {
        if (p.rim && i === 1) continue;
        const L = p.size * (p.rim ? 2.4 : [1.65, 1.15, 0.85][i]), w = p.rim ? 3 : [8, 5, 3][i], oy = p.rim ? (i ? 18 : -18) : [-16, 2, 28][i], sg = p.rim ? (i ? 1 : -1) : 0;
        q.fillStyle = p.rim ? p.color : i % 2 ? YL : AM;
        q.beginPath();
        q.moveTo(p.x, p.y + oy - w);
        q.quadraticCurveTo(p.x + d * L * 0.55, p.y + oy + sg * 6, p.x + d * L, p.y + oy - (p.rim || i ? 0 : 10));
        q.lineTo(p.x, p.y + oy + w);
        q.closePath();
        q.fill();
      }
      q.restore();
    } else if (p.kind === 'crack') {

      q.save();
      q.globalAlpha = t * 0.95;
      q.lineJoin = 'round';
      q.lineCap = 'round';
      const rx = p.size * 0.95;

      q.fillStyle = '#2b1a10';
      q.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        const r = rx * 0.7 * (0.8 + ((i * 41) % 10) / 30);
        const px = p.x + Math.cos(a) * r, py = p.y + 1 + Math.sin(a) * r * 0.22;
        if (i === 0) q.moveTo(px, py); else q.lineTo(px, py);
      }
      q.closePath();
      q.fill();

      const crackAngles = [-0.5, -0.36, -0.28, -0.12, 0.02, 0.08, 0.22, 0.34, 0.42, Math.PI * 0.92];
      q.strokeStyle = '#1c0f08';
      q.lineWidth = 3;
      for (let i = 0; i < crackAngles.length; i++) {
        const a = crackAngles[i];
        const L = rx * (1.05 + (i % 3) * 0.25);
        const px = -Math.sin(a), py = Math.cos(a);
        const mx = p.x + Math.cos(a) * L * 0.55 + px * 5, my = p.y - 2 + Math.sin(a) * L * 0.4 + py * 5;
        const mx2 = p.x + Math.cos(a) * L * 0.8 - px * 4, my2 = p.y - 2 + Math.sin(a) * L * 0.5 - py * 4;
        q.beginPath();
        q.moveTo(p.x, p.y);
        q.lineTo(mx, my);
        q.lineTo(mx2, my2);
        q.lineTo(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L * 0.55);
        q.stroke();
      }
      q.strokeStyle = '#ff7a2ad9';
      q.lineWidth = 2.5;
      for (const a of [-0.36, -0.12, 0.08, 0.34]) {
        const L = rx * 0.8;
        q.beginPath();
        q.moveTo(p.x, p.y);
        q.lineTo(p.x + Math.cos(a) * L * 0.5 + 4, p.y + Math.sin(a) * L * 0.35);
        q.lineTo(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L * 0.5);
        q.stroke();
      }

      q.fillStyle = OR;
      q.beginPath();
      const coreR = rx * 0.42;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        const r = coreR * (0.65 + ((i * 37) % 10) / 22);
        const px = p.x + Math.cos(a) * r, py = p.y - 1 + Math.sin(a) * r * 0.45;
        if (i === 0) q.moveTo(px, py); else q.lineTo(px, py);
      }
      q.closePath();
      q.fill();
      q.fillStyle = GD;
      q.beginPath();
      q.ellipse(p.x, p.y - 1, coreR * 0.5, coreR * 0.22, 0, 0, TAU);
      q.fill();

      q.strokeStyle = OR;
      q.lineWidth = 3;
      for (const [a, lf] of [[-0.32, 0.85], [0.05, 0.7], [0.3, 0.95]]) {
        const L = rx * lf;
        const mx = p.x + Math.cos(a) * L * 0.45, my = p.y + Math.sin(a) * L * 0.28;
        q.beginPath();
        q.moveTo(p.x, p.y);
        q.lineTo(mx + 6, my - 3);
        q.lineTo(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L * 0.5);
        q.stroke();
        q.beginPath();
        q.moveTo(mx, my);
        q.lineTo(mx + Math.cos(a + 0.6) * L * 0.3, my + Math.sin(a + 0.6) * L * 0.2);
        q.stroke();
      }
      q.fillStyle = '#fff0c8';
      q.beginPath();
      q.ellipse(p.x, p.y - 1, coreR * 0.28, coreR * 0.12, 0, 0, TAU);
      q.fill();

      q.fillStyle = '#4a3a30';
      for (let i = 0; i < 7; i++) {
        const cx = p.x + (i - 3) * 22;
        const cy = p.y - 10 - (1 - t) * 14 - (i % 2) * 6;
        q.beginPath();
        q.moveTo(cx - 4, cy); q.lineTo(cx, cy - 4); q.lineTo(cx + 4, cy + 1); q.lineTo(cx, cy + 4);
        q.closePath();
        q.fill();
      }
      q.restore();
    } else if (p.kind === 'badge') {
      q.save();
      q.globalAlpha = Math.min(1, t * 2);
      q.translate(p.x, p.y);
      q.transform(1, 0, -0.16, 1, 0, 0);
      q.font = F(900, p.size * 2, 'italic ');
      q.textAlign = 'center';
      q.textBaseline = 'middle';
      q.lineJoin = 'round';
      q.miterLimit = 2;
      const w = q.measureText(p.text).width;
      let subW = 0;
      if (p.sub) {
        q.font = F(700, Math.round(p.size * 1.25), 'italic ');
        subW = q.measureText(p.sub).width;
        q.font = F(900, p.size * 2, 'italic ');
      }
      const bw = Math.max(w, subW) + 34;
      const bh = p.sub ? p.size * 2 + 34 : p.size * 2 + 18;
      roundRectPath(q, -bw / 2, -bh / 2 + 3, bw, bh, 10);
      q.fillStyle = '#17151c73';
      q.fill();
      roundRectPath(q, -bw / 2, -bh / 2, bw, bh, 10);
      q.fillStyle = '#17151ceb';
      q.fill();
      q.strokeStyle = '#c9a24b';
      q.lineWidth = 2;
      q.stroke();
      q.strokeStyle = p.color === PALETTE.cyan ? '#37c8e8' : YL;
      q.lineWidth = 4;
      q.lineCap = 'round';
      q.beginPath();
      q.moveTo(-bw / 2 + 6, -bh / 2 + 6);
      q.lineTo(-bw / 2 + 6, bh / 2 - 6);
      q.stroke();
      q.lineWidth = 5;
      q.strokeStyle = '#17151c';
      q.strokeText(p.text, 0, p.sub ? -8 : 0);
      q.fillStyle = p.color;
      q.fillText(p.text, 0, p.sub ? -8 : 0);
      if (p.sub) {
        q.font = F(700, Math.round(p.size * 1.25), 'italic ');
        q.lineWidth = 4;
        q.strokeText(p.sub, 0, p.size + 6);
        q.fillStyle = '#fff8ea';
        q.fillText(p.sub, 0, p.size + 6);
      }
      q.restore();
    } else if (p.kind === 'dust') {
      q.save();
      q.globalAlpha = t * 0.32;
      q.fillStyle = p.color;
      q.beginPath();
      q.ellipse(p.x, p.y - (1 - t) * 10, p.size * 1.9 * (1.6 - t * 0.6), p.size * 0.85, 0, 0, TAU);
      q.fill();
      q.restore();
    } else {

      q.save();
      q.globalAlpha = Math.min(1, t * 1.5);
      q.fillStyle = p.color;
      q.beginPath();
      q.arc(p.x, p.y, Math.max(0.5, p.size * t), 0, TAU);
      q.fill();
      q.restore();
    }
  }

  if (layer === 'behind') return;
  if (state.hitstop > 0 && state.lastHit && state.lastHit.kind !== 'block') {
    const gx = state.lastHit.x, gy = state.lastHit.y;
    const g = q.createRadialGradient(gx, gy, 8, gx, gy, 145);
    g.addColorStop(0, '#ffb3473d');
    g.addColorStop(1, '#ffb34700');
    q.save();
    q.globalCompositeOperation = 'lighter';
    q.fillStyle = g;
    q.beginPath();
    q.arc(gx, gy, 145, 0, TAU);
    q.fill();
    q.restore();
  }
  for (const pr of state.projectiles) {
    q.save();
    q.globalAlpha = 0.95;

    const glow = q.createRadialGradient(pr.x, pr.y, 4, pr.x, pr.y, 96);
    glow.addColorStop(0, '#ffd97aa6');
    glow.addColorStop(1, '#ffd97a00');
    q.fillStyle = glow;
    q.beginPath();
    q.arc(pr.x, pr.y, 80, 0, TAU);
    q.fill();

    for (const [off, a] of [[-pr.vx * 3, 0.5], [-pr.vx * 6, 0.32], [-pr.vx * 9, 0.18]]) {
      q.strokeStyle = `rgba(255,217,122,${a})`;
      q.lineWidth = 3;
      q.lineCap = 'round';
      q.beginPath();
      q.arc(pr.x + off, pr.y, 53, -Math.PI * 0.55, Math.PI * 0.55);
      q.stroke();
    }

    q.fillStyle = '#ffd97acc';
    for (let i = 0; i < 4; i++) {
      q.beginPath();
      q.arc(pr.x - pr.vx * (2 + i * 2.2) + (i % 2 ? 8 : -8), pr.y + (i - 1.5) * 14, 2.5, 0, TAU);
      q.fill();
    }

    q.fillStyle = '#5a462d38';
    q.beginPath();
    q.ellipse(pr.x, FLOOR_Y - 2, 46, 5, 0, 0, TAU);
    q.fill();
    q.fillStyle = '#d8c9a845';
    q.beginPath();
    q.ellipse(pr.x - pr.vx * 5, FLOOR_Y - 4, 58, 6, 0, 0, TAU);
    q.fill();
    for (let i = 0; i < 5; i++) {
      q.fillStyle = i % 2 ? '#f5ebd455' : '#d8c9a845';
      q.beginPath();
      q.ellipse(pr.x - pr.vx * (2 + i * 1.4), FLOOR_Y - 3 - (i % 3) * 3, 10 + (i % 3) * 6, 4 + (i % 2) * 2, 0, 0, TAU);
      q.fill();
    }
    q.fillStyle = '#fff0c888';
    for (let i = 0; i < 3; i++) { const sx = pr.x - pr.vx * (4 + i * 2) - 17, sy = FLOOR_Y - 5 - (i % 3) * 3, L = 22 + i * 6; q.beginPath(); q.moveTo(sx, sy); q.lineTo(sx + L, sy - 1); q.lineTo(sx + L, sy + 1); q.closePath(); q.fill(); }
    const sgn = pr.vx >= 0 ? 1 : -1;
    q.save();
    q.translate(pr.x, pr.y);
    q.scale(sgn, 1);
    const lune = (R, d, r2) => {
      q.beginPath();
      q.arc(0, 0, R, -Math.PI * 0.6, Math.PI * 0.6);
      q.arc(d, 0, r2, Math.PI * 0.534, -Math.PI * 0.534, true);
      q.closePath();
    };
    q.fillStyle = '#b4782880';
    q.save();
    q.scale(1.28, 1.28);
    lune(67, -13.9, 64.3);
    q.fill();
    q.restore();
    q.fillStyle = '#ff6e14bf';
    q.save();
    q.scale(1.14, 1.14);
    lune(67, -13.9, 64.3);
    q.fill();
    q.restore();
    q.fillStyle = '#ff8c1af2';
    lune(67, -13.9, 64.3);
    q.fill();
    q.strokeStyle = '#fff8ea';
    q.lineWidth = 4;
    q.lineCap = 'round';
    q.beginPath();
    q.arc(0, 0, 67, -Math.PI * 0.58, Math.PI * 0.58);
    q.stroke();
    q.restore();
    q.restore();
  }

  if (state.phase === 'matchEnd') {
    const loser = state.p1.state === 'ko' ? state.p1 : state.p2.state === 'ko' ? state.p2 : null;
    if (loser) {
      for (let i = 0; i < 8; i++) {
        const t = ((state.frame * 0.5 + i * 47) % 120) / 120;
        const big = i < 2;
        q.fillStyle = `rgba(255,${140 + (i % 3) * 30},42,${0.9 * (1 - t)})`;
        q.beginPath();
        q.arc(loser.x - 60 + i * 20 + Math.sin(t * 8 + i) * 6, FLOOR_Y - 10 - t * 70, (big ? 4.5 : 2.5) + t * 2, 0, TAU);
        q.fill();
      }
      for (let i = 0; i < 3; i++) {
        const t = ((state.frame * 0.3 + i * 61) % 90) / 90;
        q.fillStyle = `rgba(216,201,168,${0.3 * (1 - t)})`;
        q.beginPath();
        q.arc(loser.x - 40 + i * 40, FLOOR_Y - 4 - t * 10, 6 + t * 10, 0, TAU);
        q.fill();
      }
      const winner = state.p1.state === 'ko' ? state.p2 : state.p2.state === 'ko' ? state.p1 : null;
      if (winner) {
        for (let i = 0; i < 3; i++) {
          const t = ((state.frame * 0.4 + i * 53) % 110) / 110;
          q.fillStyle = `rgba(255,150,60,${0.7 * (1 - t)})`;
          q.beginPath();
          q.arc(winner.x + winner.facing * (10 + i * 18) + Math.sin(t * 6 + i) * 4, FLOOR_Y - 20 - t * 90, 2.5 + t * 1.5, 0, TAU);
          q.fill();
        }
      }
    }
  }
}

export function drawFlash(ctx, state, hit) {
  if (!state.flash || state.flash <= 0) return;
  const a = Math.min(1, state.flash);
  const g = ctx.createRadialGradient(640, 400, 220, 640, 400, 780);
  g.addColorStop(0, '#ffbe5a00');
  g.addColorStop(1, `rgba(255,150,40,${0.40 * a})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  if (hit && state.lastHit && state.lastHit.kind !== 'block') {
    const dir = state.lastHit.dir || 1;

    ctx.globalAlpha = 0.5 * a;
    ctx.fillStyle = GD;
    ctx.beginPath();
    ctx.moveTo(hit.x, hit.y);
    ctx.lineTo(hit.x - dir * 46, hit.y - 6);
    ctx.lineTo(hit.x - dir * 46, hit.y + 6);
    ctx.closePath();
    ctx.fill();

    const streaks = [
      [0, 170, 8], [0.28, 130, 6], [-0.3, 120, 6],
      [Math.PI - 0.35, 62, 5], [Math.PI + 0.3, 54, 5],
      [-Math.PI / 2 - 0.25, 78, 3.5], [-Math.PI / 2 + 0.3, 64, 3],
    ];
    for (const [off, len, w] of streaks) {
      const ang = (dir > 0 ? 0 : Math.PI) + off;
      const ux = Math.cos(ang), uy = Math.sin(ang);
      const px = -uy, py = ux;
      const bx = hit.x + ux * 30, by = hit.y + uy * 30;
      const tx = hit.x + ux * (30 + len), ty = hit.y + uy * (30 + len);
      ctx.globalAlpha = 0.7 * a;
      ctx.fillStyle = AM;
      ctx.beginPath();
      ctx.moveTo(bx - px * w, by - py * w);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx + px * w, by + py * w);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 0.9 * a;
      ctx.fillStyle = '#fff8ea';
      ctx.beginPath();
      ctx.moveTo(bx - px * w * 0.45, by - py * w * 0.45);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx + px * w * 0.45, by + py * w * 0.45);
      ctx.closePath();
      ctx.fill();
    }

    for (let i = 0; i < 7; i++) {
      const fx = hit.x + dir * (70 + i * 14) + ((i % 2) ? 8 : -8);
      const fy = hit.y - 24 - ((i * 29) % 46);
      ctx.globalAlpha = 0.95 * a;
      ctx.fillStyle = i % 2 ? OR : YL;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(0.4 + i * 0.3);
      const fs = 3 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, -fs * 1.8); ctx.lineTo(fs, 0); ctx.lineTo(0, fs * 1.8); ctx.lineTo(-fs, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#17151ce6';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < 11; i++) {
      const ang = (i / 11) * TAU + 0.6;
      const r = 60 + ((i * 43) % 90);
      const sx = hit.x + Math.cos(ang) * r * 0.8 + dir * 40;
      const sy = hit.y + (Math.sin(ang) * 0.6 - 0.25) * r;
      ctx.globalAlpha = 0.9 * a;
      ctx.fillStyle = i % 2 ? OR : YL;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(ang + 0.5);
      const s = 3 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.8); ctx.lineTo(s, 0); ctx.lineTo(0, s * 1.8); ctx.lineTo(-s, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function addParticle(state, p) {
  state.particles.push({
    x: p.x, y: p.y, vx: p.vx || 0, vy: p.vy || 0,
    life: p.life, maxLife: p.life, kind: p.kind || 'spark',
    size: p.size || 4, color: p.color || PALETTE.gold, grav: p.grav ?? 0,
    text: p.text || '', sub: p.sub || '', rot: p.rot || 0, vr: p.vr || 0, dir: p.dir || 1,
    behind: !!p.behind, points: p.points || 0, rim: !!p.rim, al: p.al || 0,
  });
}

export function roundRectPath(ctx, x, y, w, h, r) {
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

function burst(state, x, y, n, color, speed, life, size) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.35;
    const v = speed * (0.5 + ((i * 37) % 10) / 14);
    addParticle(state, {
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1,
      life: life - ((i * 13) % 8), size: size * (0.7 + ((i * 29) % 10) / 22),
      color, grav: 0.12, kind: 'spark',
    });
  }
}

const F=(w,s,i='')=>i+w+' '+s+'px system-ui,sans-serif';
const TAU = Math.PI * 2;
