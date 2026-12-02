// world.js: the game's rules and state, with no drawing and no browser in
// it. Beds, crops, soil, energy, coins, seasons and the day cycle live
// here; bees, pests, weather and the market each own their system and are
// called from sleep(). Nothing here allocates after createWorld returns
// except the small per-night pollination set.
import { CROPS, CROP_KEYS, SEASONS, DAYS_PER_SEASON, YEAR_DAYS, YEAR_GOAL, ENERGY, LAYOUT, SEED, STEP } from './config.js';
import { mulberry32 } from './random.js';
import { rollWeather, applyMorningWeather, growthFor } from './weather.js';
import { rollPrices, rollOrder, sellOne } from './market.js';
import { overnightBees, collectHoney } from './bees.js';
import { overnightPests, aphidStalls } from './pests.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSE = 2;
export const SCREEN_OVER = 3;

function bedRect(index) {
  const { x, y, cols, bedW, bedH, gapX, gapY } = LAYOUT.beds;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return { px: x + col * (bedW + gapX), py: y + row * (bedH + gapY), pw: bedW, ph: bedH };
}

export function isInSeason(cropKey, seasonIndex) {
  return CROPS[cropKey].seasons.includes(SEASONS[seasonIndex].name);
}

export function seasonIndexOf(day) {
  return Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}

export function createWorld(seed = SEED) {
  const random = mulberry32(seed);
  const beds = [];
  for (let i = 0; i < 16; i += 1) {
    const r = bedRect(i);
    beds.push({ crop: null, growth: 0, moisture: 50, fertility: 70, aphids: false, pollinated: false, ...r });
  }
  const state = {
    day: 1,
    season: 0,
    weather: 'sunny',
    coins: 20,
    coinsEarned: 0,
    energy: ENERGY.max,
    seeds: { radish: 3, lettuce: 2, carrot: 1, pumpkin: 1, daisy: 3, marigold: 1, lavender: 1, sunflower: 1 },
    harvest: {},
    honey: 0,
    hiveHoney: 0,
    bees: 0,
    beds,
    prices: {},
    order: null,
    orderBonusEarned: 0,
    selected: 'radish',
    screen: SCREEN_TITLE,
    message: 'Welcome to Honeybloom. Plant flowers and the bees will come.',
    log: [],
    gardener: { x: 470, y: 300 },
    time: 0,
    yearOver: false,
    grade: null,
    seasonGoalsMet: [false, false, false, false],
  };
  for (const k of CROP_KEYS) state.harvest[k] = 0;
  state.prices = rollPrices(random);
  state.order = rollOrder(random);

  function say(text) {
    state.message = text;
    state.log.push(`Day ${state.day}: ${text}`);
    if (state.log.length > 40) state.log.shift();
  }

  function canAfford(cost) {
    return state.coins >= cost;
  }

  function spendEnergy(cost) {
    if (state.energy < cost) return false;
    state.energy -= cost;
    return true;
  }

  // --- actions (each returns true when it did something) ---
  function plant(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed || bed.crop) return false;
    const key = state.selected;
    if ((state.seeds[key] || 0) <= 0) {
      say(`No ${CROPS[key].name} seeds. Buy more in the seed list.`);
      return false;
    }
    if (!spendEnergy(ENERGY.plant)) {
      say('Out of energy. Sleep (N) to start a fresh day.');
      return false;
    }
    bed.crop = key;
    bed.growth = 0;
    bed.aphids = false;
    bed.pollinated = false;
    state.seeds[key] -= 1;
    say(`Planted ${CROPS[key].name} in bed ${bedIndex + 1}.`);
    return true;
  }

  function water(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed || !bed.crop) return false;
    if (bed.moisture >= 100) return false;
    if (!spendEnergy(ENERGY.water)) {
      say('Out of energy. Sleep (N) to start a fresh day.');
      return false;
    }
    bed.moisture = 100;
    say(`Watered bed ${bedIndex + 1}. The soil drinks it in.`);
    return true;
  }

  function harvest(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed || !bed.crop || bed.growth < 1) return false;
    if (!spendEnergy(ENERGY.harvest)) {
      say('Out of energy. Sleep (N) to start a fresh day.');
      return false;
    }
    const key = bed.crop;
    const crop = CROPS[key];
    let yieldN = 1;
    if (isInSeason(key, state.season)) yieldN += 1;
    if (bed.pollinated) yieldN += 1;
    state.harvest[key] += yieldN;
    const notes = [];
    if (isInSeason(key, state.season)) notes.push('in-season ×2');
    if (bed.pollinated) notes.push('bee-boosted +1');
    bed.crop = null;
    bed.growth = 0;
    bed.aphids = false;
    bed.pollinated = false;
    bed.fertility = Math.max(0, bed.fertility - 20);
    say(`Harvested ${yieldN} ${crop.name}${notes.length ? ` (${notes.join(', ')})` : ''}.`);
    return true;
  }

  function squash(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed || !bed.aphids) return false;
    bed.aphids = false;
    say('Squashed an aphid. The crop can breathe again.');
    return true;
  }

  function buySeed(key) {
    const crop = CROPS[key];
    if (!crop) return false;
    if (!canAfford(crop.seedCost)) {
      say(`Need ${crop.seedCost}c for ${crop.name} seeds. Sell a harvest first.`);
      return false;
    }
    state.coins -= crop.seedCost;
    state.seeds[key] = (state.seeds[key] || 0) + 1;
    state.selected = key;
    say(`Bought 1 ${crop.name} seed for ${crop.seedCost}c.`);
    return true;
  }

  function selectSeed(key) {
    if (!CROPS[key]) return false;
    state.selected = key;
    return true;
  }

  function sell(key) {
    const earned = sellOne(state, key);
    if (earned <= 0) return false;
    const name = key === 'honey' ? 'Honey' : CROPS[key].name;
    say(`Sold 1 ${name} for ${earned}c.`);
    return true;
  }

  function collect() {
    if (state.hiveHoney <= 0) {
      say('The hive is empty. More flowers mean more honey.');
      return false;
    }
    if (!spendEnergy(ENERGY.honey)) {
      say('Out of energy. Sleep (N) to start a fresh day.');
      return false;
    }
    const got = collectHoney(state);
    say(`Collected ${got} honey from the hive.`);
    return true;
  }

  // Click a bed: aphid first, then harvest, then water, then plant.
  function clickBed(bedIndex) {
    const bed = state.beds[bedIndex];
    if (!bed) return false;
    if (bed.aphids) return squash(bedIndex);
    if (bed.crop && bed.growth >= 1) return harvest(bedIndex);
    if (bed.crop && bed.moisture < 70) return water(bedIndex);
    if (!bed.crop) return plant(bedIndex);
    say('That bed is watered and growing. Come back tomorrow.');
    return false;
  }

  // --- the day cycle ---
  function sleep() {
    if (state.yearOver) return false;
    // 1. Aphids land; ladybugs eat what they can.
    const pests = overnightPests(state, random);
    // 2. Bees pollinate tonight's growth and fill the hive.
    const honeyMade = overnightBees(state);
    // 3. Growth: aphids stall, frost stalls tender crops, dry/poor soil
    //    slows, pollination speeds.
    for (let i = 0; i < state.beds.length; i += 1) {
      const bed = state.beds[i];
      if (!bed.crop) continue;
      if (aphidStalls(bed)) continue;
      bed.growth = Math.min(1, bed.growth + growthFor(bed, CROPS[bed.crop], state.weather, bed.pollinated));
    }
    // 4. Soil: a watered bed recovers, a fallow bed recovers more; beds dry.
    for (const bed of state.beds) {
      if (bed.crop) bed.fertility = Math.min(100, bed.fertility + (bed.moisture >= 70 ? 12 : 4));
      else bed.fertility = Math.min(100, bed.fertility + 20);
      bed.moisture = Math.max(0, bed.moisture - 25);
    }
    // 5. The season goal is judged as its last day ends.
    const season = SEASONS[state.season];
    if (state.day % DAYS_PER_SEASON === 0 && state.coinsEarned >= season.goal) {
      state.seasonGoalsMet[state.season] = true;
    }
    // 6. Advance the day; roll tomorrow's weather, prices and order.
    state.day += 1;
    state.energy = ENERGY.max;
    if (state.day > YEAR_DAYS) {
      state.yearOver = true;
      state.screen = SCREEN_OVER;
      state.grade = gradeYear(state.coinsEarned);
      say(`The year is over. You earned ${state.coinsEarned}c — grade ${state.grade}.`);
      return true;
    }
    state.season = seasonIndexOf(state.day);
    state.weather = rollWeather(random, state.season);
    state.prices = rollPrices(random);
    state.order = rollOrder(random);
    const note = applyMorningWeather(state);
    const bits = [];
    if (pests.landed) bits.push(`${pests.landed} aphid${pests.landed > 1 ? 's' : ''} landed`);
    if (pests.eaten) bits.push(`ladybugs ate ${pests.eaten}`);
    if (honeyMade) bits.push(`+${honeyMade} honey`);
    if (note) bits.push(note);
    say(`Day ${state.day} · ${SEASONS[state.season].name} · ${state.weather}.` + (bits.length ? ` ${bits.join(' · ')}.` : ''));
    return true;
  }

  function reset() {
    // Fresh state from a new world with the same seed; the methods close
    // over this same `state` object, so replacing its fields resets the
    // game in place.
    const fresh = createWorld(seed).state;
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, fresh);
  }

  function step(dt, direction) {
    state.time += dt;
    if (state.screen !== SCREEN_PLAY) return 0;
    const g = state.gardener;
    const speed = 260;
    g.x = Math.min(LAYOUT.garden.w - 30, Math.max(16, g.x + direction.x * speed * dt));
    g.y = Math.min(LAYOUT.garden.y + LAYOUT.garden.h - 30, Math.max(LAYOUT.garden.y + 10, g.y + direction.y * speed * dt));
    return 0;
  }

  return {
    state, say, plant, water, harvest, squash, buySeed, selectSeed, sell,
    collect, clickBed, sleep, reset, step, isInSeason, seasonIndexOf,
  };
}

export function gradeYear(gross) {
  if (gross >= YEAR_GOAL) return 'S';
  if (gross >= 600) return 'A';
  if (gross >= 450) return 'B';
  if (gross >= 300) return 'C';
  if (gross >= 150) return 'D';
  return 'E';
}

export function seasonGoalText(state) {
  const season = SEASONS[state.season];
  const met = state.seasonGoalsMet[state.season];
  return met
    ? `${season.name} goal ✓ ${season.goal}c`
    : `${season.name} goal: ${state.coinsEarned}/${season.goal}c gross`;
}
