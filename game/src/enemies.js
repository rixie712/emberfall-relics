// Enemy roster. moves cycle: atk (damage), atk2 (multi), block, buff, debuff, summon-less special.
export const ENEMIES = {
  imp:     { name:'Cinder Imp', hp:[26,32], art:'imp', moves:[{k:'atk',v:6},{k:'atk',v:8},{k:'debuff',v:1}] },
  hound:   { name:'Ash Hound', hp:[30,38], art:'hound', moves:[{k:'atk2',v:4,hits:2},{k:'atk',v:9}] },
  acolyte: { name:'Ember Acolyte', hp:[28,36], art:'acolyte', moves:[{k:'buff',v:2},{k:'atk',v:7},{k:'block',v:8}] },
  golem:   { name:'Obsidian Golem', hp:[52,62], art:'golem', moves:[{k:'atk',v:11},{k:'block',v:12},{k:'atk',v:14}] },
  wraith:  { name:'Smoke Wraith', hp:[34,42], art:'wraith', moves:[{k:'debuff',v:1},{k:'atk',v:10},{k:'atk2',v:5,hits:2}] },
  brute:   { name:'Magma Brute', hp:[58,70], art:'brute', moves:[{k:'atk',v:13},{k:'atk',v:9},{k:'buff',v:3}] },
  knight:  { name:'Fallen Knight', hp:[66,78], art:'knight', moves:[{k:'block',v:10},{k:'atk',v:12},{k:'atk2',v:6,hits:2}] },
  boss:    { name:'PYRE WARDEN', hp:[150,150], art:'boss', moves:[{k:'atk',v:14},{k:'buff',v:2},{k:'atk2',v:7,hits:2},{k:'block',v:14},{k:'atk',v:18}] },
};
export function encounterFor(floor, kind, rng) {
  if (kind === 'boss') return ['boss'];
  if (kind === 'elite') return [rng.pick(['golem','brute','knight'])];
  const pool = floor <= 2 ? ['imp','hound','acolyte']
    : floor <= 5 ? ['imp','hound','acolyte','wraith','golem']
    : ['wraith','golem','brute','knight','acolyte'];
  const n = floor >= 3 && rng.next() < 0.45 ? 2 : 1;
  return Array.from({length:n}, () => rng.pick(pool));
}
export function intentLabel(move) {
  if (move.k === 'atk') return { icon:'⚔', text:`Attack ${move.v}` };
  if (move.k === 'atk2') return { icon:'⚔', text:`Attack ${move.v}×${move.hits}` };
  if (move.k === 'block') return { icon:'🛡', text:`Defend ${move.v}` };
  if (move.k === 'buff') return { icon:'⚡', text:'Empowering' };
  return { icon:'☁', text:'Weakening you' };
}
