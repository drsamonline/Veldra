// Veldra — the economy's read-only arithmetic: what a wonder is worth and what
// a zone's output is multiplied by. Both are pure functions of the town's
// buildings and the research modifiers, so they can be checked without a
// simulation around them.

import { ZONES } from './config.js';

// A wonder lifts every zone in the town, and a second one lifts it again, up to
// two of them.
export function prestige(buildings) {
  const wonders = buildings.filter((b) => b.built && b.type === 'wonder').length;
  return 1 + (ZONES.wonder.prestige || 0.1) * Math.min(2, wonders);
}

// The multiplier on one zone type: its research line, the mill for a farm, and
// the wonder for everything.
export function outputMultiplier(type, m, buildings) {
  const p = prestige(buildings);
  // a mill grinds grain for every farm in the town
  if (type === 'farm') {
    const mills = buildings.filter((b) => b.built && b.type === 'mill').length;
    return (1 + m.farmOutput) * (1 + 0.15 * Math.min(4, mills)) * p;
  }
  if (type === 'lumber') return (1 + m.lumberOutput) * p;
  if (type === 'quarry' || type === 'mine') return (1 + m.mineOutput) * p;
  return p;
}
