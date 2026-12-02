// scoring.js: the year-end grade. Gross coins earned against the year
// goal, plus a line for each season goal met. One function, no state.
import { YEAR_GOAL, SEASONS } from './config.js';

export function gradeYear(gross) {
  if (gross >= YEAR_GOAL) return 'S';
  if (gross >= 600) return 'A';
  if (gross >= 450) return 'B';
  if (gross >= 300) return 'C';
  if (gross >= 150) return 'D';
  return 'E';
}

export function gradeLines(state) {
  const lines = [];
  lines.push(`Gross earned: ${state.coinsEarned}c (year goal ${YEAR_GOAL}c)`);
  const met = state.seasonGoalsMet.filter(Boolean).length;
  lines.push(`Season goals met: ${met} of ${SEASONS.length}`);
  lines.push(`Honey sold or held: ${state.honey} jars + ${state.hiveHoney} in the hive`);
  lines.push(`Bees at year end: ${state.bees}`);
  return lines;
}
