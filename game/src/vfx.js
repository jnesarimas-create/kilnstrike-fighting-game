

import { FLOOR_Y, PALETTE } from './config.js';

function addParticle(state, p) {
  state.particles.push({
    x: p.x, y: p.y, vx: p.vx || 0, vy: p.vy || 0,
    life: p.life, maxLife: p.life, kind: p.kind || 'spark',
    size: p.size || 4, color: p.color || PALETTE.gold, grav: p.grav ?? 0,
    text: p.text || '', rot: p.rot || 0, vr: p.vr || 0, dir: p.dir || 1,
    behind: !!p.behind,
  });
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

function burst(state, x, y, n, color, speed, life, size) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.35;
    const v = speed * (0.5 + ((i * 37) % 10) / 14);
    addParticle(state, {
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1,
      life: life - ((i * 13) % 8), size: size * (0.7 + ((i * 29) % 10) / 22),
      color, grav: 0.12, kind: 'spark',
    });
  }
}

export function handleEvents(state) {
  for (const e of state.events) {
    if (e.type === 'hit' || e.type === 'counter') {

      // Rev 8: outer flare layers draw BEHIND the fighters so Mara's glaive
      // blades pierce visibly into the strike; only the white core stays front.
      addParticle(state, { x: e.x, y: e.y, life: 16, size: 46, color: '#ff7a2a', kind: 'star', dir: e.dir || 1, behind: true });
      addParticle(state, { x: e.x, y: e.y, life: 14, size: 34, color: '#ffd97a', kind: 'star', dir: e.dir || 1, behind: true });
      addParticle(state, { x: e.x, y: e.y, life: 10, size: 22, color: '#ffffff', kind: 'star', dir: e.dir || 1 });
      burst(state, e.x, e.y, 12, '#f2b234', 5.5, 22, 5);
      burst(state, e.x, e.y, 6, '#ff7a2a', 3.2, 30, 4);
      for (let i = 0; i < 4; i++) {
        addParticle(state, {
          x: e.x + (i - 1.5) * 22, y: e.y + 26, vx: (i - 1.5) * 0.8, vy: -2.4 - i * 0.3,
          life: 34, size: 4, color: '#ff9a3c', grav: 0.16, kind: 'ember',
        });
      }
      if (e.type === 'counter') {

        const bx = Math.max(320, Math.min(960, e.x + 90));
        addParticle(state, { x: bx, y: 300, life: 46, size: 15, color: '#ffd97a', kind: 'badge', text: 'COUNTER!' });
        addParticle(state, { x: bx, y: 328, life: 46, size: 12, color: '#ffffff', kind: 'badge', text: '2 HIT' });
      }

      const att = [state.p1, state.p2].find((f) => f.facing === (e.dir || 1));
      if (att) {
        for (let i = 0; i < 5; i++) {
          addParticle(state, {
            x: att.x - att.facing * (30 + i * 11), y: FLOOR_Y - 2 - (i % 3) * 5, vx: -att.facing * (1 + i * 0.4),
            vy: -0.5 - (i % 2) * 0.5, life: 20 + i * 3, size: 8 + (i % 3) * 3, color: '#d8c9a8', kind: 'dust', behind: true,
          });
        }
      }

      for (let i = 0; i < 3; i++) {
        addParticle(state, {
          x: e.x - (e.dir || 1) * (10 + i * 14), y: e.y + (i - 1) * 8, vx: -(e.dir || 1) * (1 + i * 0.5),
          vy: -0.8, life: 20, size: 3, color: '#ffd447', grav: 0.1, kind: 'ember',
        });
      }
      state.shake = Math.max(state.shake, e.counter ? 7 : 5);
      state.flash = 1;
      state.lastHit = { x: e.x, y: e.y, dir: e.dir || 1, kind: e.type };
    } else if (e.type === 'block') {

      // Rev 8: tight crescent (was 72) — rim flush on Tark's gauntlet nose,
      // centre flash on Mara's shaft (measured: nose scr 668, centre scr 719).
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

      for (let i = 0; i < 4; i++) {
        addParticle(state, {
          x: (e.bx || e.x) - (e.dir || 1) * i * 12, y: (e.by || FLOOR_Y) - 2 - (i % 2) * 6, vx: -(e.dir || 1) * (0.8 + i * 0.3),
          vy: -0.4 - (i % 2) * 0.5, life: 22 + i * 4, size: 9 + (i % 2) * 4, color: '#d8c9a8', kind: 'dust', behind: true,
        });
      }

      addParticle(state, {
        x: e.x + (e.dir || 1) * 76, y: e.y + 14, life: 16, size: 32,
        color: '#ff9a3c', kind: 'fisttrail', dir: e.dir || 1,
      });

      addParticle(state, { x: e.x, y: 300, life: 40, size: 13, color: PALETTE.cyan, kind: 'badge', text: 'BLOCKED' });
      state.shake = Math.max(state.shake, 2);
      state.flash = Math.max(state.flash || 0, 0.35);
      state.lastHit = { x: e.x, y: e.y, dir: e.dir || 1, kind: 'block' };
    } else if (e.type === 'throw') {
      burst(state, e.x, e.y, 10, '#e8e2d2', 4, 20, 5);
      addParticle(state, { x: e.x, y: e.y - 70, life: 36, size: 13, color: '#ffffff', kind: 'badge', text: 'THROW!' });
    } else if (e.type === 'tech') {
      addParticle(state, { x: e.x, y: e.y - 70, life: 36, size: 13, color: '#9adcff', kind: 'badge', text: 'TECH!' });
    } else if (e.type === 'whiff') {
      if (e.move === 'cinder-slam') {

        addParticle(state, { x: e.x, y: FLOOR_Y - 2, life: 70, size: 110, color: '#ff9a3c', kind: 'crack' });
        for (let i = 0; i < 5; i++) {
          addParticle(state, {
            x: e.x + (i - 2) * 18, y: FLOOR_Y - 8 - (i % 3) * 5, vx: (i - 2) * 0.4, vy: -1.4 - (i % 2) * 0.4,
            life: 26 + i * 3, size: 8 + (i % 3) * 3, color: '#cbbda8', kind: 'dust', behind: true,
          });
        }

        // Rev 8: 3 wispy ivory vapour curls (2 over the crater cracks, 1 at the
        // gauntlet vent) instead of 7 round grey bubbles.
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
          life: 18 + i * 2, size: 8 + (i % 3) * 3, color: '#d8c9a8', kind: 'dust', behind: true,
        });
      }
    } else if (e.type === 'ko') {
      burst(state, e.x, e.y, 20, '#ffd97a', 7, 30, 6);
      burst(state, e.x, e.y, 10, '#ff7a2a', 4, 40, 5);
    }
  }
}

export function drawFlash(ctx, state, hit) {
  if (!state.flash || state.flash <= 0) return;
  const a = Math.min(1, state.flash);
  const g = ctx.createRadialGradient(640, 400, 220, 640, 400, 780);
  g.addColorStop(0, 'rgba(255,190,90,0)');
  g.addColorStop(1, `rgba(255,150,40,${0.40 * a})`);
  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  if (hit && state.lastHit && state.lastHit.kind !== 'block') {
    const dir = state.lastHit.dir || 1;

    ctx.globalAlpha = 0.5 * a;
    ctx.fillStyle = '#ffd97a';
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
      ctx.fillStyle = '#ff9a3c';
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
      ctx.fillStyle = i % 2 ? '#ff7a2a' : '#ffd447';
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(0.4 + i * 0.3);
      const fs = 3 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(0, -fs * 1.8); ctx.lineTo(fs, 0); ctx.lineTo(0, fs * 1.8); ctx.lineTo(-fs, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(23,21,28,0.9)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < 11; i++) {
      const ang = (i / 11) * Math.PI * 2 + 0.6;
      const r = 60 + ((i * 43) % 90);
      const sx = hit.x + Math.cos(ang) * r * 0.8 + dir * 40;
      const sy = hit.y + (Math.sin(ang) * 0.6 - 0.25) * r;
      ctx.globalAlpha = 0.9 * a;
      ctx.fillStyle = i % 2 ? '#ff7a2a' : '#ffd447';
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

export function drawVfx(ctx, state, layer = 'front') {
  for (const p of state.particles) {
    if (!!p.behind !== (layer === 'behind')) continue;
    const t = p.life / p.maxLife;
    if (p.kind === 'star') {

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, t * 1.6);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      const spikes = 8;
      const r1 = p.size * (0.4 + 0.6 * t);
      const r2 = r1 * 0.42;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? r1 : r2;
        const a = (i / (spikes * 2)) * Math.PI * 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      if (p.dir) {
        ctx.strokeStyle = `rgba(217,180,92,${0.75 * t})`;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        const a0 = p.dir > 0 ? Math.PI - 0.8 : -0.8;
        ctx.beginPath();
        ctx.arc(0, 0, r1 * 1.15, a0, a0 + 1.6);
        ctx.stroke();
      }
      ctx.restore();
    } else if (p.kind === 'diamond') {

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.fillStyle = p.color;
      const r = p.size * (0.5 + 0.5 * t);
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(r * 0.7, 0); ctx.lineTo(0, r); ctx.lineTo(-r * 0.7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'steam') {

      // Rev 8: wispy S-curved vapour ribbon — tapering circles along a sine rise.
      ctx.save();
      ctx.fillStyle = p.color;
      for (let k = 0; k < 5; k++) {
        const f = k / 4;
        const cx = p.x + Math.sin(f * Math.PI * 1.1 + p.rot) * 7 * (1 - f * 0.3);
        const cy = p.y - f * 40 * (0.7 + 0.3 * t);
        ctx.globalAlpha = t * 0.72 * (1 - f * 0.5);
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(0.8, p.size * (0.75 - f * 0.45)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (p.kind === 'shield') {

      const centre = p.dir > 0 ? 0 : Math.PI;
      const r = p.size * (0.7 + 0.3 * t);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(90,200,255,0.3)';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.arc(0, 0, r, centre - Math.PI * 0.48, centre + Math.PI * 0.48);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(140,225,255,0.8)';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(0, 0, r, centre - Math.PI * 0.46, centre + Math.PI * 0.46);
      ctx.stroke();
      ctx.strokeStyle = '#eafcff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, centre - Math.PI * 0.42, centre + Math.PI * 0.42);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'fisttrail') {
      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 1.8);
      ctx.lineCap = 'round';
      const centre = p.dir > 0 ? 0 : Math.PI;
      ctx.strokeStyle = '#ff9a3c';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, centre - Math.PI * 0.45, centre + Math.PI * 0.45);
      ctx.stroke();
      ctx.strokeStyle = '#ffd447';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.68, centre - Math.PI * 0.4, centre + Math.PI * 0.4);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'crack') {

      ctx.save();
      ctx.globalAlpha = t * 0.95;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      const rx = p.size * 0.95;

      ctx.fillStyle = '#2b1a10';
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const r = rx * 0.7 * (0.8 + ((i * 41) % 10) / 30);
        const px = p.x + Math.cos(a) * r, py = p.y + 1 + Math.sin(a) * r * 0.22;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      const crackAngles = [-0.5, -0.28, -0.12, 0.08, 0.22, 0.42, Math.PI * 0.92];
      ctx.strokeStyle = '#1c0f08';
      ctx.lineWidth = 3;
      for (let i = 0; i < crackAngles.length; i++) {
        const a = crackAngles[i];
        const L = rx * (0.9 + (i % 3) * 0.22);
        const px = -Math.sin(a), py = Math.cos(a);
        const mx = p.x + Math.cos(a) * L * 0.55 + px * 5, my = p.y - 2 + Math.sin(a) * L * 0.4 + py * 5;
        const mx2 = p.x + Math.cos(a) * L * 0.8 - px * 4, my2 = p.y - 2 + Math.sin(a) * L * 0.5 - py * 4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mx, my);
        ctx.lineTo(mx2, my2);
        ctx.lineTo(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L * 0.55);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,122,42,0.7)';
      ctx.lineWidth = 1.5;
      for (const a of [-0.28, 0.22]) {
        const L = rx * 0.8;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + Math.cos(a) * L * 0.5 + 4, p.y + Math.sin(a) * L * 0.35);
        ctx.lineTo(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L * 0.5);
        ctx.stroke();
      }

      ctx.fillStyle = '#ff7a2a';
      ctx.beginPath();
      const coreR = rx * 0.42;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = coreR * (0.65 + ((i * 37) % 10) / 22);
        const px = p.x + Math.cos(a) * r, py = p.y - 1 + Math.sin(a) * r * 0.45;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 1, coreR * 0.5, coreR * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ff7a2a';
      ctx.lineWidth = 3;
      for (const [a, lf] of [[-0.32, 0.85], [0.05, 0.7], [0.3, 0.95]]) {
        const L = rx * lf;
        const mx = p.x + Math.cos(a) * L * 0.45, my = p.y + Math.sin(a) * L * 0.28;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mx + 6, my - 3);
        ctx.lineTo(p.x + Math.cos(a) * L, p.y + Math.sin(a) * L * 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + Math.cos(a + 0.6) * L * 0.3, my + Math.sin(a + 0.6) * L * 0.2);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff0c8';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 1, coreR * 0.28, coreR * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4a3a30';
      for (let i = 0; i < 7; i++) {
        const cx = p.x + (i - 3) * 22;
        const cy = p.y - 10 - (1 - t) * 14 - (i % 2) * 6;
        ctx.beginPath();
        ctx.moveTo(cx - 4, cy); ctx.lineTo(cx, cy - 4); ctx.lineTo(cx + 4, cy + 1); ctx.lineTo(cx, cy + 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (p.kind === 'badge') {

      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 2);
      ctx.font = `900 ${p.size * 2}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      const w = ctx.measureText(p.text).width;
      const padX = 16, padY = 9;
      roundRectPath(ctx, p.x - w / 2 - padX, p.y - p.size - padY + 3, w + padX * 2, p.size * 2 + padY * 2, 10);
      ctx.fillStyle = 'rgba(23,21,28,0.45)';
      ctx.fill();
      roundRectPath(ctx, p.x - w / 2 - padX, p.y - p.size - padY, w + padX * 2, p.size * 2 + padY * 2, 10);
      ctx.fillStyle = 'rgba(23,21,28,0.92)';
      ctx.fill();
      ctx.strokeStyle = '#c9a24b';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#17151c';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);

      if (p.text === 'COUNTER!') {
        ctx.strokeStyle = '#ffd447';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x - w / 2 - padX + 5, p.y - p.size - padY + 6);
        ctx.lineTo(p.x - w / 2 - padX + 5, p.y + p.size + padY - 6);
        ctx.stroke();
      }
      ctx.restore();
    } else if (p.kind === 'dust') {
      ctx.save();
      ctx.globalAlpha = t * 0.32;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - (1 - t) * 10, p.size * 1.9 * (1.6 - t * 0.6), p.size * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {

      ctx.save();
      ctx.globalAlpha = Math.min(1, t * 1.5);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size * t), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  if (layer === 'behind') return;
  for (const pr of state.projectiles) {
    ctx.save();
    ctx.globalAlpha = 0.95;

    const glow = ctx.createRadialGradient(pr.x, pr.y, 4, pr.x, pr.y, 80);
    glow.addColorStop(0, 'rgba(255,217,122,0.65)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, 80, 0, Math.PI * 2);
    ctx.fill();

    for (const [off, a] of [[-pr.vx * 3, 0.5], [-pr.vx * 6, 0.32], [-pr.vx * 9, 0.18]]) {
      ctx.strokeStyle = `rgba(255,217,122,${a})`;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(pr.x + off, pr.y, 44, -Math.PI * 0.55, Math.PI * 0.55);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255,217,122,0.8)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(pr.x - pr.vx * (2 + i * 2.2) + (i % 2 ? 8 : -8), pr.y + (i - 1.5) * 14, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const sgn = pr.vx >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.scale(sgn, 1);
    const lune = (R, d, r2) => {
      ctx.beginPath();
      ctx.arc(0, 0, R, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.arc(d, 0, r2, Math.PI * 0.534, -Math.PI * 0.534, true);
      ctx.closePath();
    };
    ctx.fillStyle = 'rgba(180,120,40,0.5)';
    ctx.save();
    ctx.scale(1.15, 1.15);
    lune(56, -11.6, 53.6);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,140,26,0.95)';
    lune(56, -11.6, 53.6);
    ctx.fill();
    ctx.strokeStyle = '#fff8ea';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 56, -Math.PI * 0.58, Math.PI * 0.58);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  if (state.phase === 'matchEnd') {
    const loser = state.p1.state === 'ko' ? state.p1 : state.p2.state === 'ko' ? state.p2 : null;
    if (loser) {
      for (let i = 0; i < 8; i++) {
        const t = ((state.frame * 0.5 + i * 47) % 120) / 120;
        const big = i < 2;
        ctx.fillStyle = `rgba(255,${140 + (i % 3) * 30},42,${0.9 * (1 - t)})`;
        ctx.beginPath();
        ctx.arc(loser.x - 60 + i * 20 + Math.sin(t * 8 + i) * 6, FLOOR_Y - 10 - t * 70, (big ? 4.5 : 2.5) + t * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 3; i++) {
        const t = ((state.frame * 0.3 + i * 61) % 90) / 90;
        ctx.fillStyle = `rgba(216,201,168,${0.3 * (1 - t)})`;
        ctx.beginPath();
        ctx.arc(loser.x - 40 + i * 40, FLOOR_Y - 4 - t * 10, 6 + t * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      const winner = state.p1.state === 'ko' ? state.p2 : state.p2.state === 'ko' ? state.p1 : null;
      if (winner) {
        for (let i = 0; i < 3; i++) {
          const t = ((state.frame * 0.4 + i * 53) % 110) / 110;
          ctx.fillStyle = `rgba(255,150,60,${0.7 * (1 - t)})`;
          ctx.beginPath();
          ctx.arc(winner.x + winner.facing * (10 + i * 18) + Math.sin(t * 6 + i) * 4, FLOOR_Y - 20 - t * 90, 2.5 + t * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}
