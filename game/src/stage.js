

import { ARENA_W, ARENA_H, FLOOR_Y, PALETTE } from './config.js';


export function drawStage(q, state) {
  const frame = state.frame;
  const shakeX = state.shake ? (Math.sin(frame * 2.7) * state.shake * 0.5) : 0;
  const shakeY = state.shake ? (Math.cos(frame * 3.1) * state.shake * 0.4) : 0;
  q.save();
  q.translate(shakeX, shakeY);

  const sky = q.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  q.fillStyle = sky;
  q.fillRect(-20, -20, ARENA_W + 40, FLOOR_Y + 20);

  const sun = q.createRadialGradient(1060, 110, 10, 1060, 110, 260);
  sun.addColorStop(0, '#ffecb4d9');
  sun.addColorStop(1, '#ffecb400');
  q.fillStyle = sun;
  q.fillRect(760, -40, 560, 420);
  q.fillStyle = '#fdf3d0';
  q.beginPath();
  q.arc(1060, 110, 42, 0, TAU);
  q.fill();

  const drift = (frame * 0.12) % 1400;
  cloud(q, 180 - drift * 0.4 + (drift > 700 ? 1400 : 0), 92, 1.0, 0.9);
  cloud(q, 640 - drift * 0.55 + (drift > 700 ? 1400 : 0), 150, 1.3, 0.8);
  cloud(q, 1080 - drift * 0.3 + (drift > 700 ? 1400 : 0), 70, 0.8, 0.85);
  cloud(q, 420 - drift * 0.5 + (drift > 700 ? 1400 : 0), 210, 0.9, 0.6);
  cloud(q, 900 - drift * 0.45 + (drift > 700 ? 1400 : 0), 240, 1.1, 0.55);

  q.fillStyle = '#ffd6961a';
  q.fillRect(-20, 380, ARENA_W + 40, 70);
  q.fillStyle = '#6e787329';
  q.fillRect(1084, 424, 22, 48);
  q.fillRect(1078, 404, 34, 20);
  q.fillRect(1082, 388, 26, 16);
  q.beginPath();
  q.moveTo(1078, 388); q.lineTo(1095, 372); q.lineTo(1112, 388); q.closePath();
  q.fill();
  q.fillRect(1120, 400, 8, 72);
  q.fillRect(1136, 408, 8, 64);
  q.fillStyle = '#f0eade33';
  for (let i = 0; i < 3; i++) {
    const t = ((frame * 0.2 + i * 40) % 120) / 120;
    q.beginPath();
    q.arc(1124 + Math.sin(t * 5 + i) * 5, 396 - t * 40, 4 + t * 6, 0, TAU);
    q.fill();
  }
  q.fillStyle = '#6e787329';

  q.fillRect(196, 412, 16, 60);
  q.beginPath();
  q.moveTo(192, 412); q.lineTo(204, 400); q.lineTo(216, 412); q.closePath();
  q.fill();

  q.fillStyle = '#ff963c1f';
  for (const [mx, my] of [[320, 190], [760, 240], [1150, 210]]) {
    q.beginPath();
    q.arc(mx + Math.sin(frame * 0.02 + mx) * 6, my + Math.sin(frame * 0.03 + my) * 4, 2.5, 0, TAU);
    q.fill();
  }

  ridge(q, 470, 90, '#bcc4bc', 1.3);
  q.fillStyle = '#f3e9d25f'; q.fillRect(-20, 452, ARENA_W + 40, 46);
  ridge(q, 505, 100, '#939e96', 2.7);
  ridge(q, 540, 70, '#828d85', 4.1);

  const mist = q.createLinearGradient(0, 505, 0, 585);
  mist.addColorStop(0, '#f6efdf00');
  mist.addColorStop(0.45, '#f6efdfa6');
  mist.addColorStop(1, '#f6efdf00');
  q.fillStyle = mist;
  q.fillRect(-20, 505, ARENA_W + 40, 80);

  q.fillStyle = '#c3ab87';
  q.fillRect(-20, 556, ARENA_W + 40, 112);

  q.fillStyle = '#e0d0b4';
  q.fillRect(-20, 552, ARENA_W + 40, 6);
  q.fillStyle = '#d6c4a4';
  q.fillRect(-20, 556, ARENA_W + 40, 10);
  q.fillStyle = '#5a462d59';
  q.fillRect(-20, 558, ARENA_W + 40, 2);
  q.fillStyle = '#5a462d4d';
  q.fillRect(-20, 566, ARENA_W + 40, 3);
  q.strokeStyle = '#5a462d47';
  q.lineWidth = 1.5;
  for (const y of [596, 626]) {
    q.beginPath(); q.moveTo(-20, y); q.lineTo(ARENA_W + 20, y); q.stroke();
  }
  for (const y of [600, 630, 660]) { q.fillStyle = '#5a462d33'; q.fillRect(0, y, ARENA_W, 2); }

  for (let x = 100; x < ARENA_W; x += 200) {
    q.fillStyle = '#a98f6d';
    q.beginPath();
    q.moveTo(x - 34, 648);
    q.lineTo(x - 34, 606);
    q.quadraticCurveTo(x - 34, 578, x, 578);
    q.quadraticCurveTo(x + 34, 578, x + 34, 606);
    q.lineTo(x + 34, 648);
    q.closePath();
    q.fill();
    q.fillStyle = '#3220168c';
    q.beginPath();
    q.moveTo(x - 24, 648);
    q.lineTo(x - 24, 608);
    q.quadraticCurveTo(x - 24, 588, x, 588);
    q.quadraticCurveTo(x + 24, 588, x + 24, 608);
    q.lineTo(x + 24, 648);
    q.closePath();
    q.fill();
  }

  for (let x = 0; x <= ARENA_W; x += 160) {
    q.fillStyle = '#d6c4a4';
    q.fillRect(x - 7, 566, 14, 102);
    q.fillStyle = '#b39a72';
    q.fillRect(x - 10, 566, 20, 6);
    q.fillStyle = '#5a462d40';
    q.fillRect(x + 7, 572, 3, 96);
    q.fillStyle = '#5a462d47';
    q.fillRect(x - 3, 574, 2, 92);
    q.fillRect(x + 1, 574, 2, 92);
  }

  for (let x = 100; x < ARENA_W; x += 200) {
    const ag = q.createRadialGradient(x, 596, 2, x, 596, 26);
    ag.addColorStop(0, '#ffca6a47');
    ag.addColorStop(1, '#ffca6a00');
    q.fillStyle = ag;
    q.beginPath();
    q.arc(x, 596, 26, 0, TAU);
    q.fill();
  }

  const wallShade = q.createLinearGradient(0, 620, 0, 668);
  wallShade.addColorStop(0, '#3c281600');
  wallShade.addColorStop(1, '#281e3480');
  q.fillStyle = wallShade;
  q.fillRect(-20, 620, ARENA_W + 40, 48);
  for (let i = 0; i < 7; i++) { const t = ((frame * 0.25 + i * 53) % 140) / 140; q.fillStyle = `rgba(255,${150 + i * 18},60,${0.85 * (1 - t)})`; q.beginPath(); q.arc(250 + i * 130 + Math.sin(frame * 0.05 + i * 2.1) * 26, 664 - t * 54, 2.2 + t * 2.6, 0, TAU); q.fill(); }

  for (let i = 0; i < 18; i++) { const u = hash(i * 3 + 5), v = hash(i * 7 + 2); q.strokeStyle = u < 0.33 ? '#ffca6a' : u < 0.66 ? '#8cb2ff' : '#3c2816'; q.globalAlpha = 0.1 + u * 0.08; q.lineWidth = 3 + u * 3; q.lineCap = 'round'; q.beginPath(); q.moveTo(u * ARENA_W, 566 + v * 100); q.lineTo(u * ARENA_W + 10 + u * 14, 566 + v * 100 + (v - 0.5) * 8); q.stroke(); }
  q.globalAlpha = 1;
  const kilnShade = q.createLinearGradient(163, 0, 247, 0);
  kilnShade.addColorStop(0, '#6b4e3a');
  kilnShade.addColorStop(0.5, '#9a7050');
  kilnShade.addColorStop(1, '#5e4636');
  q.fillStyle = kilnShade;
  q.beginPath();
  q.moveTo(163, 668); q.lineTo(163, 572); q.quadraticCurveTo(163, 512, 205, 512);
  q.quadraticCurveTo(247, 512, 247, 572); q.lineTo(247, 668); q.closePath();
  q.fill();

  q.strokeStyle = '#3c231459';
  q.lineWidth = 2;
  for (const y of [540, 570, 600, 630]) {
    q.beginPath(); q.moveTo(165, y); q.quadraticCurveTo(205, y + 4, 245, y); q.stroke();
  }
  q.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const y = 540 + i * 30;
    for (let x = 172; x < 242; x += 14) {
      q.beginPath(); q.moveTo(x + (i % 2) * 7, y); q.lineTo(x + (i % 2) * 7, y + 8); q.stroke();
    }
  }
  const kilnFire = q.createLinearGradient(205, 0, 247, 0);
  kilnFire.addColorStop(0, '#ff9a3c00');
  kilnFire.addColorStop(1, '#ff9a3c29');
  q.fillStyle = kilnFire;
  q.fillRect(205, 512, 42, 156);

  q.fillStyle = PALETTE.kilnDark;
  q.fillRect(197, 492, 16, 24);
  q.fillStyle = '#ff9a3c';
  q.fillRect(197, 492, 16, 4);

  q.fillStyle = PALETTE.kilnDark;
  q.beginPath();
  q.moveTo(187, 640); q.lineTo(187, 600); q.quadraticCurveTo(205, 582, 223, 600);
  q.lineTo(223, 640); q.closePath();
  q.fill();
  const fire = q.createRadialGradient(205, 632, 2, 205, 632, 18);
  fire.addColorStop(0, '#ffe08a');
  fire.addColorStop(0.6, '#ff9a3c');
  fire.addColorStop(1, '#ff7a2a00');
  q.fillStyle = fire;
  q.beginPath();
  q.arc(205, 630, 16, 0, TAU);
  q.fill();

  for (let i = 0; i < 4; i++) {
    const t = ((frame * 0.35 + i * 46) % 184) / 184;
    q.fillStyle = `rgba(240,234,222,${0.35 * (1 - t)})`;
    q.beginPath();
    q.arc(205 + Math.sin(t * 9 + i) * 8 + t * 14, 492 - t * 150, 10 + t * 16, 0, TAU);
    q.fill();
  }

  const bounce = q.createRadialGradient(255, 690, 4, 255, 690, 110);
  bounce.addColorStop(0, '#ff9a3c66');
  bounce.addColorStop(1, '#ff9a3c00');
  q.fillStyle = bounce;
  q.beginPath();
  q.ellipse(255, 700, 110, 34, 0, 0, TAU);
  q.fill();

  q.fillStyle = '#7d6248';
  q.fillRect(1041, 588, 8, 80);
  q.fillRect(1101, 588, 8, 80);
  q.fillStyle = '#8a6f52';
  q.fillRect(1037, 600, 76, 6);
  q.fillRect(1037, 630, 76, 6);
  q.fillRect(1037, 660, 76, 6);
  const vessels = [

    [1053, 600, 'amphora', '#b85c38'], [1079, 600, 'bowl', '#e8dcc0'], [1101, 600, 'jar', '#9aa58a'],
    [1053, 630, 'jar', '#c98a5e'], [1079, 630, 'amphora', '#a87f60'], [1101, 630, 'bowl', '#d8c9a8'],
    [1053, 660, 'bowl', '#9aa58a'], [1079, 660, 'jar', '#b85c38'], [1101, 660, 'amphora', '#c98a5e'],
  ];
  for (const [vx, vy, kind, col] of vessels) {
    q.fillStyle = col;
    if (kind === 'amphora') {
      q.beginPath();
      q.moveTo(vx - 4, vy - 2);
      q.lineTo(vx - 4, vy - 14);
      q.quadraticCurveTo(vx - 11, vy - 8, vx - 9, vy - 2);
      q.lineTo(vx - 9, vy + 4);
      q.quadraticCurveTo(vx, vy + 8, vx + 9, vy + 4);
      q.lineTo(vx + 9, vy - 2);
      q.quadraticCurveTo(vx + 11, vy - 8, vx + 4, vy - 14);
      q.lineTo(vx + 4, vy - 2);
      q.closePath();
      q.fill();
    } else if (kind === 'bowl') {
      q.beginPath();
      q.moveTo(vx - 12, vy - 8);
      q.quadraticCurveTo(vx - 12, vy + 2, vx, vy + 2);
      q.quadraticCurveTo(vx + 12, vy + 2, vx + 12, vy - 8);
      q.closePath();
      q.fill();
    } else {
      q.beginPath();
      q.ellipse(vx, vy - 4, 9, 8, 0, 0, TAU);
      q.fill();
      q.fillRect(vx - 4, vy - 14, 8, 4);
    }

    q.strokeStyle = '#fff8eabf';
    q.lineWidth = 1.5;
    q.beginPath();
    if (kind === 'bowl') q.ellipse(vx, vy - 8, 10, 2.5, 0, Math.PI, TAU);
    else q.ellipse(vx, vy - 12, 6, 2, 0, Math.PI, TAU);
    q.stroke();
  }

  stoneLantern(q, 168);
  stoneLantern(q, 1120);

  q.fillStyle = PALETTE.tileLight;
  q.fillRect(-20, FLOOR_Y, ARENA_W + 40, ARENA_H - FLOOR_Y + 20);

  const colW = 160, rowH = 34;
  for (let cx = 0; cx < 8; cx++) {
    for (let ry = 0; ry < 4; ry++) {
      const h = hash(cx * 31 + ry * 17);
      if (h < 0.5) {
        q.fillStyle = `rgba(90,70,45,${0.03 + h * 0.09})`;
        q.fillRect(cx * colW, FLOOR_Y + ry * rowH, colW, rowH);
      } else {
        q.fillStyle = `rgba(255,248,234,${(h - 0.5) * 0.10})`;
        q.fillRect(cx * colW, FLOOR_Y + ry * rowH, colW, rowH);
      }
    }
  }

  q.fillStyle = '#5a462d29';
  for (let i = 0; i < 90; i++) {
    const sx = hash(i * 3 + 1) * ARENA_W;
    const sy = FLOOR_Y + hash(i * 7 + 2) * (ARENA_H - FLOOR_Y);
    q.fillRect(sx, sy, 2, 2);
  }

  q.strokeStyle = '#5a462d59';
  q.lineWidth = 1;
  for (const [cx, cy, dx, dy] of [[260, 700, 34, 12], [700, 740, -28, 10], [1020, 712, 30, -8], [520, 770, 26, 8]]) {
    q.beginPath();
    q.moveTo(cx, cy);
    q.lineTo(cx + dx * 0.5, cy + dy * 0.5 + 3);
    q.lineTo(cx + dx, cy + dy);
    q.stroke();
  }
  q.strokeStyle = PALETTE.tileLine;
  q.lineWidth = 2;
  for (let x = 0; x <= ARENA_W; x += 160) {
    q.beginPath(); q.moveTo(x, FLOOR_Y); q.lineTo(x + (x - 640) * 0.12, ARENA_H); q.stroke();
  }
  for (let y = FLOOR_Y + 28; y < ARENA_H; y += 34) {
    q.beginPath(); q.moveTo(-20, y); q.lineTo(ARENA_W + 20, y); q.stroke();
  }

  q.fillStyle = '#5a462d4d';
  q.fillRect(-20, ARENA_H - 12, ARENA_W + 40, 12);
  q.fillStyle = '#c9a24b';
  q.fillRect(-20, ARENA_H - 14, ARENA_W + 40, 2);

  const sunwash = q.createLinearGradient(0, FLOOR_Y, 0, ARENA_H);
  sunwash.addColorStop(0, '#ffdc961a');
  sunwash.addColorStop(1, '#ffdc9600');
  q.fillStyle = sunwash;
  q.fillRect(-20, FLOOR_Y, ARENA_W + 40, ARENA_H - FLOOR_Y + 20);

  const kilnGlow = q.createRadialGradient(205, 700, 4, 205, 700, 130);
  kilnGlow.addColorStop(0, '#ff9a3c40');
  kilnGlow.addColorStop(1, '#ff9a3c00');
  q.fillStyle = kilnGlow;
  q.beginPath();
  q.ellipse(205, 700, 130, 40, 0, 0, TAU);
  q.fill();

  q.strokeStyle = '#9b7f52';
  q.lineWidth = 3;
  q.beginPath(); q.ellipse(640, 742, 150, 26, 0, 0, TAU); q.stroke();
  q.beginPath(); q.ellipse(640, 742, 96, 16, 0, 0, TAU); q.stroke();
  q.strokeStyle = '#3c281633'; q.lineWidth = 2; q.beginPath(); q.ellipse(640, 745, 146, 23, 0, 0, TAU); q.stroke();

  const wash = q.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 40);
  wash.addColorStop(0, '#5a462d2e');
  wash.addColorStop(1, '#5a462d00');
  q.fillStyle = wash;
  q.fillRect(-20, FLOOR_Y, ARENA_W + 40, 40);

  q.restore();
}

function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function ridge(q, baseY, amp, color, seed) {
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
    q.moveTo(-20, ARENA_H);
    q.lineTo(pts[0][0], pts[0][1]);
    for (const [x, y] of top) q.lineTo(x, y);
    q.lineTo(ARENA_W + 20, ARENA_H);
    q.closePath();
  };
  q.fillStyle = color;
  q.beginPath();
  path();
  q.fill();
  q.save();
  q.beginPath();
  path();
  q.clip();
  for (let j = 0; j < pts.length - 1; j++) {
    const [px, py] = pts[j], sh = top[j * 2], nx = top[j * 2 + 1];
    if (nx[1] < py) {
      q.fillStyle = '#1e1c281a';
      q.beginPath();
      q.moveTo(px, py);
      q.lineTo(sh[0], sh[1]);
      q.lineTo(sh[0] - 95, sh[1] + 150);
      q.lineTo(px - 105, py + 150);
      q.closePath();
      q.fill();
    } else {
      q.fillStyle = '#fff0d21a';
      q.beginPath();
      q.moveTo(px, py);
      q.lineTo(sh[0], sh[1]);
      q.lineTo(nx[0], nx[1]);
      q.closePath();
      q.fill();
    }
  }
  q.restore();
  q.strokeStyle = '#fff8ea3d';
  q.lineWidth = 1.4;
  q.lineJoin = 'round';
  q.beginPath();
  q.moveTo(pts[0][0], pts[0][1]);
  for (const [x, y] of top) q.lineTo(x, y);
  q.stroke();
}

function cloud(q, x, y, s, alpha) {
  const blobs = [[0, 0, 34], [-38, 8, 24], [40, 9, 26], [-16, -12, 22], [18, -10, 20]];
  q.fillStyle = `rgba(214,196,164,${alpha * 0.5})`;
  q.beginPath();
  for (const [ox, oy, r] of blobs) {
    q.moveTo(x + (ox + r) * s, y + (oy + 6) * s);
    q.arc(x + ox * s, y + (oy + 6) * s, r * s, 0, TAU);
  }
  q.fill();
  q.fillStyle = `rgba(255,250,238,${alpha})`;
  q.beginPath();
  for (const [ox, oy, r] of blobs) {
    q.moveTo(x + (ox + r) * s, y + oy * s);
    q.arc(x + ox * s, y + oy * s, r * s, 0, TAU);
  }
  q.fill();
  q.strokeStyle = `rgba(255,214,150,${alpha * 0.8})`;
  q.lineWidth = 2.5 * s;
  q.lineCap = 'round';
  q.beginPath();
  q.arc(x - 16 * s, y - 12 * s, 22 * s, Math.PI * 1.05, Math.PI * 1.95);
  q.stroke();
  q.beginPath();
  q.arc(x + 18 * s, y - 10 * s, 20 * s, Math.PI * 1.05, Math.PI * 1.95);
  q.stroke();
}

function stoneLantern(q, x) {
  const base = FLOOR_Y;
  q.fillStyle = '#8a8578';
  q.fillRect(x - 18, base - 8, 36, 8);
  q.fillStyle = '#9a9484';
  q.fillRect(x - 7, base - 44, 14, 36);
  q.fillStyle = '#7d7668';
  q.fillRect(x - 14, base - 62, 28, 18);
  q.fillStyle = '#ffca6a';
  q.fillRect(x - 8, base - 58, 16, 10);
  q.fillStyle = '#6b6355';
  q.beginPath();
  q.moveTo(x - 22, base - 62); q.lineTo(x, base - 78); q.lineTo(x + 22, base - 62);
  q.closePath();
  q.fill();
  q.fillStyle = '#8a8578';
  q.beginPath();
  q.arc(x, base - 82, 4, 0, TAU);
  q.fill();
}

const TAU = Math.PI * 2;
