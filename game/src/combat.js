// Turn engine: energy, hand, block, intents, burn and fragile.
import { TUNING } from './config.js';
import { cardStats, makeCard } from './cards.js';
import { spawnEnemy, pickEncounter, currentIntent, advanceIntent } from './enemies.js';
import { hasRelic } from './relics.js';
export function startCombat(run, rng, kind) {
  const floor = run.floor;
  const enemies = pickEncounter(rng, floor, kind).map((id) => spawnEnemy(id, rng, floor));
  const combat = {
    kind, enemies, turn: 0, energy: 0, maxEnergy: TUNING.baseEnergy + (hasRelic(run, 'lantern') ? 1 : 0),
    drawPile: rng.shuffle(run.deck), hand: [], discardPile: [], exhaustPile: [],
    block: hasRelic(run, 'compass') ? 8 : 0,
    strength: hasRelic(run, 'quill') ? 1 : 0,
    thorns: hasRelic(run, 'blanket') ? 2 : 0,
    selected: 0, over: false, won: false, log: [],
  };
  if (hasRelic(run, 'emberstone')) for (const e of enemies) e.burn += 3;
  return combat;
}
export function drawCards(combat, rng, count) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= TUNING.maxHand) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.log.push('Discard reshuffled into deck');
    }
    combat.hand.push(combat.drawPile.pop());
    drawn++;
  }
  return drawn;
}
export function beginPlayerTurn(run, combat, rng) {
  combat.turn++;
  combat.energy = combat.maxEnergy;
  if (combat.turn > 1) combat.block = 0;
  const draw = TUNING.handSize + (hasRelic(run, 'satchel') ? 1 : 0);
  drawCards(combat, rng, draw);
  combat.log.push(`Turn ${combat.turn}: drew ${draw}, energy ${combat.energy}/${combat.maxEnergy}`);
}
export function aliveEnemies(combat) { return combat.enemies.filter((e) => e.hp > 0); }
export function selectedEnemy(combat) {
  const alive = aliveEnemies(combat);
  if (!alive.length) return null;
  if (!combat.enemies[combat.selected] || combat.enemies[combat.selected].hp <= 0) {
    combat.selected = combat.enemies.indexOf(alive[0]);
  }
  return combat.enemies[combat.selected];
}
export function damageEnemy(combat, enemy, amount, events) {
  let dmg = amount;
  if (enemy.fragile > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  enemy.flash = 1;
  events.push({ type: 'enemyHit', enemy, amount: dealt, blocked });
  if (enemy.hp <= 0) events.push({ type: 'enemyDown', enemy });
  return dealt;
}
export function canPlay(run, combat, card) {
  const s = cardStats(card);
  if (s.unplayable) return 'Unplayable curse';
  if (s.cost > combat.energy) return 'Not enough energy';
  if (s.goldCost && run.gold < s.goldCost) return 'Not enough gold';
  return null;
}
export function playCard(run, combat, rng, handIndex) {
  const card = combat.hand[handIndex];
  if (!card || canPlay(run, combat, card)) return null;
  const s = cardStats(card);
  const events = [{ type: 'played', card, stats: s }];
  combat.energy -= s.cost;
  combat.hand.splice(handIndex, 1);
  if (s.goldCost) run.gold -= s.goldCost;
  if (s.gold) { run.gold += s.gold; events.push({ type: 'gold', amount: s.gold }); }
  if (s.block) { combat.block += s.block; events.push({ type: 'block', amount: s.block }); }
  if (s.strength) combat.strength += s.strength;
  if (s.thorns) combat.thorns += s.thorns;
  if (s.energy) combat.energy += s.energy;
  if (s.heal) { run.hp = Math.min(run.maxHp, run.hp + s.heal); events.push({ type: 'heal', amount: s.heal }); }
  const targets = s.all ? aliveEnemies(combat) : [selectedEnemy(combat)].filter(Boolean);
  if (s.dmg) {
    for (const target of targets) {
      for (let hit = 0; hit < (s.hits || 1); hit++) {
        let dmg = s.dmg + combat.strength;
        if (s.burnBonus && target.burn > 0) dmg += s.burnBonus;
        if (s.blockToDmg) dmg += combat.block;
        damageEnemy(combat, target, dmg, events);
      }
    }
  }
  if (s.burn) for (const t of targets) { t.burn += s.burn; events.push({ type: 'burn', enemy: t, amount: s.burn }); }
  if (s.burnAll) for (const t of aliveEnemies(combat)) t.burn += s.burnAll;
  if (s.fragile) for (const t of targets) t.fragile += s.fragile;
  if (s.draw) drawCards(combat, rng, s.draw);
  if (s.exhaust || s.kind === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  run.stats.cardsPlayed++;
  checkCombatEnd(combat);
  return events;
}
export function checkCombatEnd(combat) {
  if (aliveEnemies(combat).length === 0) { combat.over = true; combat.won = true; }
  return combat.over;
}
// End the player turn: burn ticks, then each enemy fulfils its shown intent.
export function endPlayerTurn(run, combat, rng) {
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of aliveEnemies(combat)) {
    if (enemy.burn > 0) {
      enemy.hp -= enemy.burn;
      events.push({ type: 'burnTick', enemy, amount: enemy.burn });
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) events.push({ type: 'enemyDown', enemy });
    }
    if (enemy.fragile > 0) enemy.fragile--;
  }
  if (checkCombatEnd(combat)) return events;
  for (const enemy of aliveEnemies(combat)) {
    enemy.block = 0;
    const intent = currentIntent(enemy);
    events.push({ type: 'intent', enemy, intent });
    if (intent.type === 'attack') {
      for (let hit = 0; hit < (intent.hits || 1); hit++) {
        const raw = intent.value + enemy.strength;
        const blocked = Math.min(combat.block, raw);
        combat.block -= blocked;
        const dealt = raw - blocked;
        run.hp -= dealt;
        events.push({ type: 'playerHit', enemy, amount: dealt, blocked });
        if (combat.thorns > 0 && enemy.hp > 0) damageEnemy(combat, enemy, combat.thorns, events);
      }
    } else if (intent.type === 'block') enemy.block += intent.value;
    else if (intent.type === 'buff') enemy.strength += intent.value;
    else if (intent.type === 'heal') enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.value);
    else if (intent.type === 'curse') {
      combat.discardPile.push(makeCard('curse'));
      events.push({ type: 'cursed', enemy });
    }
    advanceIntent(enemy);
  }
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; return events; }
  if (checkCombatEnd(combat)) return events;
  beginPlayerTurn(run, combat, rng);
  return events;
}
export function battleGold(run, rng, kind) {
  let gold = kind === 'elite' ? TUNING.eliteGold : rng.int(TUNING.battleGold[0], TUNING.battleGold[1]);
  if (hasRelic(run, 'abacus')) gold = Math.round(gold * 1.5);
  return gold;
}
