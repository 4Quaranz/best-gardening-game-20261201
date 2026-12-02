// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and festival (game over).
//
// ?seed=N fixes the garden's random events. ?shot=cover|early|late|end
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot. ?selftest=1 runs the
// built-in play-test and reports it in window.__selftest.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_HARVEST, EVENT_OVER, EVENT_SEASON, bedIndexAt } from './world.js';
import {
  ACTION_CONFIRM, ACTION_MUTE, ACTION_NEXT_DAY, ACTION_PAUSE, ACTION_REFILL,
  createInput,
} from './input.js';
import { createAudio } from './audio.js';
import {
  SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, canRect, createRenderer,
  seedBuyRect, seedCardRect, trowelRect, wellRect,
} from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
const selftest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

const errors = [];
window.addEventListener('error', (event) => errors.push(String(event.message || event.error)));

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, { mouse: scene.mouse, pouring: scene.pouring });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runSelftest() {
  const checks = [];
  function check(name, passed) {
    checks.push({ name, passed: Boolean(passed) });
  }
  const testWorld = createWorld(createRandom(20261201));
  const s = testWorld.state;
  check('fresh state has 24 empty beds', s.beds.length === 24 && s.beds.every((b) => !b.crop && !b.weed));
  testWorld.selectSeed(0);
  const planted = testWorld.plantBed(0);
  check('plant wortel on bed 0', planted === 'plant' && s.beds[0].crop === 'wortel' && s.seeds.wortel === 2);
  const watered = testWorld.waterBed(0);
  check('water bed 0 fills moisture', watered === 'water' && s.beds[0].moisture === 100 && s.tank === 90);
  for (let i = 0; i < 1200; i += 1) {
    if (i % 60 === 0) s.beds[0].moisture = 100;
    testWorld.step(STEP);
  }
  check('watered crop grows', s.beds[0].progress > 0.5);
  const coinsBefore = s.coins;
  const harvested = testWorld.harvestBed(0);
  check('harvest ready crop pays coins', harvested === 'harvest' && s.coins === coinsBefore + 12 && s.harvest.wortel === 1);
  s.beds[3].weed = true;
  check('clear weed', testWorld.clearWeed(3) === 'weed' && !s.beds[3].weed);
  s.beds[4].crop = 'tomat';
  s.beds[4].progress = 0.5;
  s.beds[4].pest = { timer: 10 };
  check('shoo pest', testWorld.shooPest(4) === 'pest' && !s.beds[4].pest);
  const bought = testWorld.buySeed(1);
  check('buy tomato seed', bought && s.seeds.tomat === 3 && s.coins === coinsBefore + 12 - 8);
  const winter = createWorld(createRandom(7));
  winter.state.day = 22;
  winter.selectSeed(1);
  check('tomato refused in winter', winter.plantBed(0) === 'denied' && !winter.state.beds[0].crop);
  const dayBefore = winter.state.day;
  winter.endDayNow();
  check('end day advances the calendar', winter.state.day === dayBefore + 1);
  const last = createWorld(createRandom(9));
  last.state.day = 28;
  last.endDayNow();
  check('day 28 ends the game', last.state.over === true);
  renderer.draw(testWorld.state, SCREEN_PLAY, 0, { mouse: { x: -100, y: -100, down: false }, pouring: false });
  const image = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let distinct = 0;
  let prev = -1;
  for (let i = 0; i < image.length; i += 4013 * 4) {
    const value = image[i] * 65536 + image[i + 1] * 256 + image[i + 2];
    if (value !== prev) distinct += 1;
    prev = value;
  }
  check('render is not blank', distinct > 20);
  check('no window errors', errors.length === 0);
  const passed = checks.filter((c) => c.passed).length;
  window.__selftest = { passed, failed: checks.length - passed, checks, errors };
  const report = document.getElementById('selftest');
  if (report) report.textContent = JSON.stringify(window.__selftest);
  document.title = `SELFTEST ${passed}/${checks.length}`;
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    announce('Bermain. Tanam benih, siram, dan panen sebelum 28 hari habis.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.coins > best) {
      best = world.state.coins;
      saveBest(best);
    }
    announce(`Panen raya selesai. Koin akhir ${world.state.coins}. Terbaik ${best}.`);
  }

  function playSound(result) {
    if (result === 'plant') audio.plant();
    else if (result === 'water') audio.water();
    else if (result === 'harvest') {
      audio.harvest();
      audio.coin();
    } else if (result === 'weed') audio.weed();
    else if (result === 'pest') audio.pest();
    else if (result === 'denied') audio.denied();
  }

  function handleClick(click) {
    if (!click) return;
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      return;
    }
    for (let i = 0; i < 4; i += 1) {
      const buy = seedBuyRect(i);
      if (click.x >= buy.x && click.x < buy.x + buy.width && click.y >= buy.y && click.y < buy.y + buy.height) {
        if (world.buySeed(i)) {
          world.selectSeed(i);
          audio.coin();
        } else audio.denied();
        return;
      }
      const card = seedCardRect(i);
      if (click.x >= card.x && click.x < card.x + card.width && click.y >= card.y && click.y < card.y + card.height) {
        world.selectSeed(i);
        audio.unlock();
        return;
      }
    }
    const can = canRect();
    if (click.x >= can.x && click.x < can.x + can.width && click.y >= can.y && click.y < can.y + can.height) {
      world.selectTool('can');
      return;
    }
    const trowel = trowelRect();
    if (click.x >= trowel.x && click.x < trowel.x + trowel.width && click.y >= trowel.y && click.y < trowel.y + trowel.height) {
      world.selectTool('trowel');
      return;
    }
    const well = wellRect();
    if (click.x >= well.x && click.x < well.x + well.width && click.y >= well.y && click.y < well.y + well.height) {
      if (world.refillTank()) audio.water();
      else audio.denied();
      return;
    }
    const bed = bedIndexAt(click.x, click.y);
    if (bed >= 0) {
      const result = world.actOnBed(bed);
      playSound(result);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    const seedKey = input.takeSeedKey();
    if (seedKey !== null) world.selectSeed(seedKey);
    const toolKey = input.takeToolKey();
    if (toolKey === 'can') world.selectTool('can');
    if (toolKey === 'trowel') world.selectTool('trowel');
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Suara mati.' : 'Suara hidup.');
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (actions & ACTION_CONFIRM) startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
      announce(screen === SCREEN_PAUSED ? 'Jeda.' : 'Bermain.');
      return;
    }
    if (screen === SCREEN_PAUSED) return;
    if (actions & ACTION_NEXT_DAY) {
      const events = world.endDayNow();
      audio.dayEnd();
      if (events & EVENT_SEASON) audio.season();
      if (events & EVENT_OVER) endGame();
      return;
    }
    if (actions & ACTION_REFILL) {
      if (world.refillTank()) audio.water();
      else audio.denied();
    }
    if (actions & ACTION_CONFIRM) {
      const result = world.waterAllDry();
      playSound(result);
    }
  }

  function step(now) {
    const mouse = input.mouse();
    const bed = bedIndexAt(mouse.x, mouse.y);
    world.state.hoverBed = bed;
    world.state.pouring = mouse.down && world.state.selectedTool === 'can';
    if (mouse.down && screen === SCREEN_PLAY && bed >= 0 && world.state.selectedTool === 'can') {
      const result = world.waterBed(bed);
      if (result === 'water') audio.water();
    }
    const events = world.step(STEP);
    if (events & EVENT_HARVEST) audio.harvest();
    if (events & EVENT_SEASON) audio.season();
    if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    handleClick(input.takeClick());
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step(now);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, { mouse: input.mouse(), pouring: world.state.pouring });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    }
  });

  announce('Kebun Empat Musim. Tekan Spasi atau klik untuk mulai.');
  requestAnimationFrame(frame);
}

if (selftest) runSelftest();
else if (shot) runShot(shot);
else runGame();
