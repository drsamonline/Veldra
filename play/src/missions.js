// Veldra — the campaign. Fifteen missions, each with one objective.

const KEY = 'veldra.campaign.v1';

export const MISSIONS = [
  { id: 1, name: 'One Night', nights: 1, biome: 'temperate',
    story: 'The first night in a new country. Nothing is built yet, and something out there has already noticed the firelight.',
    epilogue: 'The fire held. Word of a place that survived the dark begins to travel.',
    brief: 'Place a lumber camp, a farm and a house, and live through the first night.',
    objective: { type: 'survive', nights: 1 } },
  { id: 2, name: 'Kindling', nights: 3, biome: 'temperate',
    story: 'Survivors arrive faster than houses go up. Thirty people need roofs before the next moon.',
    epilogue: 'Thirty hearths. Veldra is no longer a camp.',
    brief: 'Three nights. Thirty people. Housing and food before walls.',
    hold: 3,
    objective: { type: 'population', value: 30 } },
  { id: 3, name: 'Timber and Nail', nights: 4, biome: 'boreal',
    story: 'The northern wood gives good timber and little else. A palisade is the cheapest promise a town can make.',
    epilogue: 'Ten spans of wall, and the promise held through the night.',
    brief: 'Thick timber, thin harvest. Raise ten wall segments and hold them.',
    hold: 3,
    objective: { type: 'walls', value: 10 } },
  { id: 4, name: 'Ashfall', nights: 5, biome: 'arid',
    story: 'Rain has not come to the ash plains in two years. Water is carried here, not found.',
    epilogue: 'Forty-five mouths, and still enough to drink.',
    brief: 'Little wood, plenty of stone. Forty-five people under an open sky.',
    hold: 4,
    objective: { type: 'population', value: 45 } },
  { id: 5, name: 'The Long Watch', nights: 8, biome: 'temperate',
    story: 'The old charter names Veldra a town of the realm. Signing it means standing behind a name.',
    epilogue: 'The charter is sealed. Veldra enters its second age.',
    brief: 'Sign the charter and carry the town into a second age.',
    objective: { type: 'age', value: 2 } },
  { id: 6, name: 'The Blight Line', nights: 7, biome: 'blighted',
    story: 'The ground here yields less each season, and the dark comes earlier every year.',
    epilogue: 'The centre still stands. The blight takes the fields, not the town.',
    brief: 'Everything yields less here. Keep the centre standing above half.',
    objective: { type: 'hold', value: 1500, nights: 5 } },
  { id: 7, name: 'Eclipse', nights: 5, biome: 'temperate',
    story: 'A shadow crosses the sun and does not move on. Store what can be stored.',
    epilogue: 'Eight hundred measures set aside, and the light returns.',
    brief: 'A long dark is coming. Put eight hundred food behind the walls first.',
    hold: 4,
    objective: { type: 'stock', res: 'food', value: 800 } },
  { id: 8, name: 'Two Fronts', nights: 7, biome: 'boreal',
    story: 'They come from the treeline and from the water, and the wall cannot be everywhere at once.',
    epilogue: 'Both fronts held. The wall will need extending.',
    brief: 'They come from more than one edge. Five nights, one town.',
    objective: { type: 'survive', nights: 5 } },
  { id: 9, name: 'The Deep Vein', nights: 8, biome: 'temperate',
    story: 'There is iron under the hill, and something older guarding it.',
    epilogue: 'The vein is open. The hero carries the marks of it.',
    brief: 'Something under the hill. Take the hero to the fifth level.',
    objective: { type: 'hero', value: 5 } },
  { id: 10, name: 'Ash and Iron', nights: 9, biome: 'arid',
    story: 'The ash plains send their dead walking. Steel is the only answer they understand.',
    epilogue: 'Forty of them down. The plain is quieter than it has been.',
    brief: 'Forty of them across the run. Break them on stone.',
    objective: { type: 'kills', value: 40 } },
  { id: 11, name: 'The Broken Oath', nights: 7, biome: 'meadow',
    story: 'A rival town broke its oath and left its people on the road. They are coming here.',
    epilogue: 'Sixty under one roof, and no oath broken.',
    brief: 'Open country and room to grow. Sixty people before the sixth dawn.',
    hold: 6,
    objective: { type: 'population', value: 60 } },
  { id: 12, name: 'Siege of the Hearth', nights: 7, biome: 'temperate',
    story: 'No ground to trade, no wall to fall back to. Only the centre, and what stands around it.',
    epilogue: 'The hearth held. The centre still burns.',
    brief: 'No expansion, no retreat. Hold the centre above two thirds.',
    objective: { type: 'hold', value: 2000, nights: 5 } },
  { id: 13, name: 'The Gate', nights: 11, biome: 'blighted',
    story: 'The gate has opened every night for a week. Whatever is behind it is not slowing down.',
    epilogue: 'Seventy through the gate, and none past the wall.',
    brief: 'They keep coming through. Seventy of them.',
    objective: { type: 'kills', value: 70 } },
  { id: 14, name: 'City of Walls', nights: 8, biome: 'boreal',
    story: 'Veldra has outgrown its palisade. A city needs a wall, and a wall needs a city behind it.',
    epilogue: 'Twenty spans across eight nights. It is a city now.',
    brief: 'Fourteen segments of wall, and eight nights behind them.',
    hold: 6,
    objective: { type: 'walls', value: 14 } },
  { id: 15, name: 'Dawn', nights: 9, biome: 'temperate',
    story: 'The last night of the long dark. Everything Veldra has built is on the line.',
    epilogue: 'Dawn. The town that waited out the dark.',
    brief: 'The last night. A third age, and a centre still standing.',
    // The finale opens on a town that has already been built once: the stores
    // are the ones a campaign would have carried this far.
    start: { wood: 700, stone: 600, gold: 500, food: 600, population: 26 },
    objective: { type: 'age', value: 3 } },
];

export function loadCampaign() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const c = JSON.parse(raw);
      // A store written by an older build, or one half-written, must not take
      // the mission picker down with it: the shape is checked, not trusted.
      if (c && Number.isFinite(c.unlocked) && Array.isArray(c.completed)) return c;
    }
  } catch { /* storage unavailable */ }
  return { unlocked: 1, completed: [] };
}

export function saveCampaign(c) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* storage unavailable */ }
}

export function objectiveText(m, difficultyId = 'normal') {
  const o = m.objective;
  if (o.type === 'survive') return `Survive ${o.nights} night${o.nights > 1 ? 's' : ''}`;
  if (o.type === 'population') return `Reach ${o.value} people${m.hold ? `, held ${m.hold} nights` : ''}`;
  if (o.type === 'walls') return `Build ${o.value} wall segments${m.hold ? `, held ${m.hold} nights` : ''}`;
  if (o.type === 'age') return `Reach Age ${o.value}${m.hold ? `, and last ${m.hold} nights` : ''}`;
  if (o.type === 'hold') return `Hold the centre above ${o.value} for ${o.nights} nights`;
  if (o.type === 'stock') return `Stockpile ${o.value} ${o.res}${m.hold ? `, held ${m.hold} nights` : ''}`;
  if (o.type === 'kills') return `Kill ${killTarget(o, difficultyId)} of them`;
  if (o.type === 'hero') return `Take the hero to level ${o.value}`;
  return 'Survive';
}

// A kill quota is a count of what the night brings, and the tiers bring
// different amounts. The quota follows the tier's budget, so clearing it takes
// the same number of nights on all three.
export function killTarget(o, difficultyId = 'normal') {
  const mult = { easy: 0.7, normal: 1, hard: 1.35 }[difficultyId] ?? 1;
  return Math.round(o.value * mult);
}

// Called at each dawn. Returns true when the mission objective is met.
export function checkObjective(sim, dawn = null) {
  const m = sim.mission;
  if (!m) return false;
  // Some objectives are met long before their night limit: ten wall segments go
  // up in two days. `hold` is the number of dawns the town has to live through
  // before the objective is even read.
  if (m.hold && sim.dayNumber <= m.hold) return false;
  const o = m.objective;
  if (o.type === 'survive') return sim.dayNumber > o.nights;
  if (o.type === 'population') return sim.population >= o.value;
  if (o.type === 'walls') return sim.buildings.filter((b) => b.built && b.type === 'wall').length >= o.value;
  if (o.type === 'age') return sim.age >= o.value;
  // A hold is judged on the hit points the centre still had at first light,
  // before the dawn repair, so the number means something about the night.
  if (o.type === 'hold') {
    const hp = dawn && Number.isFinite(dawn.centreHp) ? dawn.centreHp : sim.townCentre.hp;
    return sim.dayNumber > o.nights && hp >= o.value;
  }
  if (o.type === 'stock') return (sim.resources[o.res] || 0) >= o.value;
  if (o.type === 'kills') return (sim.kills || 0) >= killTarget(o, sim.difficulty);
  if (o.type === 'hero') return sim.heroLevel >= o.value;
  return false;
}

// The spine the fifteen missions hang on: four acts, each a shift in what the
// town is for. Shown as a title card when an act opens.
export const ACTS = [
  { id: 1, name: 'The First Winter', first: 1, last: 3,
    line: 'Nothing is built. Everything is decided.' },
  { id: 2, name: 'Walls and Words', first: 4, last: 7,
    line: 'A camp that survives becomes a town that argues.' },
  { id: 3, name: 'The Second Age', first: 8, last: 11,
    line: 'Stone, charter, and the cost of both.' },
  { id: 4, name: 'What Holds', first: 12, last: 15,
    line: 'The last nights ask what the town is worth.' },
];

export function actFor(missionId) {
  return ACTS.find((a) => missionId >= a.first && missionId <= a.last) || ACTS[0];
}

export function isActOpening(missionId) {
  return ACTS.some((a) => a.first === missionId);
}
