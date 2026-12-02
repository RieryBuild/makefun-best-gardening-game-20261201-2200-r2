// pests.js: aphids and ladybugs. Aphids land on crops and stall their
// growth; a blooming marigold attracts a ladybug, and each ladybug eats
// one aphid a night. Clicking an aphid squashes it for free.
import { CROPS, APHID_CHANCE } from './config.js';
import { chance } from './random.js';

export function ladybugCount(state) {
  let n = 0;
  for (const bed of state.beds) {
    if (bed.crop === 'marigold' && bed.growth >= 1) n += 1;
  }
  return n;
}

// Overnight: new aphids land, ladybugs eat. Returns { landed, eaten }.
export function overnightPests(state, random) {
  let landed = 0;
  let eaten = 0;
  for (const bed of state.beds) {
    if (!bed.crop || bed.growth >= 1) continue;
    if (!bed.aphids && chance(random, APHID_CHANCE)) {
      bed.aphids = true;
      landed += 1;
    }
  }
  const bugs = ladybugCount(state);
  let appetite = bugs;
  for (const bed of state.beds) {
    if (appetite <= 0) break;
    if (bed.aphids) {
      bed.aphids = false;
      appetite -= 1;
      eaten += 1;
    }
  }
  return { landed, eaten };
}

// An aphid on a bed stalls its growth for the night.
export function aphidStalls(bed) {
  return !!bed.aphids;
}
