// Enemies of the cursed desert. Each has a readable intent pattern that
// cycles, so the player plans around what is coming next turn.
export const ENEMIES = [
  { id: 'bandit', name: 'Dune Bandit', hp: 34, shape: 'bandit', color: '#b4503f', accent: '#ffd98a', tier: 1,
    pattern: [{ type: 'attack', value: 7 }, { type: 'attack', value: 9 }, { type: 'block', value: 7 }] },
  { id: 'scorpion', name: 'Glass Scorpion', hp: 28, shape: 'scorpion', color: '#2ec4b6', accent: '#1d1440', tier: 1,
    pattern: [{ type: 'attack', value: 6, hits: 2 }, { type: 'buff', value: 1 }, { type: 'attack', value: 8 }] },
  { id: 'mummy', name: 'Paper Mummy', hp: 42, shape: 'mummy', color: '#e8dcc0', accent: '#8a5a44', tier: 1,
    pattern: [{ type: 'curse' }, { type: 'attack', value: 10 }, { type: 'block', value: 9 }] },
  { id: 'vulture', name: 'Coin Vulture', hp: 30, shape: 'vulture', color: '#7b5ea7', accent: '#ffc93c', tier: 2,
    pattern: [{ type: 'attack', value: 8 }, { type: 'attack', value: 5, hits: 2 }, { type: 'buff', value: 2 }] },
  { id: 'golem', name: 'Salt Golem', hp: 52, shape: 'golem', color: '#d9d3c3', accent: '#3a86c8', tier: 2,
    pattern: [{ type: 'block', value: 12 }, { type: 'attack', value: 13 }, { type: 'attack', value: 9 }, { type: 'block', value: 8 }] },
  { id: 'witch', name: 'Mirage Witch', hp: 40, shape: 'witch', color: '#4a2560', accent: '#2ec4b6', tier: 2,
    pattern: [{ type: 'curse' }, { type: 'attack', value: 11 }, { type: 'heal', value: 8 }, { type: 'attack', value: 8 }] },
  { id: 'knight', name: 'Rust Knight', hp: 60, shape: 'knight', color: '#8d6e63', accent: '#e4572e', tier: 3,
    pattern: [{ type: 'attack', value: 12 }, { type: 'block', value: 14 }, { type: 'attack', value: 7, hits: 2 }] },
  { id: 'sphinx', name: 'Ledger Sphinx', hp: 70, shape: 'sphinx', color: '#c98d4b', accent: '#1d1440', tier: 3, elite: true,
    pattern: [{ type: 'attack', value: 14 }, { type: 'buff', value: 2 }, { type: 'attack', value: 8, hits: 2 }, { type: 'block', value: 12 }] },
  { id: 'leviathan', name: 'Dune Leviathan', hp: 84, shape: 'leviathan', color: '#5aa469', accent: '#ffd98a', tier: 3, elite: true,
    pattern: [{ type: 'attack', value: 16 }, { type: 'block', value: 16 }, { type: 'curse' }, { type: 'attack', value: 11, hits: 2 }] },
  { id: 'djinn', name: 'Sandstorm Djinn', hp: 138, shape: 'djinn', color: '#e4572e', accent: '#ffc93c', tier: 4, boss: true,
    pattern: [{ type: 'attack', value: 15 }, { type: 'attack', value: 9, hits: 2 }, { type: 'buff', value: 2 },
      { type: 'attack', value: 19 }, { type: 'block', value: 18 }, { type: 'curse' }] },
];
export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));
export function intentLabel(intent, strength = 0) {
  if (!intent) return '';
  switch (intent.type) {
    case 'attack': return `Attack ${intent.value + strength}${intent.hits > 1 ? ' x' + intent.hits : ''}`;
    case 'block': return `Block ${intent.value}`;
    case 'buff': return `Strength +${intent.value}`;
    case 'curse': return 'Hex: add Curse';
    case 'heal': return `Heal ${intent.value}`;
    default: return intent.type;
  }
}
export function intentIcon(intent) {
  return { attack: 'sword', block: 'shield', buff: 'arm', curse: 'skull', heal: 'cross' }[intent?.type] || 'sword';
}
// Pick an encounter for a floor: early floors are gentle, elites hit hard.
export function pickEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['djinn'];
  if (kind === 'elite') return [rng.pick(ENEMIES.filter((e) => e.elite)).id];
  const tier = floor <= 3 ? 1 : floor <= 7 ? 2 : 3;
  const pool = ENEMIES.filter((e) => !e.elite && !e.boss && e.tier <= tier);
  const count = floor >= 4 && rng.chance(0.45) ? 2 : 1;
  const group = [];
  for (let i = 0; i < count; i++) group.push(rng.pick(pool).id);
  return group;
}
export function spawnEnemy(id, rng, floor) {
  const base = ENEMY_BY_ID[id];
  const scale = 1 + Math.max(0, floor - 4) * 0.035;
  const hp = Math.round(base.hp * scale * rng.range(0.94, 1.08));
  return {
    id, name: base.name, shape: base.shape, color: base.color, accent: base.accent,
    hp, maxHp: hp, block: 0, burn: 0, fragile: 0, strength: 0,
    pattern: base.pattern, intentIndex: rng.int(0, base.pattern.length - 1),
    boss: !!base.boss, elite: !!base.elite, flash: 0, bobPhase: rng.range(0, 6.28),
  };
}
export function currentIntent(enemy) { return enemy.pattern[enemy.intentIndex % enemy.pattern.length]; }
export function advanceIntent(enemy) { enemy.intentIndex = (enemy.intentIndex + 1) % enemy.pattern.length; }
