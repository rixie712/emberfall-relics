// Pure-ish game engine: run state, map generation, combat resolution.
import { CARDS, STARTER_DECK, REWARD_POOL, RELICS } from './cards.js';
import { ENEMIES, encounterFor } from './enemies.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  return {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: arr => arr[Math.floor(next() * arr.length)],
    shuffle: arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };
}

export const FLOORS = 8;
export function genMap(rng) {
  // floors 1..7 branching columns, floor 8 boss. Each node links to 1-2 nodes above.
  const rows = [];
  for (let f = 1; f <= FLOORS; f++) {
    if (f === FLOORS) { rows.push([{ id:`${f}-0`, floor:f, col:1, kind:'boss', next:[] }]); continue; }
    const cols = f === 1 ? [1] : [0, 1, 2].filter(() => rng.next() < 0.85);
    if (!cols.length) cols.push(1);
    rows.push(cols.map(c => {
      let kind = 'battle';
      const r = rng.next();
      if (f === 4 && c === 1) kind = 'rest';
      else if (f >= 3 && r < 0.16) kind = 'elite';
      else if (r < 0.30) kind = 'event';
      else if (r < 0.42) kind = 'shop';
      else if (r < 0.54) kind = 'rest';
      return { id:`${f}-${c}`, floor:f, col:c, kind, next:[] };
    }));
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of rows[f]) {
      const above = rows[f + 1];
      const near = above.filter(n => Math.abs(n.col - node.col) <= 1);
      const targets = near.length ? near : above;
      node.next = [targets[0].id];
      if (targets.length > 1 && rng.next() < 0.6) node.next.push(targets[targets.length - 1].id);
      node.next = [...new Set(node.next)];
    }
    // make sure every node above is reachable
    for (const up of rows[f + 1]) {
      if (!rows[f].some(n => n.next.includes(up.id))) {
        const below = rows[f].reduce((a, b) => Math.abs(b.col - up.col) < Math.abs(a.col - up.col) ? b : a);
        below.next.push(up.id);
      }
    }
  }
  return rows;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, screen:'map', floor:0, nodeId:null, visited:[],
    hp:78, maxHp:78, gold:60, deck:[...STARTER_DECK], relics:[],
    map:genMap(rng), combat:null, reward:null, shop:null, event:null,
    kills:0, turns:0, log:['The Lantern Keeper enters Emberfall Spire.'],
  };
}
export const hasRelic = (run, id) => run.relics.includes(id);

export function startCombat(run, kind) {
  const ids = encounterFor(run.floor, kind, run.rng);
  const enemies = ids.map(id => {
    const base = ENEMIES[id];
    const hp = run.rng.int(base.hp[0], base.hp[1]) + (kind === 'elite' ? 14 : 0);
    return { id, name:base.name, art:base.art, hp, maxHp:hp, block:0, poison:0, weak:0, vuln:0, strength:0,
             moves:base.moves, moveIdx:run.rng.int(0, base.moves.length - 1) };
  });
  run.combat = {
    kind, enemies, turn:1, energy:3, maxEnergy:3, block:0, strength:0, thorns:0, weak:0,
    drawPile:run.rng.shuffle(run.deck), hand:[], discard:[], exhaust:[], target:0, over:false,
  };
  if (hasRelic(run, 'lantern')) run.combat.block += 6;
  if (hasRelic(run, 'warhorn')) run.combat.strength += 1;
  if (hasRelic(run, 'thorncrown')) run.combat.thorns += 2;
  drawCards(run, 5 + (hasRelic(run, 'swiftboots') ? 1 : 0));
  run.screen = 'combat';
}
export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) { c.drawPile = run.rng.shuffle(c.discard); c.discard = []; }
    if (!c.drawPile.length) return;
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function damageEnemy(run, e, amount, events) {
  let dmg = amount;
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked; e.hp -= dmg;
  events.push({ t:'hit', name:e.name, dmg, blocked });
}
export function playCard(run, handIdx) {
  const c = run.combat, events = [];
  const id = c.hand[handIdx], card = CARDS[id];
  if (!card || c.over || card.cost > c.energy) return events;
  c.energy -= card.cost;
  c.hand.splice(handIdx, 1);
  const fx = card.fx;
  const alive = c.enemies.filter(e => e.hp > 0);
  const target = c.enemies[c.target]?.hp > 0 ? c.enemies[c.target] : alive[0];
  const targets = fx.all ? alive : (target ? [target] : []);
  if (fx.dmg) for (const e of targets) for (let h = 0; h < (fx.hits || 1); h++) {
    let d = fx.dmg + c.strength;
    if (fx.execute && e.hp < e.maxHp / 2) d *= 2;
    damageEnemy(run, e, d, events);
  }
  for (const e of targets) {
    if (fx.poison) e.poison += fx.poison;
    if (fx.weak) e.weak += fx.weak;
    if (fx.vuln) e.vuln += fx.vuln;
  }
  if (fx.block) c.block += fx.block;
  if (fx.energy) c.energy += fx.energy;
  if (fx.strength) c.strength += fx.strength;
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.draw) drawCards(run, fx.draw);
  (fx.exhaustSelf || card.type === 'power' ? c.exhaust : c.discard).push(id);
  events.push({ t:'card', name:card.name });
  checkCombatEnd(run, events);
  return events;
}
export function endTurn(run) {
  const c = run.combat, events = [];
  c.discard.push(...c.hand); c.hand = [];
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    if (e.poison > 0) { e.hp -= e.poison; events.push({ t:'poison', name:e.name, dmg:e.poison }); e.poison--; }
    if (e.hp <= 0) continue;
    const move = e.moves[e.moveIdx % e.moves.length];
    e.moveIdx++;
    if (move.k === 'atk' || move.k === 'atk2') {
      for (let h = 0; h < (move.hits || 1); h++) {
        let d = move.v + e.strength;
        if (e.weak > 0) d = Math.floor(d * 0.75);
        if (c.weak > 0) d = Math.floor(d * 1.25);
        const blocked = Math.min(c.block, d);
        c.block -= blocked; d -= blocked; run.hp -= d;
        events.push({ t:'hurt', name:e.name, dmg:d, blocked });
        if (c.thorns > 0) damageEnemy(run, e, c.thorns, events);
      }
    } else if (move.k === 'block') e.block += move.v;
    else if (move.k === 'buff') e.strength += move.v;
    else if (move.k === 'debuff') c.weak += move.v;
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  if (c.weak > 0) c.weak--;
  run.turns++;
  checkCombatEnd(run, events);
  if (!c.over) { c.turn++; c.energy = c.maxEnergy; c.block = 0; drawCards(run, 5); }
  return events;
}
function checkCombatEnd(run, events) {
  const c = run.combat;
  if (run.hp <= 0) { run.hp = 0; c.over = true; run.screen = 'lose'; events.push({ t:'lose' }); return; }
  if (c.enemies.every(e => e.hp <= 0)) {
    c.over = true; run.kills += c.enemies.length;
    if (hasRelic(run, 'emberheart')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (c.kind === 'boss') { run.screen = 'win'; events.push({ t:'win' }); return; }
    const goldBase = c.kind === 'elite' ? run.rng.int(35, 55) : run.rng.int(14, 28);
    const gold = Math.round(goldBase * (hasRelic(run, 'coinpurse') ? 1.4 : 1));
    run.gold += gold;
    const choices = run.rng.shuffle(REWARD_POOL).slice(0, 3);
    let relic = null;
    if (c.kind === 'elite') {
      const left = RELICS.filter(r => !run.relics.includes(r.id));
      if (left.length) { relic = run.rng.pick(left); run.relics.push(relic.id); }
    }
    run.reward = { gold, choices, relic };
    run.screen = 'reward';
    events.push({ t:'victory', gold });
  }
}
export function reachable(run) {
  if (!run.nodeId) return run.map[0];
  const cur = run.map.flat().find(n => n.id === run.nodeId);
  return run.map.flat().filter(n => cur.next.includes(n.id));
}
export function score(run) {
  return run.kills * 100 + run.floor * 150 + run.gold + run.deck.length * 10 + (run.screen === 'win' ? 1000 : 0);
}
