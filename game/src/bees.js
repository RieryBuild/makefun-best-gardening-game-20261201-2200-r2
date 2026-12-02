// bees.js: flowers are bee infrastructure. Each blooming flower supports
// bees; each bee pollinates one nearby crop a day (faster growth, +1
// yield) and fills the hive with honey. The hive is harvested by hand.
import { CROPS, BEE_CAP, HONEY_PER_BEES, HONEY_CAP } from './config.js';

export function bloomingFlowers(state) {
  let count = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    if (crop.kind === 'flower' && bed.growth >= 1) count += 1;
  }
  return count;
}

export function beeCapacity(state) {
  let cap = 0;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    const crop = CROPS[bed.crop];
    if (crop.kind === 'flower' && bed.growth >= 1) cap += crop.beeValue;
  }
  return Math.min(BEE_CAP, cap);
}

// Overnight: bees arrive up to capacity, pollinate crops, honey accrues.
// Pollination marks the bed itself (bed.pollinated) so the bonus survives
// until harvest: a pollinated crop grows faster tonight AND yields +1.
export function overnightBees(state) {
  state.bees = beeCapacity(state);
  const growing = state.beds
    .map((b, i) => ({ bed: b, i }))
    .filter(({ bed }) => bed.crop && bed.growth < 1 && !bed.pollinated);
  // Bees visit the hungriest crops first (least growth), one per bee.
  growing.sort((a, b) => a.bed.growth - b.bed.growth);
  for (let n = 0; n < state.bees && n < growing.length; n += 1) {
    growing[n].bed.pollinated = true;
  }
  const made = Math.floor(state.bees / HONEY_PER_BEES);
  state.hiveHoney = Math.min(HONEY_CAP, state.hiveHoney + made);
  return made;
}

// Collect the hive's honey into the player's honey stock.
export function collectHoney(state) {
  const got = state.hiveHoney;
  state.hiveHoney = 0;
  state.honey += got;
  return got;
}

// Where the bees are drawn: each bee hovers near a blooming flower, with a
// slow drift so the garden feels alive. Positions are pure functions of
// time and bed index, so the same frame always draws the same bees.
export function beePositions(state, time) {
  const out = [];
  const flowers = state.beds.map((b, i) => ({ bed: b, i })).filter(({ bed }) => {
    if (!bed.crop) return false;
    const crop = CROPS[bed.crop];
    return crop.kind === 'flower' && bed.growth >= 0.5;
  });
  if (flowers.length === 0) return out;
  for (let n = 0; n < state.bees; n += 1) {
    const f = flowers[n % flowers.length];
    const bed = f.bed;
    const wobble = Math.sin(time * 2 + n * 1.7) * 10;
    const bob = Math.cos(time * 3 + n * 2.3) * 6;
    out.push({ x: bed.px + bed.pw / 2 + wobble, y: bed.py + 26 + bob, n });
  }
  return out;
}
