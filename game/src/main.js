// Paper Caravan: run state machine, input, events and screenshot scenes.
import { VIEW, TUNING } from './config.js';
import { makeRng } from './random.js';
import { starterDeck, makeCard, rewardPool, cardPrice } from './cards.js';
import { generateMap } from './map.js';
import { startCombat, beginPlayerTurn, playCard, endPlayerTurn, battleGold, canPlay } from './combat.js';
import { randomRelic, hasRelic, RELIC_BY_ID } from './relics.js';
import { renderGame, enemySlots } from './render.js';
import { spawnEnemy } from './enemies.js';
import { unlockAudio, sfx } from './audio.js';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const state = {
  screen: 'title', overlay: null, run: null, combat: null, reward: null,
  shop: null, event: null, buttons: [], mouse: { x: -99, y: -99 },
  hoverCard: -1, banner: '', bannerT: 0, shake: 0, floaters: [], particles: [],
  seed: Number(params.get('seed')) || Math.floor(Math.random() * 900000 + 100000),
  rng: null, busy: false,
};
function showBanner(text) { state.banner = text; state.bannerT = 2.2; }
function floater(x, y, text, color) { state.floaters.push({ x, y, text, color, life: 1.4 }); }
function burst(x, y, color, count = 16) {
  for (let i = 0; i < count; i++) {
    state.particles.push({ x, y, vx: (Math.random() - 0.5) * 320, vy: -Math.random() * 260 - 40,
      size: 5 + Math.random() * 8, color, life: 0.7 + Math.random() * 0.5 });
  }
}
function newRun(seed) {
  state.seed = seed ?? Math.floor(Math.random() * 900000 + 100000);
  state.rng = makeRng(state.seed);
  state.run = {
    seed: state.seed, hp: TUNING.playerHp, maxHp: TUNING.playerHp, gold: TUNING.startGold,
    deck: starterDeck(), relics: [], map: generateMap(state.rng), nodeId: null, floor: 0,
    stats: { cardsPlayed: 0, kills: 0, battles: 0 },
  };
  state.combat = null; state.overlay = null;
  state.screen = 'map';
  showBanner('Choose your first room');
}
function enterNode(nodeId) {
  const run = state.run;
  const node = run.map.byId[nodeId];
  if (!node) return;
  run.nodeId = nodeId; run.floor = node.floor; node.visited = true;
  state.overlay = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    state.combat = startCombat(run, state.rng, node.type);
    beginPlayerTurn(run, state.combat, state.rng);
    state.screen = 'combat';
    showBanner(node.type === 'boss' ? 'THE SANDSTORM DJINN' : node.type === 'elite' ? 'ELITE ENEMY' : 'Battle!');
    sfx.click();
  } else if (node.type === 'rest') state.screen = 'rest';
  else if (node.type === 'shop') openShop();
  else if (node.type === 'event') openEvent();
}
function openShop() {
  const run = state.run;
  const ids = rewardPool(state.rng, 3, []);
  state.shop = {
    cards: ids.map((id) => ({ card: makeCard(id), price: cardPrice(id), sold: false })),
    relic: randomRelic(state.rng, run.relics), relicPrice: TUNING.relicPrice, relicSold: false,
    removePrice: TUNING.removePrice, removed: false,
  };
  state.screen = 'shop';
}
const EVENTS = [
  { icon: 'star', title: 'The Whispering Well', text: 'A well of black glass water hums with old names. Drink deep, or fill your skins and sell the water?',
    choices: [
      { label: 'Drink: heal 14 HP', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 14); return 'Cool water knits your wounds.'; } },
      { label: 'Sell the water: gain 45 Gold', apply(run) { run.gold += 45; return 'The next caravan pays well.'; } },
    ] },
  { icon: 'scroll', title: 'A Buried Ledger', text: 'Half-buried in the sand, a ledger lists debts owed by the wind itself. Study it, or tear out a page for luck?',
    choices: [
      { label: 'Study it: upgrade a random card', apply(run, rng) {
        const options = run.deck.filter((c) => !c.upgraded);
        if (options.length) rng.pick(options).upgraded = true;
        return 'A margin note makes one card sing.';
      } },
      { label: 'Tear a page: gain a Fortune Scroll', apply(run) { run.deck.push(makeCard('fortune')); return 'Luck, folded into your deck.'; } },
    ] },
  { icon: 'skull', title: 'The Toll of Bones', text: 'A gate of ribs blocks the road. A voice asks for blood, gold, or a card from your deck.',
    choices: [
      { label: 'Pay 35 Gold and pass', apply(run) { run.gold = Math.max(0, run.gold - 35); return 'The ribs bow aside.'; } },
      { label: 'Offer blood: lose 8 HP, gain a relic', apply(run, rng) {
        run.hp -= 8;
        const relic = randomRelic(rng, run.relics);
        if (relic) gainRelic(run, relic);
        return relic ? `You gain the ${RELIC_BY_ID[relic].name}.` : 'The gate takes its toll.';
      } },
    ] },
  { icon: 'flame', title: 'Ember Shrine', text: 'A shrine of banked coals. Stoke it with a card, or warm your hands and move on richer?',
    choices: [
      { label: 'Burn a card: remove it from your deck', apply(run, rng) {
        if (run.deck.length > 5) run.deck.splice(rng.int(0, run.deck.length - 1), 1);
        return 'Ashes make the deck leaner.';
      } },
      { label: 'Warm your hands: gain 30 Gold, heal 6', apply(run) {
        run.gold += 30; run.hp = Math.min(run.maxHp, run.hp + 6); return 'A kind shrine, this once.';
      } },
    ] },
];
function openEvent() {
  state.event = state.rng.pick(EVENTS);
  state.screen = 'event';
}
function gainRelic(run, relicId) {
  run.relics.push(relicId);
  if (relicId === 'heart') { run.maxHp += 12; run.hp += 12; }
}
function afterBattle() {
  const run = state.run; const combat = state.combat;
  run.stats.battles++;
  if (!combat.won) { state.screen = 'defeat'; sfx.lose(); return; }
  if (combat.kind === 'boss') { state.screen = 'victory'; sfx.win(); return; }
  if (hasRelic(run, 'waterskin')) run.hp = Math.min(run.maxHp, run.hp + 6);
  const gold = battleGold(run, state.rng, combat.kind);
  run.gold += gold;
  let relic = null;
  if (combat.kind === 'elite') {
    relic = randomRelic(state.rng, run.relics);
    if (relic) gainRelic(run, relic);
  }
  const choices = hasRelic(run, 'ticket') ? 4 : 3;
  state.reward = { gold, relic, cards: rewardPool(state.rng, choices, []).map((id) => makeCard(id)) };
  state.screen = 'reward';
  sfx.win();
}
function enemyScreenPos(enemy) {
  const slots = enemySlots(state.combat.enemies.length);
  const index = state.combat.enemies.indexOf(enemy);
  return slots[index] || { x: 880, y: 300 };
}
function applyEvents(events) {
  if (!events) return;
  for (const ev of events) {
    if (ev.type === 'enemyHit') {
      const pos = enemyScreenPos(ev.enemy);
      floater(pos.x, pos.y - 90, ev.amount > 0 ? `-${ev.amount}` : 'Blocked', ev.amount > 0 ? '#ffd98a' : '#9fd8ff');
      burst(pos.x, pos.y - 30, '#f6e7c8', 12);
      sfx.hit();
    } else if (ev.type === 'enemyDown') {
      const pos = enemyScreenPos(ev.enemy);
      floater(pos.x, pos.y - 130, 'DEFEATED', '#ffc93c');
      burst(pos.x, pos.y, '#ffc93c', 34);
      state.run.stats.kills++;
    } else if (ev.type === 'playerHit') {
      floater(255, 300, ev.amount > 0 ? `-${ev.amount}` : 'Blocked', ev.amount > 0 ? '#ff8a70' : '#9fd8ff');
      if (ev.amount > 0) { state.shake = 9; sfx.hurt(); } else sfx.block();
    } else if (ev.type === 'burnTick') {
      const pos = enemyScreenPos(ev.enemy);
      floater(pos.x, pos.y - 120, `Burn -${ev.amount}`, '#ff9f43');
      sfx.burn();
    } else if (ev.type === 'block') { floater(255, 330, `+${ev.amount} Block`, '#9fd8ff'); sfx.block(); }
    else if (ev.type === 'heal') floater(255, 330, `+${ev.amount} HP`, '#7be495');
    else if (ev.type === 'gold') { floater(255, 290, `+${ev.amount} Gold`, '#ffc93c'); sfx.coin(); }
    else if (ev.type === 'cursed') showBanner('A Dune Curse joins your discard pile');
  }
}
function doPlayCard(index) {
  const card = state.combat?.hand[index];
  if (!card || state.busy) return;
  const problem = canPlay(state.run, state.combat, card);
  if (problem) { showBanner(problem); return; }
  sfx.card();
  applyEvents(playCard(state.run, state.combat, state.rng, index));
  if (state.combat.over) setTimeout(afterBattle, 650);
}
function doEndTurn() {
  if (state.screen !== 'combat' || state.busy || state.combat.over) return;
  state.busy = true;
  const events = endPlayerTurn(state.run, state.combat, state.rng);
  applyEvents(events);
  setTimeout(() => {
    state.busy = false;
    if (state.combat.over) afterBattle();
    else showBanner(`Turn ${state.combat.turn} - read the intents`);
  }, 420);
}
function handleAction(action) {
  unlockAudio();
  const run = state.run;
  switch (action.type) {
    case 'newRun': newRun(); sfx.click(); break;
    case 'help': state.overlay = 'help'; break;
    case 'closeOverlay':
      if (state.screen === 'upgradePick') state.screen = 'rest';
      else if (state.screen === 'removePick') state.screen = 'shop';
      state.overlay = null;
      break;
    case 'enterNode': enterNode(action.nodeId); break;
    case 'target': state.combat.selected = action.index; sfx.click(); break;
    case 'playCard': doPlayCard(action.index); break;
    case 'endTurn': doEndTurn(); break;
    case 'mapOverlay': state.overlay = state.overlay === 'map' ? null : 'map'; break;
    case 'deckView': state.overlay = state.overlay === 'deck' ? null : 'deck'; break;
    case 'discardView': state.overlay = 'discard'; break;
    case 'pickReward': {
      run.deck.push(state.reward.cards[action.index]);
      showBanner('Card added to your deck');
      state.screen = 'map'; sfx.card();
      break;
    }
    case 'skipReward': state.screen = 'map'; break;
    case 'restHeal': {
      const heal = Math.round(run.maxHp * TUNING.restHealFraction);
      run.hp = Math.min(run.maxHp, run.hp + heal);
      showBanner(`Rested: +${heal} HP`);
      state.screen = 'map';
      break;
    }
    case 'restUpgrade': state.screen = 'upgradePick'; break;
    case 'upgradeCard': {
      const card = run.deck.find((c) => c.uid === action.uid);
      if (card) card.upgraded = true;
      showBanner('Card upgraded');
      state.screen = 'map'; sfx.win();
      break;
    }
    case 'buyCard': {
      const item = state.shop.cards[action.index];
      if (item && !item.sold && run.gold >= item.price) {
        run.gold -= item.price; item.sold = true; run.deck.push(item.card); sfx.coin();
      }
      break;
    }
    case 'buyRelic': {
      if (state.shop.relic && !state.shop.relicSold && run.gold >= state.shop.relicPrice) {
        run.gold -= state.shop.relicPrice; state.shop.relicSold = true;
        gainRelic(run, state.shop.relic); sfx.coin();
      }
      break;
    }
    case 'shopRemove': state.screen = 'removePick'; break;
    case 'removeCard': {
      const index = run.deck.findIndex((c) => c.uid === action.uid);
      if (index >= 0) run.deck.splice(index, 1);
      run.gold -= state.shop.removePrice;
      state.shop.removed = true;
      state.screen = 'shop'; sfx.card();
      break;
    }
    case 'leaveRoom': state.screen = 'map'; break;
    case 'eventChoice': {
      const message = state.event.choices[action.index].apply(run, state.rng);
      showBanner(message);
      if (run.hp <= 0) { run.hp = 0; state.screen = 'defeat'; }
      else state.screen = 'map';
      break;
    }
    default: break;
  }
}
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}
canvas.addEventListener('mousemove', (event) => {
  state.mouse = canvasPos(event);
  state.hoverCard = -1;
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const b = state.buttons[i];
    if (b.cardIndex !== undefined && state.mouse.x >= b.x && state.mouse.x <= b.x + b.w &&
        state.mouse.y >= b.y && state.mouse.y <= b.y + b.h) { state.hoverCard = b.cardIndex; break; }
  }
});
canvas.addEventListener('click', (event) => {
  const pos = canvasPos(event);
  state.mouse = pos;
  for (let i = state.buttons.length - 1; i >= 0; i--) {
    const b = state.buttons[i];
    if (b.disabled) continue;
    if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
      handleAction(b.action);
      return;
    }
  }
});
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'escape') { state.overlay = null; return; }
  if (key === 'h') { state.overlay = state.overlay === 'help' ? null : 'help'; return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { newRun(); return; }
  if (state.screen !== 'combat') return;
  if (key >= '1' && key <= '9') doPlayCard(Number(key) - 1);
  else if (key === 'e') doEndTurn();
  else if (key === 'm') state.overlay = state.overlay === 'map' ? null : 'map';
  else if (key === 'd') state.overlay = state.overlay === 'deck' ? null : 'deck';
});
// Deterministic scenes for screenshots: real game state, posed mid-run.
function setupShot(kind) {
  newRun(20261212);
  const run = state.run;
  run.hp = 62; run.gold = 148; run.floor = 3;
  run.relics = ['emberstone', 'abacus', 'compass'];
  run.deck.push(makeCard('fan'), makeCard('ledger'), makeCard('bulwark'), makeCard('might'));
  run.deck[2].upgraded = true;
  const rows = run.map.rows;
  for (let f = 0; f <= 3; f++) rows[f][0].visited = true;
  run.nodeId = rows[3][0].id;
  if (kind === 'map') { state.screen = 'map'; return; }
  if (kind === 'reward') {
    state.reward = { gold: 34, relic: 'satchel',
      cards: [makeCard('fan'), makeCard('meteor'), makeCard('mirror')] };
    state.screen = 'reward';
    return;
  }
  const combatKind = kind === 'boss' ? 'boss' : 'battle';
  run.floor = kind === 'boss' ? 11 : 3;
  state.combat = startCombat(run, state.rng, combatKind);
  const combat = state.combat;
  if (kind === 'boss') {
    combat.enemies[0].hp = 118; combat.enemies[0].burn = 4; combat.enemies[0].fragile = 1;
    combat.enemies[0].intentIndex = 3;
  } else {
    combat.enemies = [spawnEnemy('bandit', state.rng, 3), spawnEnemy('mummy', state.rng, 3)];
    combat.enemies[0].hp = 24; combat.enemies[0].burn = 3; combat.enemies[0].intentIndex = 1;
    combat.enemies[1].hp = 38; combat.enemies[1].intentIndex = 2;
    combat.selected = 0;
  }
  beginPlayerTurn(run, combat, state.rng);
  combat.energy = combat.maxEnergy;
  combat.block = 8; combat.strength = 1;
  combat.hand = ['fan', 'slash', 'bulwark', 'ember', 'ledger'].map((id) => makeCard(id));
  combat.hand[1].upgraded = true;
  combat.discardPile = ['guard', 'guard', 'slash', 'barter', 'guard', 'slash'].map((id) => makeCard(id));
  combat.drawPile = combat.drawPile.slice(0, 3);
  combat.turn = 3;
  state.screen = 'combat';
  showBanner(kind === 'boss' ? 'THE SANDSTORM DJINN' : 'Turn 3 - read the intents');
  state.bannerT = 99;
}
if (shotMode) setupShot(shotMode);
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!shotMode) {
    if (state.bannerT > 0) state.bannerT -= dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 26);
    for (const f of state.floaters) { f.y -= dt * 52; f.life -= dt; }
    state.floaters = state.floaters.filter((f) => f.life > 0);
    for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
    state.particles = state.particles.filter((p) => p.life > 0);
    if (state.combat) for (const e of state.combat.enemies) if (e.flash > 0) e.flash -= dt * 5;
  }
  renderGame(ctx, state, shotMode ? 4200 : now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
