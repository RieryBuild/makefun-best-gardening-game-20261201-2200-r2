// input.js: keyboard + mouse. Clicks resolve in one order — aphid, then
// harvest, then water, then plant on a bed; the hive collects honey; the
// sidebar selects/buys seeds and sells harvest. Every action reports back
// through onEvent so main.js can play its sound and effect.
import { CROP_KEYS } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSE, SCREEN_OVER } from './world.js';
import { bedAt, hiveAt } from './render.js';
import { sidebarHit } from './ui.js';

export function createInput(canvas, world, onEvent) {
  const keys = new Set();
  const direction = { x: 0, y: 0 };
  const hover = { bed: -1, hive: false };
  const state = world.state;

  function keyDir() {
    const x = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    const y = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    direction.x = x;
    direction.y = y;
    world.state.facing = x !== 0 ? x : world.state.facing || 1;
  }

  function act(name, fn) {
    const ok = fn();
    if (ok) onEvent(name);
    else onEvent('error');
    return ok;
  }

  function onKeyDown(e) {
    if (e.repeat) return;
    keys.add(e.code);
    keyDir();
    const screen = state.screen;
    if (e.code === 'Space') {
      e.preventDefault();
      if (screen === SCREEN_TITLE) {
        state.screen = SCREEN_PLAY;
        onEvent('start');
      } else if (screen === SCREEN_OVER) {
        world.reset();
        state.screen = SCREEN_PLAY;
        onEvent('start');
      }
      return;
    }
    if (e.code === 'KeyP') {
      if (screen === SCREEN_PLAY) state.screen = SCREEN_PAUSE;
      else if (screen === SCREEN_PAUSE) state.screen = SCREEN_PLAY;
      onEvent('click');
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (e.code === 'KeyN') {
      if (world.sleep()) onEvent('sleep');
      return;
    }
    if (e.code === 'KeyH') {
      act('honey', () => world.collect());
      return;
    }
    if (e.code.startsWith('Digit')) {
      const n = Number(e.code.slice(5));
      if (n >= 1 && n <= CROP_KEYS.length) {
        world.selectSeed(CROP_KEYS[n - 1]);
        onEvent('click');
      }
    }
  }

  function onKeyUp(e) {
    keys.delete(e.code);
    keyDir();
  }

  function canvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  function onMouseMove(e) {
    const { x, y } = canvasPos(e);
    hover.bed = state.screen === SCREEN_PLAY ? bedAt(x, y, state) : -1;
    hover.hive = state.screen === SCREEN_PLAY ? hiveAt(x, y) : false;
  }

  function onClick(e) {
    if (state.screen !== SCREEN_PLAY) return;
    const { x, y } = canvasPos(e);
    const bed = bedAt(x, y, state);
    if (bed >= 0) {
      const before = { crop: state.beds[bed].crop, growth: state.beds[bed].growth, moisture: state.beds[bed].moisture, aphids: state.beds[bed].aphids };
      const ok = world.clickBed(bed);
      if (ok) {
        if (before.aphids) onEvent('squash');
        else if (before.crop && before.growth >= 1) onEvent('harvest', bed);
        else if (before.crop) onEvent('water');
        else onEvent('plant');
      } else {
        onEvent('error');
      }
      return;
    }
    if (hiveAt(x, y)) {
      act('honey', () => world.collect());
      return;
    }
    const hit = sidebarHit(x, y);
    if (!hit) return;
    if (hit.kind === 'seed') {
      world.selectSeed(hit.key);
      onEvent('click');
    } else if (hit.kind === 'buy') {
      act('buy', () => world.buySeed(hit.key));
    } else if (hit.kind === 'sell') {
      const ok = world.sell(hit.key);
      if (ok) onEvent('coin');
      else onEvent('error');
    }
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('click', onClick);

  return { direction, hover };
}
