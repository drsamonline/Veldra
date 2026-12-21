// Veldra — events. Something happens at dawn that is not a research choice.
//
// One event can replace a dawn draft: the town is asked a question, answers it,
// and the answer changes the run. Every event is data plus one `apply`, so the
// simulation stays the only place that changes state.

import { sim, message } from './sim.js';
import { RESOURCES, RESOURCE_LABEL } from './config.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function stock(res) {
  return sim.resources[res] || 0;
}

function take(res, amount) {
  const paid = Math.min(stock(res), amount);
  sim.resources[res] = stock(res) - paid;
  return paid;
}

// A trade never takes anything away: if the store is already over its cap the
// stock stays where it is rather than being trimmed to make room.
function give(res, amount) {
  const cap = sim.storage[res] ?? 300;
  sim.resources[res] = Math.max(stock(res), Math.min(cap, stock(res) + amount));
}

// The resource the town holds most of, which is what an envoy would ask for.
function richest() {
  let best = 'wood';
  for (const r of RESOURCES) if (stock(r) > stock(best)) best = r;
  return best;
}

export const EVENTS = [
  {
    id: 'caravan',
    title: 'Refugees at the gate',
    body: 'A cart train from the lowlands, eleven of them, asking for a roof before dark.',
    options: [
      { id: 'take', label: 'Take them in', desc: 'Eight more hands. Costs 120 food' },
      { id: 'turn', label: 'Send them on', desc: 'No food spent. The town remembers it' },
    ],
    apply(choice) {
      if (choice === 'take') {
        if (stock('food') < 120) {
          message('Not enough food to feed them', 'warn');
          return;
        }
        take('food', 120);
        sim.population += 8;
        message('Refugees join the town: 8 people', 'good');
      } else {
        sim.happiness = clamp(sim.happiness - 6, 0, 100);
        message('The cart train moves on', 'info');
      }
    },
  },
  {
    id: 'tribute',
    title: 'An envoy from the dark',
    body: 'Something out there can count. It asks for a share, and offers a quiet night.',
    options: [
      { id: 'pay', label: 'Pay the tribute', desc: 'A quarter less of them tonight' },
      { id: 'refuse', label: 'Refuse', desc: 'A quarter more of them, and the town stands taller' },
    ],
    apply(choice) {
      const res = richest();
      if (choice === 'pay') {
        const paid = take(res, 150);
        sim.tribute = -0.25;
        message(`Tribute paid: ${Math.round(paid)} ${RESOURCE_LABEL[res] || res}. Tonight is smaller`, 'warn');
      } else {
        sim.tribute = 0.25;
        sim.happiness = clamp(sim.happiness + 4, 0, 100);
        message('The envoy is sent back empty. Tonight is larger', 'bad');
      }
    },
  },
  {
    id: 'trader',
    title: 'A trader on the road',
    body: 'One wagon, one driver, and a price he will not move on.',
    options: [
      { id: 'buy', label: 'Buy stone', desc: '200 stone for 140 wood' },
      { id: 'sell', label: 'Sell iron', desc: '120 iron for 200 gold' },
      { id: 'pass', label: 'Wave him on', desc: 'Nothing changes' },
    ],
    apply(choice) {
      if (choice === 'buy') {
        if (stock('wood') < 140) { message('Not enough wood to trade', 'warn'); return; }
        take('wood', 140);
        give('stone', 200);
        message('Traded 140 wood for 200 stone', 'good');
      } else if (choice === 'sell') {
        if (stock('iron') < 120) { message('Not enough iron to trade', 'warn'); return; }
        take('iron', 120);
        give('gold', 200);
        message('Traded 120 iron for 200 gold', 'good');
      } else {
        message('The wagon rolls on', 'info');
      }
    },
  },
  {
    id: 'market',
    title: 'Market day',
    body: 'The stalls are up and the carts are in. What the town does not need, the road will take.',
    // only a town with a market has a market day
    when: () => sim.buildings.some((b) => b.built && b.type === 'market'),
    options: [
      { id: 'sellWood', label: 'Sell timber', desc: '100 wood for 70 gold' },
      { id: 'sellFood', label: 'Sell grain', desc: '150 food for 60 gold' },
      { id: 'buyStone', label: 'Buy stone', desc: '200 stone for 120 gold' },
      { id: 'pass', label: 'Keep the stores', desc: 'Nothing changes' },
    ],
    apply(choice) {
      if (choice === 'sellWood') {
        if (stock('wood') < 100) { message('Not enough wood to sell', 'warn'); return; }
        take('wood', 100);
        give('gold', 70);
        message('Sold 100 wood for 70 gold', 'good');
      } else if (choice === 'sellFood') {
        if (stock('food') < 150) { message('Not enough food to sell', 'warn'); return; }
        take('food', 150);
        give('gold', 60);
        message('Sold 150 food for 60 gold', 'good');
      } else if (choice === 'buyStone') {
        if (stock('gold') < 120) { message('Not enough gold to buy stone', 'warn'); return; }
        take('gold', 120);
        give('stone', 200);
        message('Bought 200 stone for 120 gold', 'good');
      } else {
        message('The carts roll on', 'info');
      }
    },
  },
];

// Which event, if any, this dawn brings. Seeded, so a run repeats exactly.
export function rollEvent() {
  const rnd = sim.rng || Math.random;
  // never on the first dawn: the opening draft is what a run is built on
  if (sim.dayNumber < 3) return null;
  if (rnd() > 0.34) return null;
  const pool = EVENTS.filter((e) => e.id !== sim.lastEvent && (!e.when || e.when()));
  const pick = pool[Math.floor(rnd() * pool.length)] || EVENTS[0];
  sim.lastEvent = pick.id;
  return pick;
}

// Offer an event and hold the clock until it is answered.
export function openEvent(event) {
  sim.event = { id: event.id };
  sim.awaitingEvent = true;
  sim.running = false;
  return sim.event;
}

export function resolveEvent(choiceId) {
  const pending = sim.event;
  if (!pending) return false;
  const event = EVENTS.find((e) => e.id === pending.id);
  sim.event = null;
  sim.awaitingEvent = false;
  sim.running = true;
  if (!event) return false;
  const choice = event.options.find((o) => o.id === choiceId) || event.options[0];
  event.apply(choice.id);
  return true;
}

export function eventDef() {
  if (!sim.event) return null;
  return EVENTS.find((e) => e.id === sim.event.id) || null;
}
