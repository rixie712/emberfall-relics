// Rendering: big readable HUD, cards, enemies with intents, room map.
import { CARDS } from './cards.js';
import { intentLabel } from './enemies.js';
import { reachable, score } from './engine.js';

const ART = { imp:'👺', hound:'🐺', acolyte:'🧙', golem:'🗿', wraith:'👻', brute:'👹', knight:'♞', boss:'👑' };
export const NODE_META = {
  battle:{ ic:'⚔', lb:'BATTLE' }, elite:{ ic:'☠', lb:'ELITE' }, rest:{ ic:'🔥', lb:'REST' },
  shop:{ ic:'⚖', lb:'SHOP' }, event:{ ic:'?', lb:'EVENT' }, boss:{ ic:'👑', lb:'PYRE WARDEN' },
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

export function cardHtml(id, opts = {}) {
  const c = CARDS[id];
  return `<div class="card ${c.type} ${c.rarity} ${opts.unplayable ? 'unplayable' : ''}" ${opts.attrs || ''}>
    <div class="cost">${c.cost}</div><div class="cname">${esc(c.name)}</div>
    <div class="art">${c.icon}</div><div class="ctype">${c.type} · ${c.rarity}</div>
    <div class="ctext">${esc(c.text)}</div></div>`;
}
export function hudHtml(run) {
  const pct = Math.max(0, Math.round(run.hp / run.maxHp * 100));
  return `<div class="hud"><span class="title">🔥 EMBERFALL RELICS</span>
    <span class="pill hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="hpbar"><div style="width:${pct}%"></div></span>
    <span class="pill gold">◎ ${run.gold} gold</span>
    <span class="pill floor">Floor ${Math.max(1, run.floor)}/8</span>
    <span class="pill">🂠 Deck ${run.deck.length}</span>
    <span class="relics">${run.relics.length ? 'Relics: ' + run.relics.join(' · ') : ''}</span>
    <span style="flex:1"></span>
    <button data-act="deck">View Deck</button>
    <button data-act="mute">Sound</button>
    <button data-act="new">New Run</button></div>`;
}
function enemyHtml(run, e, i) {
  const c = run.combat;
  const move = e.moves[e.moveIdx % e.moves.length];
  const intent = intentLabel(move);
  const calm = move.k === 'block' || move.k === 'buff';
  const pct = Math.max(0, Math.round(e.hp / e.maxHp * 100));
  const status = [
    e.block ? `🛡 ${e.block}` : '', e.poison ? `☣ Poison ${e.poison}` : '',
    e.weak ? `Weak ${e.weak}` : '', e.vuln ? `Vulnerable ${e.vuln}` : '',
    e.strength ? `⚡ +${e.strength}` : '',
  ].filter(Boolean).join(' · ');
  return `<div class="enemy ${e.id === 'boss' ? 'boss' : ''} ${e.hp <= 0 ? 'dead' : ''} ${c.target === i ? 'target' : ''}" data-enemy="${i}">
    <div><span class="intent ${calm ? 'calm' : ''}">${intent.icon} ${intent.text}</span></div>
    <div class="body">${ART[e.art] || '👺'}</div>
    <div class="name">${esc(e.name)}</div>
    <div class="ebar"><div style="width:${pct}%"></div><span>${Math.max(0, e.hp)} / ${e.maxHp} HP</span></div>
    <div class="status">${status}</div></div>`;
}
export function combatHtml(run) {
  const c = run.combat;
  const hand = c.hand.map((id, i) =>
    cardHtml(id, { unplayable: CARDS[id].cost > c.energy, attrs:`data-card="${i}" title="Play (key ${i + 1})"` })).join('');
  return `<div class="enemy-row">${c.enemies.map((e, i) => enemyHtml(run, e, i)).join('')}</div>
  <div class="player-row">
    <div class="energy"><span>⚡ ${c.energy}/${c.maxEnergy}</span><small>ENERGY</small></div>
    <div class="piles">
      <div class="pile"><b>🂠 ${c.drawPile.length}</b>Draw pile</div>
      <div class="pile"><b>🛡 ${c.block}</b>Your block</div>
      <div class="pile"><b>${c.strength ? '⚡ +' + c.strength : '—'}</b>Strength</div>
      <div class="pile"><b>🗑 ${c.discard.length}</b>Discard</div>
    </div>
    <div><button class="btn" data-act="end" style="font-size:22px;padding:16px 30px">END TURN (E) ▶</button>
    <div class="center" style="margin-top:6px"><button class="btn" data-act="auto">🤖 Auto-play turn</button></div></div>
  </div>
  <div class="hand">${hand || '<p style="font-size:20px">No cards in hand — end your turn.</p>'}</div>
  <p class="center">Click a card to play it · click an enemy to target · keys <kbd>1</kbd>–<kbd>9</kbd> play, <kbd>E</kbd> ends turn</p>`;
}
export function mapHtml(run) {
  const reach = new Set(reachable(run).map(n => n.id));
  const rows = run.map.map(row => `<div class="maprow">${row.map(n => {
    const m = NODE_META[n.kind];
    const cls = ['node', n.kind === 'boss' ? 'boss' : '', reach.has(n.id) ? 'reachable' : '',
      run.visited.includes(n.id) ? 'visited' : ''].join(' ');
    return `<div class="${cls}" ${reach.has(n.id) ? `data-node="${n.id}"` : ''}>
      <span class="ic">${m.ic}</span><span class="lb">${m.lb}</span>
      <div style="font-size:12px">Floor ${n.floor}</div></div>`;
  }).join('')}</div>`).join('');
  return `<h2 class="center" style="font-size:34px;color:#ffb347">🗺 Choose your next room</h2>
  <p class="sub">Climb 8 floors of Emberfall Spire. The Pyre Warden waits at the top — the run ends there, one way or another.</p>
  <div class="mapwrap">${rows}</div>`;
}
export function rewardHtml(run) {
  const r = run.reward;
  return `<div class="panel"><h2>⚔ Victory!</h2>
  <p>You looted <b style="color:#ffd76a">◎ ${r.gold} gold</b>.${r.relic ? ` Elite relic claimed: <b>${r.relic.icon} ${esc(r.relic.name)}</b> — ${esc(r.relic.text)}` : ''}</p>
  <p>Choose a card to add to your deck:</p>
  <div class="choices">${r.choices.map((id, i) => cardHtml(id, { attrs:`data-reward="${id}"` })).join('')}</div>
  <button class="btn" data-act="skip-reward">Skip card</button></div>`;
}
export function panelHtml(run) {
  if (run.screen === 'win') return `<div class="panel"><h2>👑 THE PYRE WARDEN FALLS!</h2>
    <p>The lantern relights. Emberfall Spire is yours, Keeper.</p>
    <p>Score <b>${score(run)}</b> · Kills ${run.kills} · Deck ${run.deck.length} cards · HP left ${run.hp}</p>
    <button class="btn" data-act="new">▶ New Run</button></div>`;
  if (run.screen === 'lose') return `<div class="panel"><h2>☠ The lantern goes dark…</h2>
    <p>You fell on floor ${run.floor}. The spire keeps your relics — for now.</p>
    <p>Score <b>${score(run)}</b> · Kills ${run.kills} · Deck ${run.deck.length} cards</p>
    <button class="btn" data-act="new">▶ Try Again</button></div>`;
  if (run.screen === 'rest') return `<div class="panel"><h2>🔥 Rest by the ember shrine</h2>
    <p>Warmth returns to your hands. Choose one:</p>
    <div class="choices"><button class="btn" data-act="rest-heal" style="font-size:20px">♥ Heal ${Math.floor(run.maxHp * 0.3)} HP</button>
    <button class="btn" data-act="rest-gold" style="font-size:20px">◎ Melt relics: +50 gold</button></div></div>`;
  if (run.screen === 'shop') {
    const s = run.shop;
    return `<div class="panel" style="max-width:1020px"><h2>⚖ The Ash Merchant</h2>
    <p>“Cards for coin, Keeper. No refunds, no mercy.” You have <b style="color:#ffd76a">◎ ${run.gold}</b>.</p>
    <div class="choices">${s.items.map((it, i) => `<div>${cardHtml(it.id, { attrs:`data-shop="${i}"` })}
      <p style="margin-top:6px"><b>${it.sold ? 'SOLD' : '◎ ' + it.price}</b></p></div>`).join('')}</div>
    <button class="btn" data-act="shop-heal" ${run.gold < 40 ? 'disabled' : ''}>♥ Potion: heal 20 (◎40)</button>
    <button class="btn" data-act="leave">Leave shop ▶</button></div>`;
  }
  if (run.screen === 'event') {
    const e = run.event;
    return `<div class="panel"><h2>${e.icon} ${esc(e.title)}</h2><p>${esc(e.text)}</p>
    <div class="choices">${e.choices.map((ch, i) =>
      `<button class="btn" data-event="${i}" style="font-size:18px;max-width:340px">${esc(ch.label)}</button>`).join('')}</div></div>`;
  }
  if (run.screen === 'deck') return `<div class="panel" style="max-width:1100px"><h2>🂠 Your Deck (${run.deck.length})</h2>
    <div class="choices">${[...run.deck].sort().map(id => cardHtml(id)).join('')}</div>
    <button class="btn" data-act="back">◀ Back</button></div>`;
  return '';
}
export function titleHtml() {
  return `<h1 class="big">🔥 EMBERFALL RELICS</h1>
  <p class="sub">A roguelike deckbuilder. Climb the burning spire, build your deck card by card,<br>
  read every enemy's intent, and snuff the Pyre Warden on floor 8.</p>
  <div class="center"><button class="btn" data-act="start" style="font-size:26px;padding:16px 44px">▶ BEGIN THE CLIMB</button></div>
  <p class="sub" style="margin-top:20px">⚔ Play cards with energy · 🛡 Block telegraphed attacks · ☣ Stack poison ·
  🗺 Choose your path · 👑 Boss ends the run</p>`;
}
