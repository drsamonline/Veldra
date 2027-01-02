// Veldra — the night's arithmetic. The budget the dusk announces and the budget
// the wave spends are the same number, so they come from one function: a night
// that promises fewer than it sends is a night the player cannot plan for.

import { HORDE, LAIRS } from './config.js';

// night: the wave number about to arrive (1 for the first night)
// campaign: whether the run follows a mission's growth curve
// difficulty: the tier's object (its .budget is the multiplier)
// pressure: the act pressure at this point in the run
// tribute: a bargain's share, one night only
// lairs: how many nests are still alive
export function waveBudget({ night, campaign, difficulty, pressure, tribute = 0, lairs = 0 }) {
  const growth = campaign ? HORDE.campaignGrowth : HORDE.growth;
  const base = Math.round(HORDE.baseBudget * Math.pow(growth, night - 1)
    * difficulty.budget * pressure * (1 + tribute));
  const nests = Math.round(lairs * LAIRS.budget * difficulty.budget * pressure);
  return base + nests;
}
