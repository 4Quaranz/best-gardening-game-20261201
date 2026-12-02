// The garden itself: 24 beds, four crops, four seasons of seven days. A bed
// holds one crop that grows only while it is watered; a dry bed waits, a
// weedy bed cannot be planted, a pest eats its crop if nobody shoos it.
// Days end on a timer or on N; after day 28 the harvest festival closes
// the game and the coins are the final score.

import {
  BED_GAP_X, BED_GAP_Y, BED_HEIGHT, BED_WIDTH, CROPS, DAYS_PER_SEASON,
  DAY_SECONDS, ENERGY_DAY_REFILL, ENERGY_HARVEST, ENERGY_MAX, ENERGY_PEST,
  ENERGY_PLANT, ENERGY_WATER, ENERGY_WEED, GARDEN_X, GARDEN_Y, GRID_COLS,
  GRID_ROWS, MOISTURE_DRY_SECONDS, MOISTURE_MAX, PEST_CHANCE, PEST_EAT_SECONDS,
  RAIN_CHANCE, SEASONS, START_COINS, TANK_MAX, TOTAL_DAYS, WATER_PER_BED,
  WEED_CHANCE,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HARVEST = 1;
export const EVENT_OVER = 2;
export const EVENT_DAY = 4;
export const EVENT_SEASON = 8;

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) || null;
}

export function seasonOfDay(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function bedIndexAt(x, y) {
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const bx = GARDEN_X + col * (BED_WIDTH + BED_GAP_X);
      const by = GARDEN_Y + row * (BED_HEIGHT + BED_GAP_Y);
      if (x >= bx && x < bx + BED_WIDTH && y >= by && y < by + BED_HEIGHT) {
        return row * GRID_COLS + col;
      }
    }
  }
  return -1;
}

export function bedRect(index) {
  const row = Math.floor(index / GRID_COLS);
  const col = index % GRID_COLS;
  return {
    x: GARDEN_X + col * (BED_WIDTH + BED_GAP_X),
    y: GARDEN_Y + row * (BED_HEIGHT + BED_GAP_Y),
    width: BED_WIDTH,
    height: BED_HEIGHT,
  };
}

export function stageOf(bed) {
  if (!bed.crop) return -1;
  return Math.min(4, Math.floor(bed.progress * 5));
}

export function createWorld(random) {
  const state = {
    day: 1,
    dayTime: 0,
    raining: false,
    coins: START_COINS,
    energy: ENERGY_MAX,
    tank: TANK_MAX,
    selectedSeed: 0,
    selectedTool: 'seed',
    seeds: { wortel: 3, tomat: 2, bunga: 2, labu: 1 },
    harvest: { wortel: 0, tomat: 0, bunga: 0, labu: 0 },
    beds: [],
    message: '',
    messageTimer: 0,
    over: false,
    stats: { planted: 0, harvested: 0, weedsCleared: 0, pestsShooed: 0, earned: 0 },
    hoverBed: -1,
    pouring: false,
  };

  function freshBeds() {
    const beds = [];
    for (let i = 0; i < GRID_COLS * GRID_ROWS; i += 1) {
      beds.push({ crop: null, progress: 0, moisture: 0, weed: false, pest: null });
    }
    return beds;
  }

  function say(message) {
    state.message = message;
    state.messageTimer = 4;
  }

  function rollWeather() {
    state.raining = random.next() < RAIN_CHANCE;
    if (state.raining) {
      for (const bed of state.beds) bed.moisture = MOISTURE_MAX;
    }
  }

  function spawnWeed() {
    if (random.next() >= WEED_CHANCE) return;
    const empty = [];
    for (let i = 0; i < state.beds.length; i += 1) {
      if (!state.beds[i].crop && !state.beds[i].weed) empty.push(i);
    }
    if (empty.length > 0) state.beds[random.pick(empty)].weed = true;
  }

  function spawnPest() {
    if (random.next() >= PEST_CHANCE) return;
    const growing = [];
    for (let i = 0; i < state.beds.length; i += 1) {
      if (state.beds[i].crop && !state.beds[i].pest) growing.push(i);
    }
    if (growing.length > 0) state.beds[random.pick(growing)].pest = { timer: PEST_EAT_SECONDS };
  }

  function endDay() {
    // Overnight: watered crops put on a quarter of their growth, the soil
    // dries a little, the gardener rests and the next day may bring rain,
    // weeds or pests. The season turns every seven days.
    for (const bed of state.beds) {
      if (bed.crop && bed.moisture > 50) bed.progress = Math.min(1, bed.progress + 0.25);
      bed.moisture = Math.max(0, bed.moisture - 40);
    }
    state.energy = Math.min(ENERGY_MAX, state.energy + ENERGY_DAY_REFILL);
    const oldSeason = seasonOfDay(state.day).id;
    state.day += 1;
    state.dayTime = 0;
    let events = EVENT_DAY;
    if (state.day > TOTAL_DAYS) {
      state.over = true;
      return events | EVENT_OVER;
    }
    if (seasonOfDay(state.day).id !== oldSeason) {
      events |= EVENT_SEASON;
      say(`Musim ${seasonOfDay(state.day).name} tiba!`);
    }
    rollWeather();
    spawnWeed();
    spawnPest();
    return events;
  }

  const world = {
    state,
    reset() {
      state.day = 1;
      state.dayTime = 0;
      state.coins = START_COINS;
      state.energy = ENERGY_MAX;
      state.tank = TANK_MAX;
      state.selectedSeed = 0;
      state.selectedTool = 'seed';
      state.seeds = { wortel: 3, tomat: 2, bunga: 2, labu: 1 };
      state.harvest = { wortel: 0, tomat: 0, bunga: 0, labu: 0 };
      state.beds = freshBeds();
      state.message = '';
      state.messageTimer = 0;
      state.over = false;
      state.stats = { planted: 0, harvested: 0, weedsCleared: 0, pestsShooed: 0, earned: 0 };
      state.hoverBed = -1;
      state.pouring = false;
      rollWeather();
    },
    season() {
      return seasonOfDay(state.day);
    },
    score() {
      return state.coins;
    },
    buySeed(index) {
      const crop = CROPS[index];
      if (!crop) return false;
      if (state.coins < crop.price) {
        say(`Koin tidak cukup untuk benih ${crop.name}.`);
        return false;
      }
      state.coins -= crop.price;
      state.seeds[crop.id] += 1;
      return true;
    },
    selectSeed(index) {
      if (index >= 0 && index < CROPS.length) {
        state.selectedSeed = index;
        state.selectedTool = 'seed';
      }
    },
    selectTool(tool) {
      state.selectedTool = tool;
    },
    refillTank() {
      if (state.tank >= TANK_MAX) {
        say('Tangki air sudah penuh.');
        return false;
      }
      state.tank = TANK_MAX;
      say('Tangki air terisi penuh dari sumur.');
      return true;
    },
    actOnBed(index) {
      // One click does the obvious thing for the bed under it: clear a
      // weed, shoo a pest, harvest a ripe crop, water a thirsty one, or
      // plant the selected seed in an empty bed.
      const bed = state.beds[index];
      if (!bed) return 'none';
      if (bed.pest) return this.shooPest(index);
      if (bed.weed) return this.clearWeed(index);
      if (bed.crop && stageOf(bed) >= 4) return this.harvestBed(index);
      if (bed.crop) return this.waterBed(index);
      return this.plantBed(index);
    },
    plantBed(index) {
      const bed = state.beds[index];
      const crop = CROPS[state.selectedSeed];
      if (!bed || bed.crop || bed.weed) return 'none';
      if (state.seeds[crop.id] <= 0) {
        say(`Benih ${crop.name} habis — beli dulu di rak benih.`);
        return 'denied';
      }
      if (!crop.seasons.includes(seasonOfDay(state.day).id)) {
        say(`${crop.name} tidak tumbuh di musim ${seasonOfDay(state.day).name}.`);
        return 'denied';
      }
      if (state.energy < ENERGY_PLANT) {
        say('Energi habis — akhiri hari dengan N untuk beristirahat.');
        return 'denied';
      }
      state.seeds[crop.id] -= 1;
      state.energy -= ENERGY_PLANT;
      bed.crop = crop.id;
      bed.progress = 0;
      bed.moisture = 20;
      state.stats.planted += 1;
      return 'plant';
    },
    waterBed(index) {
      const bed = state.beds[index];
      if (!bed || !bed.crop) return 'none';
      if (state.tank < WATER_PER_BED) {
        say('Tangki air kosong — isi di sumur (R).');
        return 'denied';
      }
      if (state.energy < ENERGY_WATER) {
        say('Energi habis — akhiri hari dengan N untuk beristirahat.');
        return 'denied';
      }
      if (bed.moisture >= MOISTURE_MAX) return 'none';
      state.tank -= WATER_PER_BED;
      state.energy -= ENERGY_WATER;
      bed.moisture = MOISTURE_MAX;
      return 'water';
    },
    waterAllDry() {
      // The can pours on the hovered bed; holding Space waters it too.
      if (state.hoverBed >= 0) return this.waterBed(state.hoverBed);
      return 'none';
    },
    harvestBed(index) {
      const bed = state.beds[index];
      if (!bed || !bed.crop || stageOf(bed) < 4) return 'none';
      if (state.energy < ENERGY_HARVEST) {
        say('Energi habis — akhiri hari dengan N untuk beristirahat.');
        return 'denied';
      }
      const crop = cropById(bed.crop);
      state.energy -= ENERGY_HARVEST;
      state.harvest[crop.id] += 1;
      state.coins += crop.sell;
      state.stats.harvested += 1;
      state.stats.earned += crop.sell;
      bed.crop = null;
      bed.progress = 0;
      bed.moisture = 0;
      return 'harvest';
    },
    clearWeed(index) {
      const bed = state.beds[index];
      if (!bed || !bed.weed) return 'none';
      if (state.energy < ENERGY_WEED) {
        say('Energi habis — akhiri hari dengan N untuk beristirahat.');
        return 'denied';
      }
      state.energy -= ENERGY_WEED;
      bed.weed = false;
      state.stats.weedsCleared += 1;
      return 'weed';
    },
    shooPest(index) {
      const bed = state.beds[index];
      if (!bed || !bed.pest) return 'none';
      if (state.energy < ENERGY_PEST) {
        say('Energi habis — akhiri hari dengan N untuk beristirahat.');
        return 'denied';
      }
      state.energy -= ENERGY_PEST;
      bed.pest = null;
      state.stats.pestsShooed += 1;
      return 'pest';
    },
    step(dt) {
      if (state.over) return EVENT_NONE;
      let events = EVENT_NONE;
      state.dayTime += dt;
      if (state.messageTimer > 0) state.messageTimer -= dt;
      const season = seasonOfDay(state.day);
      for (const bed of state.beds) {
        if (!bed.crop) continue;
        if (state.raining) bed.moisture = MOISTURE_MAX;
        else if (bed.moisture > 0) bed.moisture = Math.max(0, bed.moisture - (MOISTURE_MAX / MOISTURE_DRY_SECONDS) * dt);
        if (bed.moisture > 0) {
          const crop = cropById(bed.crop);
          bed.progress = Math.min(1, bed.progress + dt / crop.growSeconds);
        }
        if (bed.pest) {
          bed.pest.timer -= dt;
          if (bed.pest.timer <= 0) {
            const crop = cropById(bed.crop);
            bed.crop = null;
            bed.progress = 0;
            bed.moisture = 0;
            bed.pest = null;
            say(`Hama memakan ${crop.name}!`);
          }
        }
      }
      if (state.dayTime >= DAY_SECONDS) events |= endDay();
      return events;
    },
    endDayNow() {
      if (state.over) return EVENT_NONE;
      return endDay();
    },
  };
  world.reset();
  return world;
}
