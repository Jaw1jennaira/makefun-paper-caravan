// Branching route map: 12 floors of rooms ending at the boss, who ends the run.
import { TUNING } from './config.js';
export const NODE_INFO = {
  battle: { label: 'Battle', icon: 'sword', color: '#e4572e' },
  elite: { label: 'Elite', icon: 'skull', color: '#b03a5b' },
  rest: { label: 'Campfire', icon: 'flame', color: '#5aa469' },
  shop: { label: 'Merchant', icon: 'coin', color: '#ffc93c' },
  event: { label: 'Mystery', icon: 'star', color: '#7b5ea7' },
  boss: { label: 'BOSS', icon: 'flame', color: '#e4572e' },
  start: { label: 'Caravan', icon: 'wagon', color: '#2ec4b6' },
};
export function generateMap(rng) {
  const floors = TUNING.floors;
  const rows = [];
  for (let floor = 0; floor < floors; floor++) {
    const count = floor === floors - 1 ? 1 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      let type;
      if (floor === floors - 1) type = 'boss';
      else if (floor === 0) type = 'battle';
      else if (floor === floors - 2) type = 'rest';
      else type = rng.weighted([['battle', 46], ['event', 16], ['shop', 12], ['rest', 12], ['elite', floor >= 4 ? 14 : 0]]);
      row.push({ id: `f${floor}n${i}`, floor, slot: i, type, next: [], visited: false });
    }
    rows.push(row);
  }
  // Connect each node to 1-2 nodes on the floor above, preferring near slots.
  for (let floor = 0; floor < floors - 1; floor++) {
    const here = rows[floor]; const above = rows[floor + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) =>
        Math.abs(a.slot / Math.max(1, above.length - 1) - node.slot / Math.max(1, here.length - 1)) -
        Math.abs(b.slot / Math.max(1, above.length - 1) - node.slot / Math.max(1, here.length - 1)));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // Guarantee every node above is reachable from below.
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) rng.pick(here).next.push(up.id);
    }
  }
  const byId = {};
  for (const row of rows) for (const node of row) byId[node.id] = node;
  return { rows, byId, floors };
}
export function availableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const current = map.byId[currentId];
  return current ? current.next.slice() : [];
}
export function nodePosition(map, node, area) {
  const row = map.rows[node.floor];
  const x = area.x + area.w / 2 + (node.slot - (row.length - 1) / 2) * 175;
  const yFrac = 1 - node.floor / (map.floors - 1);
  return { x, y: area.y + 34 + yFrac * (area.h - 74) };
}
