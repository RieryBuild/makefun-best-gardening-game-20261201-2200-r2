// shots.js: the screenshot scenes behind ?shot=title|play|bees|market.
// Each one plays the real rules forward from a fresh world with a fixed
// script, so the frame is what a real game looks like and the same seed
// always gives the same frame. No Math.random anywhere in here.
import { CROP_KEYS, SEASONS, CROPS } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, isInSeason } from './world.js';

// One sensible day: harvest what's ready, plant the empties (in-season
// first, flowers mixed in for bees), water the thirsty, squash aphids,
// collect honey, sell to fill the order. Energy runs out naturally.
// Seeds are topped up every morning: the garden must stay full, and a
// one-time stock-up leaves it empty by day 3.
function autopilotDay(world, opts = {}) {
  const s = world.state;
  stockUp(world);
  // Harvest ready VEGETABLES first (frees beds + energy for planting).
  // Flowers are left standing: a blooming flower feeds the bees, and the
  // bees are worth more than the few coins a flower sells for. The player
  // can still harvest a flower by hand when they want its coins.
  // (opts.noHarvest keeps ready vegetables standing for the market shot.)
  if (!opts.noHarvest) {
    for (let i = 0; i < s.beds.length; i += 1) {
      const bed = s.beds[i];
      if (bed.crop && bed.growth >= 1 && CROPS[bed.crop].kind === 'veg') world.harvest(i);
    }
  }
  // Squash aphids (free).
  for (let i = 0; i < s.beds.length; i += 1) {
    if (s.beds[i].aphids) world.squash(i);
  }
  // Plant empties: in-season crops first, then a flower every third bed —
  // but cap flowers at 6 standing: flowers never leave (they feed the
  // bees), so without a cap they crowd out the vegetables that pay.
  const order = [...CROP_KEYS].sort((a, b) => {
    const ai = isInSeason(a, s.season) ? 0 : 1;
    const bi = isInSeason(b, s.season) ? 0 : 1;
    return ai - bi;
  });
  let flowers = s.beds.filter((b) => b.crop && CROPS[b.crop].kind === 'flower').length;
  let planted = 0;
  for (let i = 0; i < s.beds.length; i += 1) {
    const bed = s.beds[i];
    if (bed.crop) continue;
    // Every third empty bed gets a flower (bees need them).
    const wantFlower = planted % 3 === 2 && flowers < 6;
    const key = wantFlower ? pickFlower(s, order) : pickVeg(s, order);
    if (!key) continue;
    world.selectSeed(key);
    if (world.plant(i)) {
      planted += 1;
      if (CROPS[key].kind === 'flower') flowers += 1;
    }
  }
  // Water every planted bed below 70.
  for (let i = 0; i < s.beds.length; i += 1) {
    const bed = s.beds[i];
    if (bed.crop && bed.moisture < 70) world.water(i);
  }
  // Collect honey when the hive holds enough to matter.
  if (s.hiveHoney >= 5) world.collect();
  // Sell: fill the order, then sell surplus vegetables (keep flowers for bees).
  if (!opts.holdSales) {
    const o = s.order;
    if (o && !o.done) {
      while (o.sold < o.qty && (s.harvest[o.crop] || 0) > 0) world.sell(o.crop);
    }
    for (const k of CROP_KEYS) {
      const crop = s.harvest[k] || 0;
      if (crop > 3) world.sell(k);
    }
    if (s.honey > 4) world.sell('honey');
  }
  world.sleep();
}

function pickFlower(s, order) {
  const flowers = ['daisy', 'marigold', 'lavender', 'sunflower'];
  for (const k of order) {
    if (flowers.includes(k) && (s.seeds[k] || 0) > 0) return k;
  }
  return pickAny(s, order);
}

function pickVeg(s, order) {
  const vegs = ['radish', 'lettuce', 'carrot', 'pumpkin'];
  for (const k of order) {
    if (vegs.includes(k) && (s.seeds[k] || 0) > 0) return k;
  }
  return pickAny(s, order);
}

function pickAny(s, order) {
  for (const k of order) {
    if ((s.seeds[k] || 0) > 0) return k;
  }
  return null;
}

// Buy a few seeds before the run so the autopilot never stalls on stock.
// Vegetables first (they pay the bills); flower seeds only while the
// garden is short of flowers — flowers are bought to feed bees, not to
// fill beds that should grow vegetables.
function stockUp(world) {
  const s = world.state;
  const flowers = s.beds.filter((b) => b.crop && CROPS[b.crop].kind === 'flower').length;
  for (const k of ['radish', 'lettuce', 'carrot', 'pumpkin']) {
    while ((s.seeds[k] || 0) < 3 && s.coins >= 10) world.buySeed(k);
  }
  if (flowers < 6) {
    for (const k of ['daisy', 'marigold', 'lavender', 'sunflower']) {
      while ((s.seeds[k] || 0) < 2 && s.coins >= 10) world.buySeed(k);
    }
  }
}

function runDays(world, n, opts) {
  for (let i = 0; i < n; i += 1) {
    if (world.state.yearOver) break;
    autopilotDay(world, opts);
  }
}

export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  s.screen = SCREEN_PLAY;
  if (name === 'title') {
    runDays(world, 11);
    s.screen = SCREEN_TITLE;
    s.time = 4;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'bees') {
    runDays(world, 9);
    // The gardener tends the hive, standing beside it on the path.
    s.gardener.x = 225;
    s.gardener.y = 640;
    s.time = 7;
    return { screen: SCREEN_PLAY, best: s.coinsEarned };
  }
  if (name === 'market') {
    runDays(world, 12, {});
    // Two quiet days: no sales, and no harvest on the last day, so the
    // harvest and the order show with ready vegetables standing.
    autopilotDay(world, { holdSales: true });
    autopilotDay(world, { holdSales: true, noHarvest: true });
    s.time = 11;
    return { screen: SCREEN_PLAY, best: s.coinsEarned };
  }
  // 'play' (the cover) and anything else: a rich mid-year garden.
  runDays(world, 11);
  s.time = 9;
  return { screen: SCREEN_PLAY, best: s.coinsEarned };
}
