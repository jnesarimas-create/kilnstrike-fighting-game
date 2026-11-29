

import { ARENA_W, ARENA_H, FLOOR_Y, PALETTE } from './config.js';

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function ridge(ctx, baseY, amp, color, seed) {
  const step = 90;
  const pts = [];
  for (let x = -20; x <= ARENA_W + 20; x += step) {
    const h = hash(Math.floor(x / step) * 7 + seed * 13) * 0.6
      + hash(Math.floor(x / step) * 3 + seed * 29) * 0.4;
    pts.push([x, baseY - h * amp + 12]);
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-20, ARENA_H);
  ctx.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2;
    const my = (pts[i - 1][1] + pts[i][1]) / 2;
    ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.lineTo(ARENA_W + 20, ARENA_H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,248,234,0.4)';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2;
    const my = (pts[i - 1][1] + pts[i][1]) / 2;
    ctx.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.stroke();
}

function cloud(ctx, x, y, s, alpha) {
  const blobs = [[0, 0, 34], [-38, 8, 24], [40, 9, 26], [-16, -12, 22], [18, -10, 20]];
  ctx.fillStyle = `rgba(255,250,238,${alpha})`;
  ctx.beginPath();
  for (const [ox, oy, r] of blobs) {
    ctx.moveTo(x + (ox + r) * s, y + oy * s);
    ctx.arc(x + ox * s, y + oy * s, r * s, 0, Math.PI * 2);
  }
  ctx.fill();
}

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
  sun.addColorStop(0, 'rgba(255,236,180,0.85)');
  sun.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(760, -40, 560, 420);
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath();
  ctx.arc(1060, 110, 42, 0, Math.PI * 2);
  ctx.fill();

  const drift = (frame * 0.12) % 1400;
  cloud(ctx, 180 - drift * 0.4 + (drift > 700 ? 1400 : 0), 92, 1.0, 0.9);
  cloud(ctx, 640 - drift * 0.55 + (drift > 700 ? 1400 : 0), 150, 1.3, 0.8);
  cloud(ctx, 1080 - drift * 0.3 + (drift > 700 ? 1400 : 0), 70, 0.8, 0.85);
  cloud(ctx, 420 - drift * 0.5 + (drift > 700 ? 1400 : 0), 210, 0.9, 0.6);
  cloud(ctx, 900 - drift * 0.45 + (drift > 700 ? 1400 : 0), 240, 1.1, 0.55);

  ctx.fillStyle = 'rgba(255,214,150,0.10)';
  ctx.fillRect(-20, 380, ARENA_W + 40, 70);
  ctx.fillStyle = 'rgba(110,120,115,0.12)';

  ctx.fillRect(1090, 402, 10, 70);
  ctx.beginPath();
  ctx.moveTo(1078, 404); ctx.lineTo(1095, 388); ctx.lineTo(1112, 404); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1082, 424); ctx.lineTo(1095, 412); ctx.lineTo(1108, 424); ctx.closePath();
  ctx.fill();
  ctx.fillRect(1084, 424, 22, 48);

  ctx.fillRect(196, 412, 16, 60);
  ctx.beginPath();
  ctx.moveTo(192, 412); ctx.lineTo(204, 400); ctx.lineTo(216, 412); ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255,150,60,0.12)';
  for (const [mx, my] of [[320, 190], [760, 240], [1150, 210]]) {
    ctx.beginPath();
    ctx.arc(mx + Math.sin(frame * 0.02 + mx) * 6, my + Math.sin(frame * 0.03 + my) * 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ridge(ctx, 470, 90, PALETTE.peakFar, 1.3);
  ridge(ctx, 540, 70, PALETTE.peakNear, 4.1);

  const mist = ctx.createLinearGradient(0, 505, 0, 585);
  mist.addColorStop(0, 'rgba(246,239,223,0)');
  mist.addColorStop(0.45, 'rgba(246,239,223,0.65)');
  mist.addColorStop(1, 'rgba(246,239,223,0)');
  ctx.fillStyle = mist;
  ctx.fillRect(-20, 505, ARENA_W + 40, 80);

  ctx.fillStyle = '#c3ab87';
  ctx.fillRect(-20, 556, ARENA_W + 40, 112);

  ctx.fillStyle = '#d6c4a4';
  ctx.fillRect(-20, 556, ARENA_W + 40, 10);
  ctx.fillStyle = 'rgba(90,70,45,0.3)';
  ctx.fillRect(-20, 566, ARENA_W + 40, 3);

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
    ctx.fillStyle = 'rgba(60,40,22,0.31)';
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
    ctx.fillStyle = 'rgba(90,70,45,0.25)';
    ctx.fillRect(x + 7, 572, 3, 96);
    ctx.fillStyle = 'rgba(90,70,45,0.28)';
    ctx.fillRect(x - 3, 574, 2, 92);
    ctx.fillRect(x + 1, 574, 2, 92);
  }

  for (let x = 100; x < ARENA_W; x += 200) {
    const ag = ctx.createRadialGradient(x, 596, 2, x, 596, 26);
    ag.addColorStop(0, 'rgba(255,202,106,0.28)');
    ag.addColorStop(1, 'rgba(255,202,106,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(x, 596, 26, 0, Math.PI * 2);
    ctx.fill();
  }

  const wallShade = ctx.createLinearGradient(0, 620, 0, 668);
  wallShade.addColorStop(0, 'rgba(60,40,22,0)');
  wallShade.addColorStop(1, 'rgba(60,40,22,0.35)');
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

  ctx.strokeStyle = 'rgba(60,35,20,0.35)';
  ctx.lineWidth = 2;
  for (const y of [540, 570, 600, 630]) {
    ctx.beginPath(); ctx.moveTo(165, y); ctx.quadraticCurveTo(205, y + 4, 245, y); ctx.stroke();
  }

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
  fire.addColorStop(1, 'rgba(255,122,42,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(205, 630, 16, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const t = ((frame * 0.35 + i * 46) % 184) / 184;
    ctx.fillStyle = `rgba(240,234,222,${0.35 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(205 + Math.sin(t * 9 + i) * 8 + t * 14, 492 - t * 150, 10 + t * 16, 0, Math.PI * 2);
    ctx.fill();
  }

  const bounce = ctx.createRadialGradient(255, 690, 4, 255, 690, 110);
  bounce.addColorStop(0, 'rgba(255,154,60,0.28)');
  bounce.addColorStop(1, 'rgba(255,154,60,0)');
  ctx.fillStyle = bounce;
  ctx.beginPath();
  ctx.ellipse(255, 700, 110, 34, 0, 0, Math.PI * 2);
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
      ctx.ellipse(vx, vy - 4, 9, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(vx - 4, vy - 14, 8, 4);
    }

    ctx.strokeStyle = 'rgba(255,248,234,0.75)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (kind === 'bowl') ctx.ellipse(vx, vy - 8, 10, 2.5, 0, Math.PI, Math.PI * 2);
    else ctx.ellipse(vx, vy - 12, 6, 2, 0, Math.PI, Math.PI * 2);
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

  ctx.fillStyle = 'rgba(90,70,45,0.16)';
  for (let i = 0; i < 90; i++) {
    const sx = hash(i * 3 + 1) * ARENA_W;
    const sy = FLOOR_Y + hash(i * 7 + 2) * (ARENA_H - FLOOR_Y);
    ctx.fillRect(sx, sy, 2, 2);
  }

  ctx.strokeStyle = 'rgba(90,70,45,0.35)';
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

  const sunwash = ctx.createLinearGradient(0, FLOOR_Y, 0, ARENA_H);
  sunwash.addColorStop(0, 'rgba(255,220,150,0.10)');
  sunwash.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = sunwash;
  ctx.fillRect(-20, FLOOR_Y, ARENA_W + 40, ARENA_H - FLOOR_Y + 20);

  const kilnGlow = ctx.createRadialGradient(205, 700, 4, 205, 700, 130);
  kilnGlow.addColorStop(0, 'rgba(255,154,60,0.12)');
  kilnGlow.addColorStop(1, 'rgba(255,154,60,0)');
  ctx.fillStyle = kilnGlow;
  ctx.beginPath();
  ctx.ellipse(205, 700, 130, 40, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#b39a72';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 742, 150, 26, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 742, 96, 16, 0, 0, Math.PI * 2); ctx.stroke();

  const wash = ctx.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 40);
  wash.addColorStop(0, 'rgba(90,70,45,0.18)');
  wash.addColorStop(1, 'rgba(90,70,45,0)');
  ctx.fillStyle = wash;
  ctx.fillRect(-20, FLOOR_Y, ARENA_W + 40, 40);

  ctx.restore();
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
  ctx.arc(x, base - 82, 4, 0, Math.PI * 2);
  ctx.fill();
}
