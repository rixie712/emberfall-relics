// Card pool for Emberfall Relics. type: attack | skill | power
// fx keys: dmg, hits, block, draw, energy, weak, vuln, poison, heal, strength, thorns, exhaustSelf
export const CARDS = {
  strike:    { name:'Ember Strike', cost:1, type:'attack', rarity:'starter', icon:'⚔', fx:{dmg:7}, text:'Deal 7 damage.' },
  guard:     { name:'Cinder Guard', cost:1, type:'skill', rarity:'starter', icon:'🛡', fx:{block:6}, text:'Gain 6 Block.' },
  jab:       { name:'Spark Jab', cost:0, type:'attack', rarity:'common', icon:'✦', fx:{dmg:4}, text:'Deal 4 damage.' },
  twin:      { name:'Twin Flames', cost:1, type:'attack', rarity:'common', icon:'♨', fx:{dmg:4,hits:2}, text:'Deal 4 damage twice.' },
  sweep:     { name:'Ash Sweep', cost:1, type:'attack', rarity:'common', icon:'≋', fx:{dmg:5,all:true}, text:'Deal 5 damage to ALL enemies.' },
  brace:     { name:'Iron Brace', cost:1, type:'skill', rarity:'common', icon:'⬢', fx:{block:9}, text:'Gain 9 Block.' },
  kindle:    { name:'Kindle', cost:0, type:'skill', rarity:'common', icon:'♨', fx:{energy:1,exhaustSelf:true}, text:'Gain 1 Energy. Exhaust.' },
  insight:   { name:'Lantern Insight', cost:1, type:'skill', rarity:'common', icon:'☀', fx:{draw:2}, text:'Draw 2 cards.' },
  venom:     { name:'Venom Dart', cost:1, type:'attack', rarity:'common', icon:'☣', fx:{dmg:3,poison:3}, text:'Deal 3 damage. Apply 3 Poison.' },
  weaken:    { name:'Smoke Veil', cost:1, type:'skill', rarity:'common', icon:'☁', fx:{weak:2,block:4}, text:'Apply 2 Weak. Gain 4 Block.' },
  expose:    { name:'Expose', cost:1, type:'skill', rarity:'common', icon:'◎', fx:{vuln:2}, text:'Apply 2 Vulnerable.' },
  mend:      { name:'Warm Mend', cost:1, type:'skill', rarity:'common', icon:'♥', fx:{heal:5,exhaustSelf:true}, text:'Heal 5 HP. Exhaust.' },
  heavy:     { name:'Magma Slam', cost:2, type:'attack', rarity:'uncommon', icon:'⬣', fx:{dmg:16}, text:'Deal 16 damage.' },
  barrage:   { name:'Cinder Barrage', cost:2, type:'attack', rarity:'uncommon', icon:'✹', fx:{dmg:3,hits:4}, text:'Deal 3 damage 4 times.' },
  aegis:     { name:'Obsidian Aegis', cost:2, type:'skill', rarity:'uncommon', icon:'◆', fx:{block:14,draw:1}, text:'Gain 14 Block. Draw 1.' },
  surge:     { name:'Power Surge', cost:1, type:'power', rarity:'uncommon', icon:'⚡', fx:{strength:2}, text:'Gain 2 Strength.' },
  thornmail: { name:'Thornmail', cost:1, type:'power', rarity:'uncommon', icon:'✿', fx:{thorns:3}, text:'Gain 3 Thorns.' },
  siphon:    { name:'Soul Siphon', cost:1, type:'attack', rarity:'uncommon', icon:'☽', fx:{dmg:6,heal:3}, text:'Deal 6 damage. Heal 3 HP.' },
  toxin:     { name:'Toxic Bloom', cost:1, type:'skill', rarity:'uncommon', icon:'❀', fx:{poison:5,all:true}, text:'Apply 5 Poison to ALL enemies.' },
  rally:     { name:'Rally', cost:0, type:'skill', rarity:'uncommon', icon:'⚑', fx:{draw:1,energy:1,exhaustSelf:true}, text:'Draw 1. Gain 1 Energy. Exhaust.' },
  execute:   { name:'Executioner', cost:2, type:'attack', rarity:'rare', icon:'♱', fx:{dmg:12,execute:true}, text:'Deal 12 damage. Double if enemy below half HP.' },
  inferno:   { name:'Inferno', cost:3, type:'attack', rarity:'rare', icon:'☄', fx:{dmg:14,all:true}, text:'Deal 14 damage to ALL enemies.' },
  phoenix:   { name:'Phoenix Heart', cost:2, type:'power', rarity:'rare', icon:'♜', fx:{strength:3,heal:6}, text:'Gain 3 Strength. Heal 6 HP.' },
  bulwark:   { name:'Living Bulwark', cost:2, type:'skill', rarity:'rare', icon:'♞', fx:{block:10,thorns:2,draw:1}, text:'Gain 10 Block, 2 Thorns. Draw 1.' },
  storm:     { name:'Ember Storm', cost:2, type:'attack', rarity:'rare', icon:'ϟ', fx:{dmg:5,hits:3,all:true}, text:'Deal 5 damage 3 times to ALL enemies.' },
};
export const STARTER_DECK = ['strike','strike','strike','strike','guard','guard','guard','jab','kindle','insight'];
export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');
export const RELICS = [
  { id:'lantern', name:'Everlit Lantern', icon:'☀', text:'Start each combat with 6 Block.' },
  { id:'emberheart', name:'Ember Heart', icon:'♥', text:'Heal 3 HP after each combat.' },
  { id:'coinpurse', name:'Gilded Purse', icon:'◎', text:'Gain 40% more gold.' },
  { id:'warhorn', name:'War Horn', icon:'⚑', text:'Start each combat with 1 Strength.' },
  { id:'swiftboots', name:'Swift Boots', icon:'≋', text:'Draw 1 extra card on turn 1.' },
  { id:'thorncrown', name:'Thorn Crown', icon:'✿', text:'Start each combat with 2 Thorns.' },
];
