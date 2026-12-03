// Veldra — the campaign. Five missions, each with one objective.

const KEY = 'veldra.campaign.v1';

export const MISSIONS = [
  {
    id: 1,
    name: 'One Night',
    nights: 1,
    biome: 'temperate',
    brief: 'Place a lumber camp, a farm and a house, and live through the first night.',
    objective: { type: 'survive', nights: 1 },
  },
  {
    id: 2,
    name: 'Kindling',
    nights: 3,
    biome: 'temperate',
    brief: 'Three nights. Thirty people. Housing and food before walls.',
    objective: { type: 'population', value: 30 },
  },
  {
    id: 3,
    name: 'Timber and Nail',
    nights: 4,
    biome: 'boreal',
    brief: 'Thick timber, thin harvest. Raise ten wall segments and hold them.',
    objective: { type: 'walls', value: 10 },
  },
  {
    id: 4,
    name: 'Ashfall',
    nights: 5,
    biome: 'arid',
    brief: 'Little wood, plenty of stone. Forty-five people under an open sky.',
    objective: { type: 'population', value: 45 },
  },
  {
    id: 5,
    name: 'The Long Watch',
    nights: 6,
    biome: 'blighted',
    brief: 'Dead ground. Sign the charter and carry the town into a second age.',
    objective: { type: 'age', value: 2 },
  },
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
  return 'Survive';
}

// Called at each dawn. Returns true when the mission objective is met.
export function checkObjective(sim) {
  const m = sim.mission;
  if (!m) return false;
  const o = m.objective;
  if (o.type === 'survive') return sim.dayNumber > o.nights;
  if (o.type === 'population') return sim.population >= o.value;
  if (o.type === 'walls') {
    return sim.buildings.filter((b) => b.built && b.type === 'wall').length >= o.value;
  }
  if (o.type === 'age') return sim.age >= o.value;
  return false;
}
