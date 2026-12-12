// Card pool for Paper Caravan. Effects are data; combat.js interprets them.
// kind: attack | skill | power. icon drives the little code-drawn art.
export const CARDS = [
  { id: 'slash', name: 'Paper Slash', cost: 1, kind: 'attack', rarity: 'starter', icon: 'sword', dmg: 6, text: 'Deal 6 damage.' },
  { id: 'guard', name: 'Canvas Guard', cost: 1, kind: 'skill', rarity: 'starter', icon: 'shield', block: 5, text: 'Gain 5 Block.' },
  { id: 'throw', name: 'Coin Throw', cost: 0, kind: 'attack', rarity: 'common', icon: 'coin', dmg: 4, gold: 2, text: 'Deal 4 damage. Gain 2 Gold.' },
  { id: 'stab', name: 'Glass Dagger', cost: 1, kind: 'attack', rarity: 'common', icon: 'dagger', dmg: 9, text: 'Deal 9 damage.' },
  { id: 'wall', name: 'Sand Wall', cost: 1, kind: 'skill', rarity: 'common', icon: 'wall', block: 8, text: 'Gain 8 Block.' },
  { id: 'ember', name: 'Ember Jar', cost: 1, kind: 'attack', rarity: 'common', icon: 'flame', dmg: 3, burn: 3, text: 'Deal 3 damage. Apply 3 Burn.' },
  { id: 'fan', name: 'Storm Fan', cost: 1, kind: 'attack', rarity: 'uncommon', icon: 'fan', dmg: 5, burnBonus: 8, text: 'Deal 5 damage. +8 if the enemy is Burning.' },
  { id: 'barter', name: 'Quick Barter', cost: 0, kind: 'skill', rarity: 'common', icon: 'scroll', draw: 1, exhaust: true, text: 'Draw 1 card. Exhaust.' },
  { id: 'ledger', name: 'Open Ledger', cost: 1, kind: 'skill', rarity: 'uncommon', icon: 'book', draw: 2, text: 'Draw 2 cards.' },
  { id: 'tea', name: 'Spiced Tea', cost: 0, kind: 'skill', rarity: 'uncommon', icon: 'cup', energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.' },
  { id: 'flurry', name: 'Twin Ribbons', cost: 1, kind: 'attack', rarity: 'common', icon: 'ribbons', dmg: 4, hits: 2, text: 'Deal 4 damage twice.' },
  { id: 'crack', name: 'Cracked Bell', cost: 1, kind: 'skill', rarity: 'common', icon: 'bell', fragile: 2, text: 'Apply 2 Fragile. Enemy takes +50% damage.' },
  { id: 'might', name: 'Caravan Might', cost: 1, kind: 'power', rarity: 'uncommon', icon: 'arm', strength: 2, text: 'Gain 2 Strength. Attacks deal +2.' },
  { id: 'bulwark', name: 'Wagon Bulwark', cost: 2, kind: 'skill', rarity: 'uncommon', icon: 'wagon', block: 14, text: 'Gain 14 Block.' },
  { id: 'ram', name: 'Wagon Ram', cost: 2, kind: 'attack', rarity: 'uncommon', icon: 'ram', dmg: 8, blockToDmg: true, text: 'Deal 8 damage plus your Block.' },
  { id: 'sweep', name: 'Dune Sweep', cost: 1, kind: 'attack', rarity: 'uncommon', icon: 'wave', dmg: 5, all: true, text: 'Deal 5 damage to ALL enemies.' },
  { id: 'oil', name: 'Lamp Oil', cost: 0, kind: 'skill', rarity: 'common', icon: 'lamp', burn: 4, exhaust: true, text: 'Apply 4 Burn. Exhaust.' },
  { id: 'patch', name: 'Patch Kit', cost: 1, kind: 'skill', rarity: 'common', icon: 'cross', heal: 4, block: 4, text: 'Heal 4 HP. Gain 4 Block.' },
  { id: 'bribe', name: 'Golden Bribe', cost: 1, kind: 'skill', rarity: 'rare', icon: 'purse', goldCost: 15, dmg: 16, text: 'Pay 15 Gold. Deal 16 damage.' },
  { id: 'meteor', name: 'Falling Star', cost: 3, kind: 'attack', rarity: 'rare', icon: 'star', dmg: 24, all: true, burn: 2, text: 'Deal 24 damage to ALL. Apply 2 Burn.' },
  { id: 'phoenix', name: 'Phoenix Kite', cost: 2, kind: 'power', rarity: 'rare', icon: 'kite', strength: 1, burnAll: 3, text: 'Gain 1 Strength. ALL enemies Burn 3.' },
  { id: 'mirror', name: 'Mirage Mirror', cost: 1, kind: 'skill', rarity: 'rare', icon: 'mirror', block: 6, draw: 1, energy: 1, text: 'Gain 6 Block, 1 Energy. Draw 1.' },
  { id: 'avalanche', name: 'Paper Avalanche', cost: 2, kind: 'attack', rarity: 'rare', icon: 'pages', dmg: 7, hits: 3, text: 'Deal 7 damage 3 times.' },
  { id: 'oasis', name: 'Hidden Oasis', cost: 2, kind: 'skill', rarity: 'rare', icon: 'palm', heal: 10, draw: 1, text: 'Heal 10 HP. Draw 1 card.' },
  { id: 'thorn', name: 'Thorn Blanket', cost: 1, kind: 'power', rarity: 'uncommon', icon: 'thorn', thorns: 3, block: 6, text: 'Gain 6 Block and 3 Thorns.' },
  { id: 'gust', name: 'Tailwind', cost: 1, kind: 'skill', rarity: 'common', icon: 'wind', draw: 1, energy: 1, text: 'Draw 1 card. Gain 1 Energy.' },
  { id: 'shatter', name: 'Shatterpoint', cost: 2, kind: 'attack', rarity: 'uncommon', icon: 'crack', dmg: 12, fragile: 1, text: 'Deal 12 damage. Apply 1 Fragile.' },
  { id: 'fortune', name: 'Fortune Scroll', cost: 0, kind: 'skill', rarity: 'rare', icon: 'scroll', gold: 20, exhaust: true, text: 'Gain 20 Gold. Exhaust.' },
  { id: 'curse', name: 'Dune Curse', cost: 99, kind: 'curse', rarity: 'curse', icon: 'skull', unplayable: true, text: 'Unplayable. Clogs your hand.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export function starterDeck() {
  return ['slash', 'slash', 'slash', 'slash', 'guard', 'guard', 'guard', 'guard', 'ember', 'barter']
    .map((id, i) => ({ uid: 's' + i, id, upgraded: false }));
}
let uidCounter = 1000;
export function makeCard(id) { return { uid: 'c' + (uidCounter++), id, upgraded: false }; }
// Upgraded values: +3 damage, +3 block, +1 draw-ish, cheaper big cards.
export function cardStats(card) {
  const base = CARD_BY_ID[card.id];
  if (!card.upgraded) return base;
  const up = { ...base, name: base.name + '+' };
  if (up.dmg) up.dmg += 3;
  if (up.block) up.block += 3;
  if (up.burn) up.burn += 2;
  if (up.heal) up.heal += 3;
  if (up.cost >= 2) up.cost -= 1;
  up.text = describeCard(up);
  return up;
}
export function describeCard(s) {
  const parts = [];
  if (s.dmg) parts.push(`Deal ${s.dmg} damage${s.hits > 1 ? ' ' + s.hits + ' times' : ''}${s.all ? ' to ALL' : ''}.`);
  if (s.blockToDmg) parts.push('Plus your Block.');
  if (s.burnBonus) parts.push(`+${s.burnBonus} if Burning.`);
  if (s.block) parts.push(`Gain ${s.block} Block.`);
  if (s.burn) parts.push(`Apply ${s.burn} Burn.`);
  if (s.burnAll) parts.push(`ALL enemies Burn ${s.burnAll}.`);
  if (s.fragile) parts.push(`Apply ${s.fragile} Fragile.`);
  if (s.strength) parts.push(`Gain ${s.strength} Strength.`);
  if (s.thorns) parts.push(`Gain ${s.thorns} Thorns.`);
  if (s.draw) parts.push(`Draw ${s.draw}.`);
  if (s.energy) parts.push(`Gain ${s.energy} Energy.`);
  if (s.heal) parts.push(`Heal ${s.heal} HP.`);
  if (s.gold) parts.push(`Gain ${s.gold} Gold.`);
  if (s.goldCost) parts.push(`Pay ${s.goldCost} Gold.`);
  if (s.exhaust) parts.push('Exhaust.');
  if (s.unplayable) parts.push('Unplayable.');
  return parts.join(' ');
}
export function rewardPool(rng, count, ownedIds) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter' && c.rarity !== 'curse');
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const rarity = rng.weighted([['common', 58], ['uncommon', 30], ['rare', 12]]);
    const options = pool.filter((c) => c.rarity === rarity && !picks.includes(c.id));
    if (options.length) picks.push(rng.pick(options).id);
  }
  return picks;
}
export function cardPrice(card) {
  const rarity = CARD_BY_ID[card.id ?? card].rarity;
  return rarity === 'rare' ? 95 : rarity === 'uncommon' ? 65 : 45;
}
