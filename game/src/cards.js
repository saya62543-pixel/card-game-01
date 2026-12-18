// The four suits of Starforge Duel. Each suit is told apart by colour AND shape,
// so a card reads at thumbnail size and for colour-blind players too.
export const SUITS = {
  ember: { name: 'Ember', color: '#ff7a45', dark: '#8a2f16', shape: 'triangle', icon: '▲' },
  tide:  { name: 'Tide',  color: '#39c2d7', dark: '#14586b', shape: 'drop',     icon: '●' },
  grove: { name: 'Grove', color: '#7ed957', dark: '#2c621e', shape: 'leaf',     icon: '◆' },
  star:  { name: 'Star',  color: '#ffd94d', dark: '#8a6a12', shape: 'star',     icon: '★' },
};

// cost = energy to play, atk = damage it deals when it strikes,
// hp = health, text = its special rule. 24 original cards, 6 per suit.
export const CARD_POOL = [
  // Ember — aggression: bonus damage, glass cannons
  { id: 'cinder-imp',    name: 'Cinder Imp',    suit: 'ember', cost: 1, atk: 2, hp: 1, text: 'Strikes first.' },
  { id: 'ash-runner',    name: 'Ash Runner',    suit: 'ember', cost: 2, atk: 3, hp: 2, text: '+1 ATK vs a full lane.' },
  { id: 'forge-knight',  name: 'Forge Knight',  suit: 'ember', cost: 3, atk: 3, hp: 4, text: 'Shield: first hit -2.' },
  { id: 'magma-hound',   name: 'Magma Hound',   suit: 'ember', cost: 3, atk: 4, hp: 3, text: 'Splash 1 to neighbours.' },
  { id: 'pyre-dancer',   name: 'Pyre Dancer',   suit: 'ember', cost: 4, atk: 5, hp: 3, text: 'Draw 1 when played.' },
  { id: 'sunforge-giant',name: 'Sunforge Giant',suit: 'ember', cost: 6, atk: 7, hp: 7, text: 'Burns the enemy hero for 2.' },
  // Tide — control: healing, freezing, card draw
  { id: 'mist-sprite',   name: 'Mist Sprite',   suit: 'tide', cost: 1, atk: 1, hp: 2, text: 'Heal your hero 1.' },
  { id: 'reef-guard',    name: 'Reef Guard',    suit: 'tide', cost: 2, atk: 1, hp: 5, text: 'Guard: must be attacked.' },
  { id: 'tide-oracle',   name: 'Tide Oracle',   suit: 'tide', cost: 3, atk: 2, hp: 3, text: 'Draw 2 cards.' },
  { id: 'frost-eel',     name: 'Frost Eel',     suit: 'tide', cost: 3, atk: 3, hp: 3, text: 'Freezes its lane rival.' },
  { id: 'wave-caller',   name: 'Wave Caller',   suit: 'tide', cost: 4, atk: 4, hp: 4, text: 'Heal all your cards 2.' },
  { id: 'abyss-leviathan',name:'Abyss Leviathan',suit:'tide', cost: 6, atk: 6, hp: 8, text: 'Returns a rival card to hand.' },
  // Grove — growth: buffs that snowball
  { id: 'seedling',      name: 'Seedling',      suit: 'grove', cost: 1, atk: 1, hp: 1, text: 'Grows +1/+1 each turn.' },
  { id: 'thorn-fox',     name: 'Thorn Fox',     suit: 'grove', cost: 2, atk: 2, hp: 3, text: 'Thorns: attacker takes 1.' },
  { id: 'moss-golem',    name: 'Moss Golem',    suit: 'grove', cost: 3, atk: 2, hp: 6, text: 'Regenerates 1 each turn.' },
  { id: 'bloom-druid',   name: 'Bloom Druid',   suit: 'grove', cost: 4, atk: 3, hp: 4, text: 'Your other cards +1 ATK.' },
  { id: 'elder-treant',  name: 'Elder Treant',  suit: 'grove', cost: 5, atk: 5, hp: 7, text: 'Guard. Thorns 2.' },
  { id: 'worldroot',     name: 'Worldroot',     suit: 'grove', cost: 7, atk: 8, hp: 9, text: 'Your board +2/+2.' },
  // Star — tricks: energy, copying, big finishers
  { id: 'spark-mote',    name: 'Spark Mote',    suit: 'star', cost: 0, atk: 1, hp: 1, text: 'Gain 1 energy.' },
  { id: 'comet-rider',   name: 'Comet Rider',   suit: 'star', cost: 2, atk: 3, hp: 2, text: 'Can strike the hero directly.' },
  { id: 'mirror-sage',   name: 'Mirror Sage',   suit: 'star', cost: 3, atk: 2, hp: 4, text: 'Copies the rival opposite.' },
  { id: 'nova-archer',   name: 'Nova Archer',   suit: 'star', cost: 4, atk: 4, hp: 3, text: 'Pings any card for 2.' },
  { id: 'eclipse-witch', name: 'Eclipse Witch', suit: 'star', cost: 5, atk: 5, hp: 5, text: 'Silences the enemy board.' },
  { id: 'astral-dragon', name: 'Astral Dragon', suit: 'star', cost: 7, atk: 9, hp: 8, text: 'Strikes twice.' },
];

export function buildDeck(rng) {
  const deck = [];
  for (const card of CARD_POOL) deck.push({ ...card }, { ...card });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.map((c, i) => ({ ...c, uid: `${c.id}-${i}`, curHp: c.hp, frozen: false, shieldUsed: false }));
}
