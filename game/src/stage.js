

import { ARENA_W, ARENA_H, FLOOR_Y, PALETTE } from './config.js';


export function drawStage(ctx, state) {
  const frame = state.frame;
  const shakeX = state.shake ? (Math.sin(frame * 2.7) * state.shake * 0.5) : 0;
  const shakeY = state.shake ? (Math.cos(frame * 3.1) * state.shake * 0.4) : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, ARENA_W + 40, FLOOR_Y + 20);

  const sun = ctx.createRadialGradient(1060, 110, 10, 1060, 110, 260);
  sun.addColorStop(0, '#ffecb4d9');
  sun.addColorStop(1, '#ffecb400');
  ctx.fillStyle = sun;
  ctx.fillRect(760, -40, 560, 420);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath();
  ctx.arc(1060, 110, 42, 0, TAU);
  ctx.fill();

  const drift = (frame * 0.12) % 1400;
  cloud(ctx, 180 - drift * 0.4 + (drift > 700 ? 1400 : 0), 92, 1.0, 0.9);
  cloud(ctx, 640 - drift * 0.55 + (drift > 700 ? 1400 : 0), 150, 1.3, 0.8);
  cloud(ctx, 1080 - drift * 0.3 + (drift > 700 ? 1400 : 0), 70, 0.8, 0.85);
  cloud(ctx, 420 - drift * 0.5 + (drift > 700 ? 1400 : 0), 210, 0.9, 0.6);
  cloud(ctx, 900 - drift * 0.45 + (drift > 700 ? 1400 : 0), 240, 1.1, 0.55);

  ctx.fillStyle = '#ffd6961a';
  ctx.fillRect(-20, 380, ARENA_W + 40, 70);
  ctx.fillStyle = '#6e787329';
  ctx.fillRect(1084, 424, 22, 48);
  ctx.fillRect(1078, 404, 34, 20);
  ctx.fillRect(1082, 388, 26, 16);
  ctx.beginPath();
  ctx.moveTo(1078, 388); ctx.lineTo(1095, 372); ctx.lineTo(1112, 388); ctx.closePath();
  ctx.fill();
  ctx.fillRect(1120, 400, 8, 72);
  ctx.fillRect(1136, 408, 8, 64);
  ctx.fillStyle = '#f0eade33';
  for (let i = 0; i < 3; i++) {
    const t = ((frame * 0.2 + i * 40) % 120) / 120;
    ctx.beginPath();
    ctx.arc(1124 + Math.sin(t * 5 + i) * 5, 396 - t * 40, 4 + t * 6, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#6e787329';

  ctx.fillRect(196, 412, 16, 60);
  ctx.beginPath();
  ctx.moveTo(192, 412); ctx.lineTo(204, 400); ctx.lineTo(216, 412); ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ff963c1f';
  for (const [mx, my] of [[320, 190], [760, 240], [1150, 210]]) {
    ctx.beginPath();
    ctx.arc(mx + Math.sin(frame * 0.02 + mx) * 6, my + Math.sin(frame * 0.03 + my) * 4, 2.5, 0, TAU);
    ctx.fill();
  }

  ridge(ctx, 470, 90, '#a3ada6', 1.3);
  ridge(ctx, 505, 100, '#939e96', 2.7);
  ridge(ctx, 540, 70, '#828d85', 4.1);

  const mist = ctx.createLinearGradient(0, 505, 0, 585);
  mist.addColorStop(0, '#f6efdf00');
  mist.addColorStop(0.45, '#f6efdfa6');
  mist.addColorStop(1, '#f6efdf00');
  ctx.fillStyle = mist;
  ctx.fillRect(-20, 505, ARENA_W + 40, 80);

  ctx.fillStyle = '#c3ab87';
  ctx.fillRect(-20, 556, ARENA_W + 40, 112);

  ctx.fillStyle = '#e0d0b4';
  ctx.fillRect(-20, 552, ARENA_W + 40, 6);
  ctx.fillStyle = '#d6c4a4';
  ctx.fillRect(-20, 556, ARENA_W + 40, 10);
  ctx.fillStyle = '#5a462d59';
  ctx.fillRect(-20, 558, ARENA_W + 40, 2);
  ctx.fillStyle = '#5a462d4d';
  ctx.fillRect(-20, 566, ARENA_W + 40, 3);
  ctx.strokeStyle = '#5a462d47';
  ctx.lineWidth = 1.5;
  for (const y of [596, 626]) {
    ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(ARENA_W + 20, y); ctx.stroke();
  }

  for (let x = 100; x < ARENA_W; x += 200) {
    ctx.fillStyle = '#a98f6d';
    ctx.beginPath();
    ctx.moveTo(x - 34, 648);
    ctx.lineTo(x - 34, 606);
    ctx.quadraticCurveTo(x - 34, 578, x, 578);
    ctx.quadraticCurveTo(x + 34, 578, x + 34, 606);
    ctx.lineTo(x + 34, 648);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3c28164f';
    ctx.beginPath();
    ctx.moveTo(x - 24, 648);
    ctx.lineTo(x - 24, 608);
    ctx.quadraticCurveTo(x - 24, 588, x, 588);
    ctx.quadraticCurveTo(x + 24, 588, x + 24, 608);
    ctx.lineTo(x + 24, 648);
    ctx.closePath();
    ctx.fill();
  }

  for (let x = 0; x <= ARENA_W; x += 160) {
    ctx.fillStyle = '#d6c4a4';
    ctx.fillRect(x - 7, 566, 14, 102);
    ctx.fillStyle = '#b39a72';
    ctx.fillRect(x - 10, 566, 20, 6);
    ctx.fillStyle = '#5a462d40';
    ctx.fillRect(x + 7, 572, 3, 96);
    ctx.fillStyle = '#5a462d47';
    ctx.fillRect(x - 3, 574, 2, 92);
    ctx.fillRect(x + 1, 574, 2, 92);
  }

  for (let x = 100; x < ARENA_W; x += 200) {
    const ag = ctx.createRadialGradient(x, 596, 2, x, 596, 26);
    ag.addColorStop(0, '#ffca6a47');
    ag.addColorStop(1, '#ffca6a00');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(x, 596, 26, 0, TAU);
    ctx.fill();
  }

  const wallShade = ctx.createLinearGradient(0, 620, 0, 668);
  wallShade.addColorStop(0, '#3c281600');
  wallShade.addColorStop(1, '#3c281659');
  ctx.fillStyle = wallShade;
  ctx.fillRect(-20, 620, ARENA_W + 40, 48);

  const kilnShade = ctx.createLinearGradient(163, 0, 247, 0);
  kilnShade.addColorStop(0, '#6b4e3a');
  kilnShade.addColorStop(0.5, '#a87f60');
  kilnShade.addColorStop(1, '#5e4636');
  ctx.fillStyle = kilnShade;
  ctx.beginPath();
  ctx.moveTo(163, 668); ctx.lineTo(163, 572); ctx.quadraticCurveTo(163, 512, 205, 512);
  ctx.quadraticCurveTo(247, 512, 247, 572); ctx.lineTo(247, 668); ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#3c231459';
  ctx.lineWidth = 2;
  for (const y of [540, 570, 600, 630]) {
    ctx.beginPath(); ctx.moveTo(165, y); ctx.quadraticCurveTo(205, y + 4, 245, y); ctx.stroke();
  }
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const y = 540 + i * 30;
    for (let x = 172; x < 242; x += 14) {
      ctx.beginPath(); ctx.moveTo(x + (i % 2) * 7, y); ctx.lineTo(x + (i % 2) * 7, y + 8); ctx.stroke();
    }
  }
  const kilnFire = ctx.createLinearGradient(205, 0, 247, 0);
  kilnFire.addColorStop(0, '#ff9a3c00');
  kilnFire.addColorStop(1, '#ff9a3c29');
  ctx.fillStyle = kilnFire;
  ctx.fillRect(205, 512, 42, 156);

  ctx.fillStyle = PALETTE.kilnDark;
  ctx.fillRect(197, 492, 16, 24);
  ctx.fillStyle = '#ff9a3c';
  ctx.fillRect(197, 492, 16, 4);

  ctx.fillStyle = PALETTE.kilnDark;
  ctx.beginPath();
  ctx.moveTo(187, 640); ctx.lineTo(187, 600); ctx.quadraticCurveTo(205, 582, 223, 600);
  ctx.lineTo(223, 640); ctx.closePath();
  ctx.fill();
  const fire = ctx.createRadialGradient(205, 632, 2, 205, 632, 18);
  fire.addColorStop(0, '#ffe08a');
  fire.addColorStop(0.6, '#ff9a3c');
  fire.addColorStop(1, '#ff7a2a00');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(205, 630, 16, 0, TAU);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const t = ((frame * 0.35 + i * 46) % 184) / 184;
    ctx.fillStyle = `rgba(240,234,222,${0.35 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(205 + Math.sin(t * 9 + i) * 8 + t * 14, 492 - t * 150, 10 + t * 16, 0, TAU);
    ctx.fill();
  }

  const bounce = ctx.createRadialGradient(255, 690, 4, 255, 690, 110);
  bounce.addColorStop(0, '#ff9a3c47');
  bounce.addColorStop(1, '#ff9a3c00');
  ctx.fillStyle = bounce;
  ctx.beginPath();
  ctx.ellipse(255, 700, 110, 34, 0, 0, TAU);
  ctx.fill();

  ctx.fillStyle = '#7d6248';
  ctx.fillRect(1041, 588, 8, 80);
  ctx.fillRect(1101, 588, 8, 80);
  ctx.fillStyle = '#8a6f52';
  ctx.fillRect(1037, 600, 76, 6);
  ctx.fillRect(1037, 630, 76, 6);
  ctx.fillRect(1037, 660, 76, 6);
  const vessels = [

    [1053, 600, 'amphora', '#b85c38'], [1079, 600, 'bowl', '#e8dcc0'], [1101, 600, 'jar', '#9aa58a'],
    [1053, 630, 'jar', '#c98a5e'], [1079, 630, 'amphora', '#a87f60'], [1101, 630, 'bowl', '#d8c9a8'],
    [1053, 660, 'bowl', '#9aa58a'], [1079, 660, 'jar', '#b85c38'], [1101, 660, 'amphora', '#c98a5e'],
  ];
  for (const [vx, vy, kind, col] of vessels) {
    ctx.fillStyle = col;
    if (kind === 'amphora') {
      ctx.beginPath();
      ctx.moveTo(vx - 4, vy - 2);
      ctx.lineTo(vx - 4, vy - 14);
      ctx.quadraticCurveTo(vx - 11, vy - 8, vx - 9, vy - 2);
      ctx.lineTo(vx - 9, vy + 4);
      ctx.quadraticCurveTo(vx, vy + 8, vx + 9, vy + 4);
      ctx.lineTo(vx + 9, vy - 2);
      ctx.quadraticCurveTo(vx + 11, vy - 8, vx + 4, vy - 14);
      ctx.lineTo(vx + 4, vy - 2);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 'bowl') {
      ctx.beginPath();
      ctx.moveTo(vx - 12, vy - 8);
      ctx.quadraticCurveTo(vx - 12, vy + 2, vx, vy + 2);
      ctx.quadraticCurveTo(vx + 12, vy + 2, vx + 12, vy - 8);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(vx, vy - 4, 9, 8, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(vx - 4, vy - 14, 8, 4);
    }

    ctx.strokeStyle = '#fff8eabf';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (kind === 'bowl') ctx.ellipse(vx, vy - 8, 10, 2.5, 0, Math.PI, TAU);
    else ctx.ellipse(vx, vy - 12, 6, 2, 0, Math.PI, TAU);
    ctx.stroke();
  }

  stoneLantern(ctx, 168);
  stoneLantern(ctx, 1120);

  ctx.fillStyle = PALETTE.tileLight;
  ctx.fillRect(-20, FLOOR_Y, ARENA_W + 40, ARENA_H - FLOOR_Y + 20);

  const colW = 160, rowH = 34;
  for (let cx = 0; cx < 8; cx++) {
    for (let ry = 0; ry < 4; ry++) {
      const h = hash(cx * 31 + ry * 17);
      if (h < 0.5) {
        ctx.fillStyle = `rgba(90,70,45,${0.03 + h * 0.09})`;
        ctx.fillRect(cx * colW, FLOOR_Y + ry * rowH, colW, rowH);
      } else {
        ctx.fillStyle = `rgba(255,248,234,${(h - 0.5) * 0.10})`;
        ctx.fillRect(cx * colW, FLOOR_Y + ry * rowH, colW, rowH);
      }
    }
  }

  ctx.fillStyle = '#5a462d29';
  for (let i = 0; i < 90; i++) {
    const sx = hash(i * 3 + 1) * ARENA_W;
    const sy = FLOOR_Y + hash(i * 7 + 2) * (ARENA_H - FLOOR_Y);
    ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.strokeStyle = '#5a462d59';
  ctx.lineWidth = 1;
  for (const [cx, cy, dx, dy] of [[260, 700, 34, 12], [700, 740, -28, 10], [1020, 712, 30, -8], [520, 770, 26, 8]]) {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dx * 0.5, cy + dy * 0.5 + 3);
    ctx.lineTo(cx + dx, cy + dy);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.tileLine;
  ctx.lineWidth = 2;
  for (let x = 0; x <= ARENA_W; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, FLOOR_Y); ctx.lineTo(x + (x - 640) * 0.12, ARENA_H); ctx.stroke();
  }
  for (let y = FLOOR_Y + 28; y < ARENA_H; y += 34) {
    ctx.beginPath(); ctx.moveTo(-20, y); ctx.lineTo(ARENA_W + 20, y); ctx.stroke();
  }

  ctx.fillStyle = '#5a462d4d';
  ctx.fillRect(-20, ARENA_H - 12, ARENA_W + 40, 12);
  ctx.fillStyle = '#c9a24b';
  ctx.fillRect(-20, ARENA_H - 14, ARENA_W + 40, 2);

  const sunwash = ctx.createLinearGradient(0, FLOOR_Y, 0, ARENA_H);
  sunwash.addColorStop(0, '#ffdc961a');
  sunwash.addColorStop(1, '#ffdc9600');
  ctx.fillStyle = sunwash;
  ctx.fillRect(-20, FLOOR_Y, ARENA_W + 40, ARENA_H - FLOOR_Y + 20);

  const kilnGlow = ctx.createRadialGradient(205, 700, 4, 205, 700, 130);
  kilnGlow.addColorStop(0, '#ff9a3c1f');
  kilnGlow.addColorStop(1, '#ff9a3c00');
  ctx.fillStyle = kilnGlow;
  ctx.beginPath();
  ctx.ellipse(205, 700, 130, 40, 0, 0, TAU);
  ctx.fill();

  ctx.strokeStyle = '#9b7f52';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 742, 150, 26, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 742, 96, 16, 0, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#3c281633'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(640, 745, 146, 23, 0, 0, TAU); ctx.stroke();

  const wash = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 40);
  wash.addColorStop(0, '#5a462d2e');
  wash.addColorStop(1, '#5a462d00');
  ctx.fillStyle = wash;
  ctx.fillRect(-20, FLOOR_Y, ARENA_W + 40, 40);

  ctx.restore();
}

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function ridge(ctx, baseY, amp, color, seed) {
  const pts = [];
  let x = -20;
  let i = 0;
  while (x <= ARENA_W + 20) {
    const step = 55 + hash(i * 7 + seed * 31) * 65;
    const h = hash(i * 7 + seed * 13) * 0.6 + hash(i * 3 + seed * 29) * 0.4;
    pts.push([x, baseY - h * amp + 12, step]);
    x += step;
    i++;
  }
  pts.push([ARENA_W + 20, pts[pts.length - 1][1], 60]);
  const top = [];
  for (let j = 0; j < pts.length - 1; j++) {
    const [px, py, st] = pts[j];
    const [nx, ny] = pts[j + 1];
    top.push([px + st * 0.32, py + (ny - py) * 0.45], [nx, ny]);
  }
  const path = () => {
    ctx.moveTo(-20, ARENA_H);
    ctx.lineTo(pts[0][0], pts[0][1]);
    for (const [x, y] of top) ctx.lineTo(x, y);
    ctx.lineTo(ARENA_W + 20, ARENA_H);
    ctx.closePath();
  };
  ctx.fillStyle = color;
  ctx.beginPath();
  path();
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  path();
  ctx.clip();
  for (let j = 0; j < pts.length - 1; j++) {
    const [px, py] = pts[j], sh = top[j * 2], nx = top[j * 2 + 1];
    if (nx[1] < py) {
      ctx.fillStyle = '#1e1c281a';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(sh[0], sh[1]);
      ctx.lineTo(sh[0] - 95, sh[1] + 150);
      ctx.lineTo(px - 105, py + 150);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#fff0d21a';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(sh[0], sh[1]);
      ctx.lineTo(nx[0], nx[1]);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#fff8ea3d';
  ctx.lineWidth = 1.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of top) ctx.lineTo(x, y);
  ctx.stroke();
}

function cloud(ctx, x, y, s, alpha) {
  const blobs = [[0, 0, 34], [-38, 8, 24], [40, 9, 26], [-16, -12, 22], [18, -10, 20]];
  ctx.fillStyle = `rgba(214,196,164,${alpha * 0.5})`;
  ctx.beginPath();
  for (const [ox, oy, r] of blobs) {
    ctx.moveTo(x + (ox + r) * s, y + (oy + 6) * s);
    ctx.arc(x + ox * s, y + (oy + 6) * s, r * s, 0, TAU);
  }
  ctx.fill();
  ctx.fillStyle = `rgba(255,250,238,${alpha})`;
  ctx.beginPath();
  for (const [ox, oy, r] of blobs) {
    ctx.moveTo(x + (ox + r) * s, y + oy * s);
    ctx.arc(x + ox * s, y + oy * s, r * s, 0, TAU);
  }
  ctx.fill();
  ctx.strokeStyle = `rgba(255,214,150,${alpha * 0.8})`;
  ctx.lineWidth = 2.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 16 * s, y - 12 * s, 22 * s, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 18 * s, y - 10 * s, 20 * s, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
}

function stoneLantern(ctx, x) {
  const base = FLOOR_Y;
  ctx.fillStyle = '#8a8578';
  ctx.fillRect(x - 18, base - 8, 36, 8);
  ctx.fillStyle = '#9a9484';
  ctx.fillRect(x - 7, base - 44, 14, 36);
  ctx.fillStyle = '#7d7668';
  ctx.fillRect(x - 14, base - 62, 28, 18);
  ctx.fillStyle = '#ffca6a';
  ctx.fillRect(x - 8, base - 58, 16, 10);
  ctx.fillStyle = '#6b6355';
  ctx.beginPath();
  ctx.moveTo(x - 22, base - 62); ctx.lineTo(x, base - 78); ctx.lineTo(x + 22, base - 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8578';
  ctx.beginPath();
  ctx.arc(x, base - 82, 4, 0, TAU);
  ctx.fill();
}

const TAU = Math.PI * 2;
