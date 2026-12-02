// HONEYBLOOM — a garden of bees and blossoms.
// config.js: every number the game runs on. One place, no magic numbers
// anywhere else. Crops pay off on different schedules; flowers are not
// just crops, they are bee infrastructure. Seasons reward different crops.
export const CANVAS = { width: 1280, height: 720 };

// Palette: honey-gold morning. Warm amber + cream + sage, lavender accents.
// Deliberately not Verdant Vale's sage-and-terracotta allotment.
export const PALETTE = {
  skyTop: '#ffe9b8',
  skyBottom: '#fff6dd',
  grass: '#8fbf6a',
  grassDark: '#7aab58',
  path: '#e8cf9e',
  pathEdge: '#c9a86a',
  soil: '#6b4a2f',
  soilRich: '#7d5a38',
  soilDry: '#8a6b45',
  soilPoor: '#9c7f57',
  bedEdge: '#4e3421',
  water: '#5fb7e8',
  waterDark: '#3a8fc4',
  honey: '#f2b705',
  honeyDark: '#d19400',
  hive: '#e8a93c',
  hiveDark: '#b97e1e',
  cream: '#fff8e7',
  ink: '#3a2a18',
  inkSoft: '#6b563e',
  panel: '#fff3d0',
  panelEdge: '#d9b96a',
  accent: '#7a4fd0',
  danger: '#c0392b',
  good: '#2e7d32',
  frost: '#bfe3f2',
  heat: '#ff9a3c',
};

// Season goals are CUMULATIVE gross thresholds, judged at the season's
// last day, and they ramp to the year goal: meeting every season goal
// earns the S grade. (Earlier values 120/220/320/420 summed far below the
// 800c year goal, so the goals were trivially met and the final one did
// not mean S. A decent player earns ~35c/day; a casual one ~20-25c/day.)
export const SEASONS = [
  { name: 'Spring', days: 7, goal: 150, tint: '#bfe3a0', weather: { rain: 0.3, frost: 0.1, heat: 0.05 } },
  { name: 'Summer', days: 7, goal: 350, tint: '#ffd76a', weather: { rain: 0.2, frost: 0.0, heat: 0.2 } },
  { name: 'Autumn', days: 7, goal: 550, tint: '#f2a65a', weather: { rain: 0.3, frost: 0.1, heat: 0.05 } },
  { name: 'Winter', days: 7, goal: 800, tint: '#cfe8f5', weather: { rain: 0.2, frost: 0.35, heat: 0.0 } },
];
export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = 28;
export const YEAR_GOAL = 800;

// Crops. kind: 'veg' sells for coins, 'flower' feeds bees (and sells a
// little). growDays is the schedule; in-season crops yield x2. hardy crops
// ignore frost. beeValue is how many bees one blooming flower supports.
// ladybug: marigold blooms attract ladybugs that eat aphids.
export const CROPS = {
  radish:    { name: 'Radish',    kind: 'veg',    growDays: 1, seedCost: 2, sell: 6,  seasons: ['Spring', 'Winter'], hardy: true,  beeValue: 0, color: '#e05a7a', leaf: '#5da24a' },
  lettuce:   { name: 'Lettuce',   kind: 'veg',    growDays: 2, seedCost: 3, sell: 10, seasons: ['Autumn'],          hardy: false, beeValue: 0, color: '#7cc24a', leaf: '#4e8f3a' },
  carrot:    { name: 'Carrot',    kind: 'veg',    growDays: 3, seedCost: 4, sell: 14, seasons: ['Summer'],          hardy: false, beeValue: 0, color: '#f28c28', leaf: '#3f7d33' },
  pumpkin:   { name: 'Pumpkin',   kind: 'veg',    growDays: 4, seedCost: 8, sell: 22, seasons: ['Autumn'],          hardy: false, beeValue: 0, color: '#f08c1e', leaf: '#2f6b2a' },
  daisy:     { name: 'Daisy',     kind: 'flower', growDays: 1, seedCost: 2, sell: 4,  seasons: ['Spring'],          hardy: false, beeValue: 1, color: '#ffffff', leaf: '#6aa84f' },
  marigold:  { name: 'Marigold',  kind: 'flower', growDays: 2, seedCost: 4, sell: 8,  seasons: ['Winter'],          hardy: true,  beeValue: 2, color: '#ff9f1c', leaf: '#4e8f3a', ladybug: true },
  lavender:  { name: 'Lavender',  kind: 'flower', growDays: 3, seedCost: 6, sell: 14, seasons: ['Autumn'],          hardy: false, beeValue: 3, color: '#9b7ede', leaf: '#5a7d4a' },
  sunflower: { name: 'Sunflower', kind: 'flower', growDays: 4, seedCost: 8, sell: 18, seasons: ['Summer'],          hardy: false, beeValue: 4, color: '#ffd21f', leaf: '#3f7d33' },
};
export const CROP_KEYS = ['radish', 'lettuce', 'carrot', 'pumpkin', 'daisy', 'marigold', 'lavender', 'sunflower'];
export const VEG_KEYS = ['radish', 'lettuce', 'carrot', 'pumpkin'];
export const FLOWER_KEYS = ['daisy', 'marigold', 'lavender', 'sunflower'];

export const WEATHER = {
  sunny:     { name: 'Sunny',    icon: '☀', tint: null,       blurb: 'Clear skies. Crops grow as normal.' },
  rain:      { name: 'Rain',     icon: '☂', tint: '#9fc4d8',  blurb: 'Rain waters every bed for free.' },
  frost:     { name: 'Frost',    icon: '❄', tint: '#bfe3f2',  blurb: 'Frost nips tender crops. Hardy crops shrug it off.' },
  heatwave:  { name: 'Heatwave', icon: '♨', tint: '#ffb066',  blurb: 'Beds dry out fast. Water again after noon.' },
};

export const ENERGY = { max: 100, plant: 5, water: 3, harvest: 4, honey: 2, squash: 0, sell: 0 };
export const HONEY_SELL = 10;
export const HONEY_PER_BEES = 3; // 1 honey per 3 bees per day
export const HONEY_CAP = 20;
export const BEE_CAP = 12;
export const APHID_CHANCE = 0.08;
export const ORDER_BONUS = 15;

// Layout (1280x720). Garden left, sidebar right, hive bottom-left.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 44 },
  garden: { x: 0, y: 44, w: 936, h: 676 },
  beds: { x: 24, y: 64, cols: 4, rows: 4, bedW: 148, bedH: 102, gapX: 20, gapY: 16 },
  hive: { x: 40, y: 560, w: 150, h: 130 },
  sidebar: { x: 948, y: 44, w: 320, h: 676 },
};
export const STEP = 1 / 60;
export const SEED = 20261202;
