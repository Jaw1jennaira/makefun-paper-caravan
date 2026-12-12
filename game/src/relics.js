// Relics: passive treasures that bend a run in a new direction.
export const RELICS = [
  { id: 'lantern', name: 'Storm Lantern', icon: 'lamp', text: '+1 Energy every turn.' },
  { id: 'satchel', name: 'Deep Satchel', icon: 'purse', text: 'Draw 1 extra card each turn.' },
  { id: 'waterskin', name: 'Waterskin', icon: 'cup', text: 'Heal 6 HP after each battle.' },
  { id: 'abacus', name: 'Golden Abacus', icon: 'coin', text: '+50% Gold from battles.' },
  { id: 'heart', name: 'Paper Heart', icon: 'cross', text: '+12 Max HP. Heal 12 now.' },
  { id: 'emberstone', name: 'Ember Stone', icon: 'flame', text: 'Enemies start Burning 3.' },
  { id: 'compass', name: 'True Compass', icon: 'star', text: 'Start each battle with 8 Block.' },
  { id: 'quill', name: 'Iron Quill', icon: 'dagger', text: 'Start each battle with 1 Strength.' },
  { id: 'blanket', name: 'Thorn Blanket', icon: 'thorn', text: 'Gain 2 Thorns each battle.' },
  { id: 'ticket', name: 'Golden Ticket', icon: 'scroll', text: 'Card rewards offer 4 choices.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export function randomRelic(rng, owned) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}
export function hasRelic(run, id) { return run.relics.includes(id); }
