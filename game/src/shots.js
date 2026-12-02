// The screenshot scenes behind ?shot=cover|early|late|end. Each one sets a
// real game state through the world's own fields — beds, inventories, day,
// season, tank — and the renderer draws that state exactly as it draws a
// live game, so every frame is what a short game really looks like and the
// same seed always gives the same frame.

import { bedRect } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY } from './render.js';

// progress per growth stage: seed 0.05, sprout 0.3, young 0.5, mature 0.7, ready 0.95.
function setBed(world, index, crop, progress, moisture, extra = {}) {
  const bed = world.state.beds[index];
  bed.crop = crop;
  bed.progress = progress;
  bed.moisture = moisture;
  bed.weed = extra.weed || false;
  bed.pest = extra.pest || null;
}

function setWeed(world, index) {
  const bed = world.state.beds[index];
  bed.crop = null;
  bed.progress = 0;
  bed.moisture = 0;
  bed.weed = true;
  bed.pest = null;
}

function canMouseAtBed(index) {
  const rect = bedRect(index);
  return { x: rect.x + rect.width - 14, y: rect.y + 14, down: true };
}

/**
 * Set `world` to the named scene and return the screen to draw over it, the
 * best score to show, and where the watering can (or seed packet) hovers.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  state.dayTime = 30;
  state.message = '';
  state.messageTimer = 0;
  if (name === 'early') {
    state.day = 2;
    state.coins = 35;
    state.energy = 92;
    state.tank = 90;
    state.raining = false;
    state.selectedSeed = 0;
    state.selectedTool = 'seed';
    state.seeds = { wortel: 2, tomat: 2, bunga: 2, labu: 1 };
    setBed(world, 0, 'wortel', 0.3, 80);
    setBed(world, 1, 'wortel', 0.5, 70);
    setBed(world, 2, 'tomat', 0.3, 80);
    setBed(world, 6, 'tomat', 0.05, 60);
    setBed(world, 7, 'bunga', 0.3, 80);
    setBed(world, 12, 'wortel', 0.05, 60);
    state.hoverBed = 1;
    return { screen: SCREEN_PLAY, best: 0, mouse: { x: 200, y: 300, down: false }, pouring: false };
  }
  if (name === 'late') {
    // day 24, Salju (winter): pumpkins and carrots rule, rain waters all.
    state.day = 24;
    state.coins = 2180;
    state.energy = 64;
    state.tank = 55;
    state.raining = true;
    state.selectedSeed = 3;
    state.selectedTool = 'can';
    state.seeds = { wortel: 5, tomat: 1, bunga: 3, labu: 4 };
    state.harvest = { wortel: 12, tomat: 9, bunga: 7, labu: 6 };
    state.stats = { planted: 41, harvested: 34, weedsCleared: 5, pestsShooed: 3, earned: 812 };
    setBed(world, 0, 'labu', 0.95, 100);
    setBed(world, 1, 'labu', 0.7, 100);
    setBed(world, 2, 'labu', 0.5, 100);
    setBed(world, 3, 'bunga', 0.95, 100);
    setBed(world, 4, 'bunga', 0.7, 100);
    setBed(world, 5, 'wortel', 0.95, 100);
    setBed(world, 6, 'labu', 0.3, 100);
    setBed(world, 7, 'wortel', 0.7, 100);
    setBed(world, 8, 'bunga', 0.5, 100);
    setBed(world, 9, 'labu', 0.95, 100);
    setBed(world, 12, 'wortel', 0.3, 100);
    setBed(world, 13, 'labu', 0.7, 100);
    setBed(world, 18, 'bunga', 0.95, 100);
    setBed(world, 19, 'wortel', 0.5, 100);
    state.hoverBed = 0;
    state.pouring = true;
    return { screen: SCREEN_PLAY, best: 1240, mouse: canMouseAtBed(0), pouring: true };
  }
  if (name === 'end') {
    state.day = 28;
    state.dayTime = 75;
    state.coins = 2450;
    state.energy = 41;
    state.tank = 30;
    state.raining = false;
    state.selectedSeed = 0;
    state.selectedTool = 'seed';
    state.seeds = { wortel: 2, tomat: 0, bunga: 1, labu: 3 };
    state.harvest = { wortel: 14, tomat: 8, bunga: 5, labu: 4 };
    state.stats = { planted: 48, harvested: 31, weedsCleared: 6, pestsShooed: 4, earned: 920 };
    setBed(world, 0, 'labu', 0.95, 40);
    setBed(world, 5, 'wortel', 0.7, 30);
    setBed(world, 12, 'bunga', 0.5, 20);
    state.over = true;
    return { screen: SCREEN_OVER, best: 2450, mouse: { x: -100, y: -100, down: false }, pouring: false };
  }
  // cover: day 12, summer, every growth stage on show, a weed, a pest,
  // the can in hand pouring on a young tomato.
  state.day = 12;
  state.coins = 1240;
  state.energy = 78;
  state.tank = 70;
  state.raining = false;
  state.selectedSeed = 1;
  state.selectedTool = 'can';
  state.seeds = { wortel: 4, tomat: 3, bunga: 2, labu: 5 };
  state.harvest = { wortel: 6, tomat: 4, bunga: 2, labu: 1 };
  state.stats = { planted: 22, harvested: 13, weedsCleared: 2, pestsShooed: 1, earned: 310 };
  setBed(world, 0, 'wortel', 0.05, 60);
  setBed(world, 1, 'wortel', 0.3, 80);
  setBed(world, 2, 'wortel', 0.5, 70);
  setBed(world, 3, 'wortel', 0.7, 80);
  setBed(world, 4, 'wortel', 0.95, 90);
  setBed(world, 5, 'tomat', 0.95, 90);
  setBed(world, 6, 'tomat', 0.3, 80);
  setBed(world, 7, 'tomat', 0.5, 10);
  setBed(world, 8, 'tomat', 0.7, 80, { pest: { timer: 14 } });
  setBed(world, 9, 'bunga', 0.5, 70);
  setBed(world, 10, 'bunga', 0.95, 90);
  setBed(world, 11, 'bunga', 0.3, 80);
  setWeed(world, 12);
  setBed(world, 13, 'labu', 0.7, 80);
  setBed(world, 14, 'labu', 0.5, 70);
  setBed(world, 18, 'tomat', 0.05, 60);
  setBed(world, 19, 'wortel', 0.7, 80);
  state.hoverBed = 7;
  state.pouring = true;
  return { screen: SCREEN_PLAY, best: 860, mouse: canMouseAtBed(7), pouring: true };
}
