// weather.js: one weather roll per morning, biased by season. Rain waters
// every bed for free; frost nips tender crops; a heatwave dries beds out.
// The roll comes from the world's seeded generator, so replays match.
import { SEASONS, WEATHER } from './config.js';
import { chance } from './random.js';

export function rollWeather(random, seasonIndex) {
  const bias = SEASONS[seasonIndex].weather;
  const r = random();
  if (r < bias.rain) return 'rain';
  if (r < bias.rain + bias.frost) return 'frost';
  if (r < bias.rain + bias.frost + bias.heat) return 'heatwave';
  return 'sunny';
}

export function weatherBlurb(kind) {
  return WEATHER[kind].blurb;
}

// Apply the morning's weather to every bed. Returns a note for the field
// log, or '' when nothing changed.
export function applyMorningWeather(state) {
  const kind = state.weather;
  if (kind === 'rain') {
    for (const bed of state.beds) bed.moisture = 100;
    return 'Rain watered every bed for free';
  }
  if (kind === 'heatwave') {
    for (const bed of state.beds) bed.moisture = Math.max(0, bed.moisture - 60);
    return 'Heatwave dried the beds — water again';
  }
  return '';
}

// Overnight growth for one bed. Returns the growth added (0 when stalled).
// Frost stalls tender crops; a dry bed grows at half speed; poor soil
// (fertility < 40) halves it again; a pollinated crop grows 50% faster.
export function growthFor(bed, crop, weather, pollinated) {
  if (!crop) return 0;
  if (weather === 'frost' && !crop.hardy) return 0;
  let rate = 1;
  if (bed.moisture < 30) rate *= 0.5;
  if (bed.fertility < 40) rate *= 0.5;
  if (pollinated) rate *= 1.5;
  return rate / crop.growDays;
}

// Chance helper kept beside the weather code for the pest roll.
export function rollChance(random, p) {
  return chance(random, p);
}
