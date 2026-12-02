// main.js: boot + the one loop. Normal play runs requestAnimationFrame;
// ?shot=name stages a deterministic scene, draws it once and raises
// window.__shotReady for the screenshot tool. The play-test hooks live on
// window.__honey (state snapshot + the world, for real-input tests).
import { CANVAS, STEP } from './config.js';
import { createWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER } from './world.js';
import { renderGarden } from './render.js';
import { renderUI, renderTitle, renderPause, renderOver } from './ui.js';
import { createInput } from './input.js';
import { makeAudio } from './audio.js';
import { makeEffects } from './effects.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS.width;
canvas.height = CANVAS.height;

const world = createWorld();
const state = world.state;
const audio = makeAudio();
const fx = makeEffects();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

function snapshot() {
  return {
    day: state.day,
    season: state.season,
    weather: state.weather,
    coins: state.coins,
    coinsEarned: state.coinsEarned,
    energy: state.energy,
    seeds: { ...state.seeds },
    harvest: { ...state.harvest },
    honey: state.honey,
    hiveHoney: state.hiveHoney,
    bees: state.bees,
    screen: state.screen,
    grade: state.grade,
    selected: state.selected,
    message: state.message,
    order: state.order ? { ...state.order } : null,
    prices: { ...state.prices },
    gardener: { x: Math.round(state.gardener.x), y: Math.round(state.gardener.y) },
    beds: state.beds.map((b) => ({
      crop: b.crop, growth: Math.round(b.growth * 100) / 100,
      moisture: Math.round(b.moisture), fertility: Math.round(b.fertility),
      aphids: b.aphids, pollinated: b.pollinated,
    })),
  };
}

window.__honey = { state: snapshot, world, version: 'honeybloom-1' };

const input = createInput(canvas, world, (name, bedIndex) => {
  if (name === 'plant') audio.playEvent('plant');
  else if (name === 'water') audio.playEvent('water');
  else if (name === 'harvest') {
    audio.playEvent('harvest');
    if (typeof bedIndex === 'number') {
      const bed = state.beds[bedIndex];
      fx.burst(bed.px + bed.pw / 2, bed.py + bed.ph / 2, '#ffd21f');
    }
  } else if (name === 'coin') audio.playEvent('coin');
  else if (name === 'honey') audio.playEvent('bee');
  else if (name === 'sleep') audio.playEvent('sleep');
  else if (name === 'error') audio.playEvent('error');
  else audio.playEvent('click');
});

function draw() {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  renderGarden(ctx, state, input.hover);
  fx.draw(ctx, state.time);
  renderUI(ctx, state, input.hover);
  if (state.screen === SCREEN_TITLE) renderTitle(ctx, state);
  else if (state.screen === SCREEN_PAUSE) renderPause(ctx);
  else if (state.screen === SCREEN_OVER) renderOver(ctx, state);
}

if (shotName) {
  // Deterministic scene: stage it, draw once, signal ready.
  stageShot(shotName, world);
  draw();
  window.__shotReady = true;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      world.step(STEP, input.direction);
      fx.update(STEP, state.time);
      acc -= STEP;
    }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
