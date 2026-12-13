// Emberfall Relics — main loop, input, events, shop, autoplay demo, screenshot staging.
import { CARDS, REWARD_POOL, RELICS } from './cards.js';
import { newRun, startCombat, playCard, endTurn, reachable } from './engine.js';
import { hudHtml, combatHtml, mapHtml, rewardHtml, panelHtml, titleHtml } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let run = null, prevScreen = 'map';

const EVENTS = [
  { icon:'🕯', title:'The Whispering Candle', text:'A candle speaks with your voice: “Feed me a memory, and I will feed you fire.”',
    choices:[{ label:'Offer 6 HP → gain a random rare card', fn:r => { r.hp -= 6; const rares = REWARD_POOL.filter(id => CARDS[id].rarity === 'rare'); r.deck.push(r.rng.pick(rares)); return 'The candle flares. A rare card joins your deck.'; } },
             { label:'Walk away', fn:() => 'The whisper fades behind you.' }] },
  { icon:'◎', title:'A Gambler’s Ember', text:'A soot-covered gambler rolls a die of bone. “Double or nothing, Keeper?”',
    choices:[{ label:'Bet 30 gold (50% to win 75)', fn:r => { if (r.gold < 30) return 'You cannot cover the bet.'; r.gold -= 30; if (r.rng.next() < 0.5) { r.gold += 75; return 'The die loves you: +75 gold!'; } return 'The die eats your coin.'; } },
             { label:'Refuse politely', fn:() => '“Coward,” he grins, and vanishes.' }] },
  { icon:'♜', title:'Shrine of the First Keeper', text:'An ancient lantern still burns here, tended by no one.',
    choices:[{ label:'Pray → heal 15 HP', fn:r => { r.hp = Math.min(r.maxHp, r.hp + 15); return 'Warmth fills your chest. +15 HP.'; } },
             { label:'Take the offering bowl → +45 gold', fn:r => { r.gold += 45; return 'The flame dims, but your purse grows.'; } }] },
];

function log(msg) { run.log.unshift(msg); run.log = run.log.slice(0, 6); }
function floatText(text, color = '#ffd76a') {
  const el = document.createElement('div');
  el.className = 'float'; el.textContent = text; el.style.color = color;
  el.style.left = (42 + Math.random() * 16) + '%'; el.style.top = '34%';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1000);
}
function handleEvents(events) {
  for (const e of events) {
    if (e.t === 'hit' && e.dmg) { floatText(`-${e.dmg}`); sfx.hit(); }
    if (e.t === 'hurt' && e.dmg) { floatText(`-${e.dmg} HP`, '#ff8f7a'); sfx.hurt(); }
    if (e.t === 'poison') floatText(`☣ -${e.dmg}`, '#9fe870');
    if (e.t === 'card') sfx.card();
    if (e.t === 'victory') { sfx.gold(); log(`Victory! Looted ${e.gold} gold.`); }
    if (e.t === 'win') sfx.win();
    if (e.t === 'lose') sfx.lose();
  }
}
function render() {
  if (!run) { app.innerHTML = `<div class="stage">${titleHtml()}</div>`; return; }
  let body = '';
  if (run.screen === 'combat') body = combatHtml(run);
  else if (run.screen === 'map') body = mapHtml(run);
  else if (run.screen === 'reward') body = rewardHtml(run);
  else body = panelHtml(run);
  app.innerHTML = `${hudHtml(run)}<div class="stage">${body}
    <div class="log">${run.log.map(m => `<div>· ${m}</div>`).join('')}</div></div>`;
}
function enterNode(node) {
  run.floor = node.floor; run.nodeId = node.id; run.visited.push(node.id);
  sfx.click();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind);
    log(node.kind === 'boss' ? '👑 The PYRE WARDEN rises!' : `Floor ${node.floor}: ${node.kind === 'elite' ? 'an elite blocks the way!' : 'enemies approach!'}`);
  } else if (node.kind === 'rest') run.screen = 'rest';
  else if (node.kind === 'shop') {
    run.shop = { items: run.rng.shuffle(REWARD_POOL).slice(0, 3).map(id => ({
      id, sold:false, price: CARDS[id].rarity === 'rare' ? 120 : CARDS[id].rarity === 'uncommon' ? 80 : 50 })) };
    run.screen = 'shop';
  } else if (node.kind === 'event') { run.event = run.rng.pick(EVENTS); run.screen = 'event'; }
  render();
}
function autoTurn() {
  // Demo bot: block when intent is heavy, else play the biggest affordable attack.
  const c = run.combat;
  let guard = 0;
  while (guard++ < 12 && !c.over) {
    const incoming = c.enemies.filter(e => e.hp > 0).reduce((sum, e) => {
      const m = e.moves[e.moveIdx % e.moves.length];
      return sum + (m.k === 'atk' ? m.v : m.k === 'atk2' ? m.v * m.hits : 0);
    }, 0);
    const playable = c.hand.map((id, i) => [CARDS[id], i]).filter(([card]) => card.cost <= c.energy);
    if (!playable.length) break;
    let choice = null;
    if (incoming - c.block >= 8) choice = playable.find(([card]) => card.fx.block);
    if (!choice) choice = playable.filter(([card]) => card.fx.dmg).sort((a, b) => (b[0].fx.dmg * (b[0].fx.hits || 1)) - (a[0].fx.dmg * (a[0].fx.hits || 1)))[0];
    if (!choice) choice = playable[0];
    handleEvents(playCard(run, choice[1]));
  }
  if (!c.over) handleEvents(endTurn(run));
  render();
}
app.addEventListener('click', ev => {
  const cardEl = ev.target.closest('[data-card]');
  const enemyEl = ev.target.closest('[data-enemy]');
  const nodeEl = ev.target.closest('[data-node]');
  const rewardEl = ev.target.closest('[data-reward]');
  const shopEl = ev.target.closest('[data-shop]');
  const eventEl = ev.target.closest('[data-event]');
  const actEl = ev.target.closest('[data-act]');
  if (cardEl && run?.screen === 'combat') { handleEvents(playCard(run, +cardEl.dataset.card)); render(); return; }
  if (enemyEl && run?.screen === 'combat') { run.combat.target = +enemyEl.dataset.enemy; sfx.click(); render(); return; }
  if (nodeEl) { const n = reachable(run).find(x => x.id === nodeEl.dataset.node); if (n) enterNode(n); return; }
  if (rewardEl) { run.deck.push(rewardEl.dataset.reward); log(`Added ${CARDS[rewardEl.dataset.reward].name} to your deck.`); run.screen = 'map'; sfx.gold(); render(); return; }
  if (shopEl) {
    const it = run.shop.items[+shopEl.dataset.shop];
    if (!it.sold && run.gold >= it.price) { run.gold -= it.price; it.sold = true; run.deck.push(it.id); log(`Bought ${CARDS[it.id].name}.`); sfx.gold(); }
    render(); return;
  }
  if (eventEl) { const msg = run.event.choices[+eventEl.dataset.event].fn(run); log(msg); if (run.hp <= 0) { run.hp = 0; run.screen = 'lose'; } else run.screen = 'map'; render(); return; }
  if (!actEl) return;
  const act = actEl.dataset.act;
  if (act === 'start' || act === 'new') { run = newRun((Date.now() % 100000000) + 7); render(); }
  else if (act === 'end') { handleEvents(endTurn(run)); render(); }
  else if (act === 'auto') autoTurn();
  else if (act === 'mute') { setMuted(!isMuted()); }
  else if (act === 'deck') { prevScreen = run.screen; run.screen = 'deck'; render(); }
  else if (act === 'back') { run.screen = prevScreen; render(); }
  else if (act === 'skip-reward') { run.screen = 'map'; render(); }
  else if (act === 'rest-heal') { run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3)); log('You rest and recover.'); run.screen = 'map'; render(); }
  else if (act === 'rest-gold') { run.gold += 50; log('Melted relics for 50 gold.'); run.screen = 'map'; render(); }
  else if (act === 'shop-heal') { if (run.gold >= 40) { run.gold -= 40; run.hp = Math.min(run.maxHp, run.hp + 20); } render(); }
  else if (act === 'leave') { run.screen = 'map'; render(); }
});
window.addEventListener('keydown', ev => {
  if (!run) { if (ev.key === 'Enter') { run = newRun(424242); render(); } return; }
  if (ev.key === 'm' || ev.key === 'M') setMuted(!isMuted());
  if (run.screen !== 'combat') return;
  if (ev.key === 'e' || ev.key === 'E') { handleEvents(endTurn(run)); render(); }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= run.combat.hand.length) { handleEvents(playCard(run, n - 1)); render(); }
});

// Screenshot staging: ?shot=cover|combat|map|boss shows real game states.
const shot = params.get('shot');
if (shot) {
  run = newRun(20261213);
  if (shot === 'map') { run.floor = 2; run.visited = ['1-1']; run.nodeId = '1-1'; run.deck.push('heavy', 'venom', 'aegis'); run.gold = 132; run.relics = ['lantern']; }
  if (shot === 'combat' || shot === 'cover') {
    run.floor = 3; run.deck.push('heavy', 'twin', 'venom', 'surge'); run.relics = ['lantern'];
    startCombat(run, 'battle');
    run.combat.enemies.forEach(e => { e.hp = Math.floor(e.maxHp * 0.72); });
    run.combat.hand = ['heavy', 'twin', 'guard', 'venom', 'insight'];
    run.combat.block = 6; run.hp = 58;
    log('The Ash Hound bares its teeth — intent: Attack 4×2.');
  }
  if (shot === 'boss') {
    run.floor = 8; run.deck.push('inferno', 'execute', 'phoenix', 'storm', 'aegis'); run.relics = ['lantern', 'warhorn'];
    startCombat(run, 'boss');
    run.combat.hand = ['inferno', 'execute', 'guard', 'surge', 'insight'];
    run.hp = 49; run.gold = 210; run.combat.enemies[0].moveIdx = 0; run.combat.enemies[0].hp = 118;
    log('👑 The PYRE WARDEN rises! Intent: Attack 14.');
  }
  if (shot === 'reward') {
    run.floor = 5; run.screen = 'reward'; run.gold = 168;
    run.reward = { gold: 42, choices: ['inferno', 'aegis', 'siphon'], relic: RELICS[0] };
    run.relics = ['lantern'];
  }
}
render();
