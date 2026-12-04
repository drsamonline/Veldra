// Veldra — the campaign. Fifteen missions, each with one objective.

const KEY = 'veldra.campaign.v1';

export const MISSIONS = [
  { id: 1, name: 'One Night', nights: 1, biome: 'temperate',
    brief: 'Place a lumber camp, a farm and a house, and live through the first night.',
    objective: { type: 'survive', nights: 1 } },
  { id: 2, name: 'Kindling', nights: 3, biome: 'temperate',
    brief: 'Three nights. Thirty people. Housing and food before walls.',
    objective: { type: 'population', value: 30 } },
  { id: 3, name: 'Timber and Nail', nights: 4, biome: 'boreal',
    brief: 'Thick timber, thin harvest. Raise ten wall segments and hold them.',
    objective: { type: 'walls', value: 10 } },
  { id: 4, name: 'Ashfall', nights: 5, biome: 'arid',
    brief: 'Little wood, plenty of stone. Forty-five people under an open sky.',
    objective: { type: 'population', value: 45 } },
  { id: 5, name: 'The Long Watch', nights: 6, biome: 'blighted',
    brief: 'Dead ground. Sign the charter and carry the town into a second age.',
    objective: { type: 'age', value: 2 } },
  { id: 6, name: 'The Blight Line', nights: 5, biome: 'blighted',
    brief: 'Everything yields less here. Keep the centre standing above half.',
    objective: { type: 'hold', value: 1500, nights: 5 } },
  { id: 7, name: 'Eclipse', nights: 4, biome: 'temperate',
    brief: 'A long dark is coming. Put eight hundred food behind the walls first.',
    objective: { type: 'stock', res: 'food', value: 800 } },
  { id: 8, name: 'Two Fronts', nights: 5, biome: 'boreal',
    brief: 'They come from more than one edge. Five nights, one town.',
    objective: { type: 'survive', nights: 5 } },
  { id: 9, name: 'The Deep Vein', nights: 3, biome: 'temperate',
    brief: 'Something under the hill. Take the hero to the fifth level.',
    objective: { type: 'hero', value: 5 } },
  { id: 10, name: 'Ash and Iron', nights: 5, biome: 'arid',
    brief: 'Eighty of them, across the whole run. Break them on stone.',
    objective: { type: 'kills', value: 80 } },
  { id: 11, name: 'The Broken Oath', nights: 6, biome: 'meadow',
    brief: 'Open country and room to grow. Sixty people before the sixth dawn.',
    objective: { type: 'population', value: 60 } },
  { id: 12, name: 'Siege of the Hearth', nights: 5, biome: 'temperate',
    brief: 'No expansion, no retreat. Hold the centre above two thirds.',
    objective: { type: 'hold', value: 2000, nights: 5 } },
  { id: 13, name: 'The Gate', nights: 6, biome: 'blighted',
    brief: 'They keep coming through. A hundred and fifty of them.',
    objective: { type: 'kills', value: 150 } },
  { id: 14, name: 'City of Walls', nights: 8, biome: 'boreal',
    brief: 'Twenty segments of wall and eight nights behind them.',
    objective: { type: 'walls', value: 20 } },
  { id: 15, name: 'Dawn', nights: 6, biome: 'blighted',
    brief: 'The last night. A second age, six nights held, and a centre still standing.',
    objective: { type: 'age', value: 2 } },
];

export function loadCampaign() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* storage unavailable */ }
  return { unlocked: 1, completed: [] };
}

export function saveCampaign(c) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* storage unavailable */ }
}

export function objectiveText(m) {
  const o = m.objective;
  if (o.type === 'survive') return `Survive ${o.nights} night${o.nights > 1 ? 's' : ''}`;
  if (o.type === 'population') return `Reach ${o.value} people`;
  if (o.type === 'walls') return `Build ${o.value} wall segments`;
  if (o.type === 'age') return `Reach Age ${o.value}`;
  if (o.type === 'hold') return `Hold the centre above ${o.value} for ${o.nights} nights`;
  if (o.type === 'stock') return `Stockpile ${o.value} ${o.res}`;
  if (o.type === 'kills') return `Kill ${o.value} of them`;
  if (o.type === 'hero') return `Take the hero to level ${o.value}`;
  return 'Survive';
}

// Called at each dawn. Returns true when the mission objective is met.
export function checkObjective(sim) {
  const m = sim.mission;
  if (!m) return false;
  const o = m.objective;
  if (o.type === 'survive') return sim.dayNumber > o.nights;
  if (o.type === 'population') return sim.population >= o.value;
  if (o.type === 'walls') return sim.buildings.filter((b) => b.built && b.type === 'wall').length >= o.value;
  if (o.type === 'age') return sim.age >= o.value;
  if (o.type === 'hold') return sim.dayNumber > o.nights && sim.townCentre.hp >= o.value;
  if (o.type === 'stock') return (sim.resources[o.res] || 0) >= o.value;
  if (o.type === 'kills') return (sim.kills || 0) >= o.value;
  if (o.type === 'hero') return sim.heroLevel >= o.value;
  return false;
}
