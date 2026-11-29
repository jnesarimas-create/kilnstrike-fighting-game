

import { ARENA_W, ARENA_H, FLOOR_Y, PALETTE } from './config.js';
import { ROSTER, FIGHTER_IDS, getActiveHitbox, getHurtboxes } from './fighters.js';
import { InputBuffer, bindKeyboardControls, bindMenuClicks } from './input.js';
import { createMatchState, stepFixedFrame } from './match.js';
import { drawStage } from './stage.js';
import { drawFighter } from './render-fighter.js';
import { handleEvents, drawVfx, drawFlash } from './vfx.js';
import { drawHud } from './hud.js';
import { handleAudioEvents, playClick, playBell } from './audio.js';
import { runDeterministicShot, SHOT_ORDER } from './shots.js';

const canvas = document.getElementById('arena');
const ctx = canvas.getContext('2d');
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

function drawWorld(ctx, state, shot) {
  const cam = cameraFor(state, shot);
  ctx.save();
  ctx.translate(640, 400);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.cx, -cam.cy);
  drawStage(ctx, state);

  // Rev 8: impact glow + ground dust render BEHIND the fighters (two-pass VFX).
  drawVfx(ctx, state, 'behind');
  const order = state.p1.x <= state.p2.x ? [state.p2, state.p1] : [state.p1, state.p2];
  for (const f of order) drawFighter(ctx, f, state, state.frame);
  drawVfx(ctx, state);
  if (state.mode === 'training') drawTrainingOverlay(ctx, state);
  ctx.restore();
  return cam;
}

function drawFightFrame(ctx, state, shot) {
  const cam = drawWorld(ctx, state, shot);
  if (shot === 'cover') {
    // Rev 8: ultra-subtle warm corner vignette — ~8% at the extreme corners only.
    const vg = ctx.createRadialGradient(640, 400, 300, 640, 400, 800);
    vg.addColorStop(0, 'rgba(70,45,20,0)');
    vg.addColorStop(0.72, 'rgba(70,45,20,0)');
    vg.addColorStop(1, 'rgba(70,45,20,0.08)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, 1280, 800);
  }
  if (state.flash > 0) {
    const hit = state.lastHit ? {
      x: (state.lastHit.x - cam.cx) * cam.zoom + 640,
      y: (state.lastHit.y - cam.cy) * cam.zoom + 400,
    } : null;
    drawFlash(ctx, state, hit);
  }
  drawHud(ctx, state);
}

function render() {
  ctx.clearRect(0, 0, ARENA_W, ARENA_H);
  if (ui === 'fight' && match) {
    drawFightFrame(ctx, match, null);
    return;
  }
  if (ui === 'title') { drawTitle(); return; }
  if (ui === 'mode') { drawMode(); return; }
  drawSelect();
}

function drawTrainingOverlay(ctx, state) {
  ctx.save();
  for (const f of [state.p1, state.p2]) {
    for (const h of getHurtboxes(f)) {
      ctx.strokeStyle = 'rgba(40,180,90,0.9)';
      ctx.lineWidth = 2;
      ctx.strokeRect(h.x, h.y, h.w, h.h);
    }
    if (f.move) {
      const box = getActiveHitbox(f, f.move, f.moveFrame);
      if (box) {
        ctx.fillStyle = 'rgba(255,60,40,0.45)';
        ctx.fillRect(box.x, box.y, box.w, box.h);
      }
      ctx.font = '700 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#17151c';
      const adv = f.move ? `block ${f.move.blockAdv >= 0 ? '+' : ''}${f.move.blockAdv}` : '';
      ctx.fillText(`${f.move.name}  ${f.move.startup}/${f.move.active}/${f.move.recovery}  ${adv}`, f.x, f.y - f.def.bodyH - 30);
    }
  }
  ctx.restore();
}

function drawTitle() {
  drawStage(ctx, { frame: 240, p1: { x: 440 }, p2: { x: 840 }, shake: 0 });
  menuRows = [];
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#17151c';
  ctx.font = '900 110px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#fff8ea';
  ctx.strokeText('KILNSTRIKE', 640, 300);
  ctx.fillText('KILNSTRIKE', 640, 300);
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillStyle = '#5e4636';
  ctx.fillText('A pottery-foundry martial arts bout — two fighters, one kiln', 640, 350);
  ctx.font = '900 30px system-ui, sans-serif';
  ctx.fillStyle = '#b82924';
  ctx.fillText('PRESS ENTER', 640, 470);
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillStyle = '#5e4636';
  ctx.fillText('P1: A/D move · W jump · S crouch · F light · G heavy · H special · R throw', 640, 560);
  ctx.fillText('P2: Arrows · J light · K heavy · L special · U throw', 640, 590);
  ctx.fillText('Best of 3 rounds · 99 seconds · Kiln Meter builds as you fight', 640, 620);
  menuRows.push({ y0: 430, y1: 500, code: 'Enter' });
  ctx.restore();
}

function drawMode() {
  drawStage(ctx, { frame: 240, p1: { x: 440 }, p2: { x: 840 }, shake: 0 });
  menuRows = [];
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#17151c';
  ctx.font = '900 54px system-ui, sans-serif';
  ctx.fillText('CHOOSE YOUR BOUT', 640, 220);
  const modes = [
    ['1 — TWO PLAYERS', 'Local versus on one keyboard'],
    ['2 — VERSUS AI', 'A readable spacing and whiff-punish rival'],
    ['3 — TRAINING', 'Hitboxes, hurtboxes and frame data on screen'],
  ];
  modes.forEach((m, i) => {
    const y = 330 + i * 110;
    const sel = modeChoice === i;
    ctx.fillStyle = sel ? 'rgba(242,178,52,0.9)' : 'rgba(255,248,234,0.85)';
    ctx.fillRect(340, y - 44, 600, 84);
    ctx.strokeStyle = '#17151c';
    ctx.lineWidth = 3;
    ctx.strokeRect(340, y - 44, 600, 84);
    ctx.fillStyle = '#17151c';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText(m[0], 640, y - 6);
    ctx.font = '700 18px system-ui, sans-serif';
    ctx.fillStyle = '#5e4636';
    ctx.fillText(m[1], 640, y + 24);
    menuRows.push({ y0: y - 44, y1: y + 40, code: `Digit${i + 1}` });
  });
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillStyle = '#5e4636';
  ctx.fillText('Press 1, 2 or 3 — then Enter', 640, 690);
  ctx.restore();
}

function drawSelect() {
  drawStage(ctx, { frame: 240, p1: { x: 440 }, p2: { x: 840 }, shake: 0 });
  menuRows = [];
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#17151c';
  ctx.font = '900 48px system-ui, sans-serif';
  ctx.fillText('CHOOSE YOUR FIGHTER', 640, 160);
  FIGHTER_IDS.forEach((id, i) => {
    const f = ROSTER[id];
    const x = 300 + i * 340;
    const sel1 = selP1 === i;
    const sel2 = selP2 === i;
    ctx.fillStyle = sel1 || sel2 ? 'rgba(242,178,52,0.9)' : 'rgba(255,248,234,0.85)';
    ctx.fillRect(x - 130, 220, 260, 300);
    ctx.strokeStyle = '#17151c';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 130, 220, 260, 300);

    ctx.fillStyle = f.colors.main;
    ctx.beginPath(); ctx.arc(x, 300, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = f.colors.accent;
    ctx.beginPath(); ctx.arc(x, 300, 44, -0.6, 0.9); ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = '#17151c';
    ctx.font = '900 30px system-ui, sans-serif';
    ctx.fillText(f.name, x, 400);
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.fillStyle = '#5e4636';
    ctx.fillText(f.epithet, x, 430);
    ctx.fillText(f.role, x, 456);
    ctx.fillText(`${f.hp} HP`, x, 486);
    if (sel1) { ctx.font = '900 22px system-ui, sans-serif'; ctx.fillStyle = '#2e7d5b'; ctx.fillText('◀ P1 ▶', x, 250); }
    if (sel2) { ctx.font = '900 22px system-ui, sans-serif'; ctx.fillStyle = '#b82924'; ctx.fillText('◀ P2 ▶', x, 250); }
  });
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillStyle = '#17151c';
  ctx.fillText('P1: A / D to choose   ·   P2: ← / → to choose   ·   ENTER to fight', 640, 600);
  ctx.restore();
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const y = ((e.clientY - rect.top) / rect.height) * ARENA_H;
  for (const row of menuRows) {
    if (y >= row.y0 && y <= row.y1) { onMenu(row.code); return; }
  }
});

export function bootKilnstrike() {
  requestAnimationFrame(frame);
}

export function runGameLoop() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {

    document.body.style.margin = '0';
    document.body.style.background = '#17151c';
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
      ctx.clearRect(0, 0, ARENA_W, ARENA_H);
      drawFightFrame(ctx, state, shot);
      requestAnimationFrame(paint);
    };
    requestAnimationFrame(paint);
    window.__shotReady = true;
    window.__kiln = state;
    return;
  }
  bootKilnstrike();
}

runGameLoop();
