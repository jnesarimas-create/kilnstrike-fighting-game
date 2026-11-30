

import { ARENA_W, ARENA_H, FLOOR_Y } from './config.js';
import { ROSTER, FIGHTER_IDS, getActiveHitbox, getHurtboxes } from './fighters.js';
import { InputBuffer, bindKeyboardControls, bindMenuClicks } from './input.js';
import { createMatchState, stepFixedFrame } from './match.js';
import { drawStage } from './stage.js';
import { drawFighter } from './render-fighter.js';
import { handleEvents, drawVfx, drawFlash, drawHitstopAtmosphere } from './vfx.js';
import { drawHud } from './hud.js';
import { handleAudioEvents, playClick, playBell } from './audio.js';
import { runDeterministicShot } from './shots.js';


export function bootKilnstrike() {
  requestAnimationFrame(frame);
}

export function runGameLoop() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {

    document.body.style.margin = '0';
    document.body.style.background = INK;
    canvas.style.width = '1280px';
    canvas.style.height = '800px';
    canvas.style.maxHeight = 'none';
    canvas.style.boxShadow = 'none';
    const help = document.getElementById('help');
    if (help) help.style.display = 'none';
    const state = runDeterministicShot(shot);
    match = state;
    ui = 'fight';

    const paint = () => {
      q.clearRect(0, 0, ARENA_W, ARENA_H);
      drawFightFrame(q, state, shot);
      requestAnimationFrame(paint);
    };
    requestAnimationFrame(paint);
    window.__shotReady = true;
    window.__kiln = state;
    return;
  }
  bootKilnstrike();
}

const canvas = document.getElementById('arena');
const q = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let ui = 'title';
let modeChoice = 0;
let selP1 = 0;
let selP2 = 1;
let match = null;
let buf1 = new InputBuffer();
let buf2 = new InputBuffer();
let lastTime = 0;
let acc = 0;
let menuRows = [];
let bellPlayed = false;

const INK='#17151c';
function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function startMatch() {
  const p1Id = FIGHTER_IDS[selP1];
  const p2Id = FIGHTER_IDS[selP2];
  const mode = modeChoice === 0 ? 'versus' : modeChoice === 1 ? 'ai' : 'training';
  match = createMatchState(p1Id, p2Id, {
    seed: 12345,
    mode,
    ai: modeChoice === 1 ? 'p2' : null,
  });
  buf1 = new InputBuffer();
  buf2 = new InputBuffer();
  bellPlayed = false;
  ui = 'fight';
  setStatus(`${ROSTER[p1Id].name} versus ${ROSTER[p2Id].name}. Round 1.`);
}

function onMenu(code) {
  playClick();
  if (ui === 'title') {
    if (code === 'Enter' || code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
      if (code === 'Digit1') modeChoice = 0;
      if (code === 'Digit2') modeChoice = 1;
      if (code === 'Digit3') modeChoice = 2;
      ui = 'mode';
    }
    return;
  }
  if (ui === 'mode') {
    if (code === 'Digit1') modeChoice = 0;
    if (code === 'Digit2') modeChoice = 1;
    if (code === 'Digit3') modeChoice = 2;
    if (code === 'Enter' || /^Digit[123]$/.test(code)) ui = 'select';
    if (code === 'Escape') ui = 'title';
    return;
  }
  if (ui === 'select') {
    if (code === 'Enter') { startMatch(); return; }
    if (code === 'Escape') { ui = 'mode'; return; }
    return;
  }
  if (ui === 'fight' && match && match.phase === 'matchEnd' && code === 'Enter') {
    startMatch();
  }
}

bindKeyboardControls([buf1, buf2], onMenu);
bindMenuClicks(onMenu);

function selectTick() {
  const left1 = buf1.held.has('left');
  const right1 = buf1.held.has('right');
  if (left1 && !selectTick._l1) selP1 = (selP1 + FIGHTER_IDS.length - 1) % FIGHTER_IDS.length;
  if (right1 && !selectTick._r1) selP1 = (selP1 + 1) % FIGHTER_IDS.length;
  selectTick._l1 = left1;
  selectTick._r1 = right1;
  const left2 = buf2.held.has('left');
  const right2 = buf2.held.has('right');
  if (left2 && !selectTick._l2) selP2 = (selP2 + FIGHTER_IDS.length - 1) % FIGHTER_IDS.length;
  if (right2 && !selectTick._r2) selP2 = (selP2 + 1) % FIGHTER_IDS.length;
  selectTick._l2 = left2;
  selectTick._r2 = right2;
}

function frame(now) {
  requestAnimationFrame(frame);
  if (!lastTime) lastTime = now;
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt > 0.25) dt = 0.25;
  acc += dt;

  if (ui === 'select') selectTick();

  let steps = 0;
  while (acc >= 1 / 60 && steps < 5) {
    acc -= 1 / 60;
    steps++;
    if (ui === 'fight' && match) {
      stepFixedFrame(match, buf1, buf2);
      handleEvents(match);
      handleAudioEvents(match.events);
      if (match.phase === 'intro' && match.phaseFrame === 45 && !bellPlayed) {
        playBell();
        bellPlayed = true;
      }
      if (match.phase === 'matchEnd') setStatus(`${match.winner.def.name} wins the match. Press Enter for a rematch.`);
    }
  }
  if (steps === 5) acc = 0;

  render();
}

function cameraFor(state, shot) {
  let zoom = 1.0;
  if (shot === 'cover') zoom = 1.28;
  else if (shot === 'block') zoom = 1.28;
  else if (shot === 'spacing') zoom = 1.12;
  else if (shot === 'winner') zoom = 1.20;
  else {
    const gap = Math.abs(state.p1.x - state.p2.x);
    if (gap < 320) zoom = 1.05;
    if (state.hitstop > 0) zoom += 0.06;
    if (state.phase === 'ko' || state.phase === 'matchEnd') zoom += 0.04;
    zoom = Math.min(zoom, 1.12);
  }
  const halfW = 640 / zoom;
  const midX = (state.p1.x + state.p2.x) / 2;
  let cx = Math.max(halfW - 20, Math.min(1300 - halfW, midX));

  if (shot) cx = 640;
  const cy = 800 - 400 / zoom;
  return { cx, cy, zoom };
}

function drawWorld(q, state, shot) {
  const cam = cameraFor(state, shot);
  q.save();
  q.translate(640, 400);
  q.scale(cam.zoom, cam.zoom);
  q.translate(-cam.cx, -cam.cy);
  drawStage(q, state);
  const pool = q.createRadialGradient(640, FLOOR_Y + 30, 20, 640, FLOOR_Y + 30, 380);
  pool.addColorStop(0, '#ffcf8f2e'); pool.addColorStop(1, '#ffcf8f00');
  q.fillStyle = pool; q.beginPath(); q.ellipse(640, FLOOR_Y + 30, 380, 80, 0, 0, Math.PI * 2); q.fill();
for (const f of [state.p1, state.p2]) {
  const pl = q.createRadialGradient(f.x, FLOOR_Y + 30, 8, f.x, FLOOR_Y + 30, 150);
  pl.addColorStop(0, '#ffcf8f2a'); pl.addColorStop(1, '#ffcf8f00');
  q.fillStyle = pl; q.beginPath(); q.ellipse(f.x, FLOOR_Y + 30, 150, 34, 0, 0, Math.PI * 2); q.fill();
}
  if (state.phase === 'matchEnd' || shot === 'winner') {
    const dusk = q.createLinearGradient(0, 0, 0, 660);
    dusk.addColorStop(0, '#d2732a3d');
    dusk.addColorStop(1, '#ffaf5500');
    q.fillStyle = dusk;
    q.fillRect(-20, 0, ARENA_W + 40, 660);
    const winner = state.p1.state === 'win' ? state.p1 : state.p2.state === 'win' ? state.p2 : null;
    if (winner) {
      const halo = q.createRadialGradient(winner.x, winner.y - 90, 10, winner.x, winner.y - 90, 260);
      halo.addColorStop(0, '#ffaf554d');
      halo.addColorStop(1, '#ffaf5500');
      q.fillStyle = halo;
      q.fillRect(winner.x - 260, winner.y - 350, 520, 520);
      const bg = q.createLinearGradient(0, -20, 0, FLOOR_Y - 30);
      bg.addColorStop(0, '#ffd98a24'); bg.addColorStop(1, '#ffd98a00');
      q.save(); q.globalCompositeOperation = 'lighter'; q.fillStyle = bg; q.beginPath();
      for (const o of [-320, 90, 400]) { const bx = winner.x + o, y1 = FLOOR_Y - 30;
        q.moveTo(bx - 14, -20); q.lineTo(bx + 14, -20); q.lineTo(bx - 30, y1); q.lineTo(bx - 58, y1); q.closePath(); }
      q.fill(); q.restore();
    }
  }
  drawHitstopAtmosphere(q, state);

  drawVfx(q, state, 'behind');
  if (state.hitstop > 0 && state.lastHit?.kind === 'counter') {
    const att = state.p1.facing === state.lastHit.dir ? state.p1 : state.p2;
    if (att && att.state === 'attack') {
      for (const [o, a] of [[14, 0.22], [28, 0.09]]) {
        q.save(); q.globalAlpha = a; q.translate(-o * att.facing, 0);
        drawFighter(q, att, state, state.frame, true); q.restore();
      }
      q.save(); q.fillStyle = '#bcd6ff80';
      for (let i = 0; i < 3; i++) { const y = att.y - 40 - i * 34, x = att.x - att.facing * (62 + i * 14), L = 46 - i * 6; q.beginPath(); q.moveTo(x, y); q.lineTo(x - att.facing * L, y - 2.5); q.lineTo(x - att.facing * L, y + 2.5); q.closePath(); q.fill(); }
      q.restore();
    }
  }
  const order = state.p1.x <= state.p2.x ? [state.p2, state.p1] : [state.p1, state.p2];
  for (const f of order) drawFighter(q, f, state, state.frame);
  drawVfx(q, state);
  if (state.mode === 'training') drawTrainingOverlay(q, state);
  q.restore();
  return cam;
}

function drawFightFrame(q, state, shot) {
  const cam = drawWorld(q, state, shot);
  {
    const vg = q.createRadialGradient(640, 400, 300, 640, 400, 800);
    vg.addColorStop(0, '#1a120a00');
    vg.addColorStop(0.55, '#1a120a00');
    vg.addColorStop(1, '#1a120a52');
    q.fillStyle = vg;
    q.fillRect(0, 0, 1280, 800);
  }
  if (state.flash > 0) {
    const hit = state.lastHit ? {
      x: (state.lastHit.x - cam.cx) * cam.zoom + 640,
      y: (state.lastHit.y - cam.cy) * cam.zoom + 400,
    } : null;
    drawFlash(q, state, hit);
  }
  drawHud(q, state);
}

function render() {
  q.clearRect(0, 0, ARENA_W, ARENA_H);
  if (ui === 'fight' && match) {
    drawFightFrame(q, match, null);
    return;
  }
  if (ui === 'title') { drawTitle(); return; }
  if (ui === 'mode') { drawMode(); return; }
  drawSelect();
}

function drawTrainingOverlay(q, state) {
  q.save();
  for (const f of [state.p1, state.p2]) {
    for (const h of getHurtboxes(f)) {
      q.strokeStyle = '#28b45ae6';
      q.lineWidth = 2;
      q.strokeRect(h.x, h.y, h.w, h.h);
    }
    if (f.move) {
      const box = getActiveHitbox(f, f.move, f.moveFrame);
      if (box) {
        q.fillStyle = '#ff3c2873';
        q.fillRect(box.x, box.y, box.w, box.h);
      }
      q.font = F(700, 14);
      q.textAlign = 'center';
      q.fillStyle = INK;
      const adv = f.move ? `block ${f.move.blockAdv >= 0 ? '+' : ''}${f.move.blockAdv}` : '';
      q.fillText(`${f.move.name}  ${f.move.startup}/${f.move.active}/${f.move.recovery}  ${adv}`, f.x, f.y - f.def.bodyH - 30);
    }
  }
  q.restore();
}

const F=(w,s,i='')=>i+w+' '+s+'px system-ui,sans-serif';
const T=(s,x,y,w,z,c)=>{q.font=F(w,z);q.fillStyle=c;q.fillText(s,x,y);};

function drawTitle() {
  drawStage(q, { frame: 240, p1: { x: 440 }, p2: { x: 840 }, shake: 0 });
  menuRows = [];
  q.save();
  q.textAlign = 'center';
  q.fillStyle = INK;
  q.font = F(900, 110);
  q.lineWidth = 10;
  q.strokeStyle = '#fff8ea';
  q.strokeText('KILNSTRIKE', 640, 300);
  q.fillText('KILNSTRIKE', 640, 300);
  T('A pottery-foundry martial arts bout — two fighters, one kiln', 640, 350, 700, 26, '#5e4636');
  T('PRESS ENTER', 640, 470, 900, 30, '#b82924');
  T('P1: A/D move · W jump · S crouch · F light · G heavy · H special · R throw', 640, 560, 700, 18, '#5e4636');
  q.fillText('P2: Arrows · J light · K heavy · L special · U throw', 640, 590);
  q.fillText('Best of 3 rounds · 99 seconds · Kiln Meter builds as you fight', 640, 620);
  menuRows.push({ y0: 430, y1: 500, code: 'Enter' });
  q.restore();
}

function drawMode() {
  drawStage(q, { frame: 240, p1: { x: 440 }, p2: { x: 840 }, shake: 0 });
  menuRows = [];
  q.save();
  q.textAlign = 'center';
  T('CHOOSE YOUR BOUT', 640, 220, 900, 54, INK);
  const modes = [
    ['1 — TWO PLAYERS', 'Local versus on one keyboard'],
    ['2 — VERSUS AI', 'A readable spacing and whiff-punish rival'],
    ['3 — TRAINING', 'Hitboxes, hurtboxes and frame data on screen'],
  ];
  modes.forEach((m, i) => {
    const y = 330 + i * 110;
    const sel = modeChoice === i;
    q.fillStyle = sel ? '#f2b234e6' : '#fff8ead9';
    q.fillRect(340, y - 44, 600, 84);
    q.strokeStyle = INK;
    q.lineWidth = 3;
    q.strokeRect(340, y - 44, 600, 84);
    T(m[0], 640, y - 6, 900, 30, INK);
    T(m[1], 640, y + 24, 700, 18, '#5e4636');
    menuRows.push({ y0: y - 44, y1: y + 40, code: `Digit${i + 1}` });
  });
  T('Press 1, 2 or 3 — then Enter', 640, 690, 700, 18, '#5e4636');
  q.restore();
}

function drawSelect() {
  drawStage(q, { frame: 240, p1: { x: 440 }, p2: { x: 840 }, shake: 0 });
  menuRows = [];
  q.save();
  q.textAlign = 'center';
  T('CHOOSE YOUR FIGHTER', 640, 160, 900, 48, INK);
  FIGHTER_IDS.forEach((id, i) => {
    const f = ROSTER[id];
    const x = 300 + i * 340;
    const sel1 = selP1 === i;
    const sel2 = selP2 === i;
    q.fillStyle = sel1 || sel2 ? '#f2b234e6' : '#fff8ead9';
    q.fillRect(x - 130, 220, 260, 300);
    q.strokeStyle = INK;
    q.lineWidth = 3;
    q.strokeRect(x - 130, 220, 260, 300);

    q.fillStyle = f.colors.main;
    q.beginPath(); q.arc(x, 300, 44, 0, Math.PI * 2); q.fill();
    q.fillStyle = f.colors.accent;
    q.beginPath(); q.arc(x, 300, 44, -0.6, 0.9); q.lineWidth = 8; q.stroke();
    T(f.name, x, 400, 900, 30, INK);
    T(f.epithet, x, 430, 700, 17, '#5e4636');
    q.fillText(f.role, x, 456);
    q.fillText(`${f.hp} HP`, x, 486);
    if (sel1) T('◀ P1 ▶', x, 250, 900, 22, '#2e7d5b');
    if (sel2) T('◀ P2 ▶', x, 250, 900, 22, '#b82924');
  });
  T('P1: A / D to choose   ·   P2: ← / → to choose   ·   ENTER to fight', 640, 600, 700, 20, INK);
  q.restore();
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const y = ((e.clientY - rect.top) / rect.height) * ARENA_H;
  for (const row of menuRows) {
    if (y >= row.y0 && y <= row.y1) { onMenu(row.code); return; }
  }
});

runGameLoop();
