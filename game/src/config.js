// Kebun Empat Musim — tuning for the whole garden (one place to balance it).
// A 6x4 bed garden, four seasons of seven days, four crops with their own
// season, price and growth time. All times are seconds of watered growth.

export const STEP = 1 / 60;
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const BEST_KEY = 'kebun-empat-musim-best';

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const BED_WIDTH = 132;
export const BED_HEIGHT = 104;
export const BED_GAP_X = 10;
export const BED_GAP_Y = 10;
export const GARDEN_X = 28;
export const GARDEN_Y = 150;

export const DAY_SECONDS = 75;
export const DAYS_PER_SEASON = 7;
export const TOTAL_DAYS = 28;
export const SEASONS = [
  { id: 'semi', name: 'Semi', color: '#7ec850', sky: ['#bfe8a8', '#e8f7d8'] },
  { id: 'panas', name: 'Panas', color: '#f2b705', sky: ['#ffe9a8', '#fff6d8'] },
  { id: 'gugur', name: 'Gugur', color: '#e07b39', sky: ['#f7c98f', '#fdeeda'] },
  { id: 'salju', name: 'Salju', color: '#7fb3d5', sky: ['#cfe4f2', '#eef6fb'] },
];

export const ENERGY_MAX = 100;
export const ENERGY_PLANT = 2;
export const ENERGY_WATER = 1;
export const ENERGY_HARVEST = 1;
export const ENERGY_WEED = 2;
export const ENERGY_PEST = 1;
export const ENERGY_DAY_REFILL = 50;

export const TANK_MAX = 100;
export const WATER_PER_BED = 10;
export const MOISTURE_MAX = 100;
export const MOISTURE_DRY_SECONDS = 25;

export const START_COINS = 40;
export const RAIN_CHANCE = 0.25;
export const WEED_CHANCE = 0.3;
export const PEST_CHANCE = 0.35;
export const PEST_EAT_SECONDS = 20;

// A crop: what it costs, what it sells for, how long it takes (watered
// seconds from seed to ready) and which seasons it will grow in at all.
export const CROPS = [
  { id: 'wortel', name: 'Wortel', price: 5, sell: 12, growSeconds: 18, seasons: ['semi', 'panas', 'gugur', 'salju'], leaf: '#3f9e4d', fruit: '#e8821e' },
  { id: 'tomat', name: 'Tomat', price: 8, sell: 20, growSeconds: 24, seasons: ['semi', 'panas'], leaf: '#2e7d32', fruit: '#d7263d' },
  { id: 'bunga', name: 'Bunga Matahari', price: 10, sell: 26, growSeconds: 30, seasons: ['semi', 'panas', 'gugur'], leaf: '#4c9a2a', fruit: '#f7c948' },
  { id: 'labu', name: 'Labu', price: 12, sell: 30, growSeconds: 36, seasons: ['gugur', 'salju'], leaf: '#2f7d4f', fruit: '#e8722a' },
];

export const STAGE_NAMES = ['Benih', 'Tunas', 'Muda', 'Dewasa', 'Siap panen'];
export const TOOL_SEED = 'seed';
export const TOOL_CAN = 'can';
export const TOOL_TROWEL = 'trowel';
