// Game state and rules for Starforge Duel.
// Three lanes. Each turn: energy refills and grows by 1 (max 8), draw a card,
// play cards from hand into empty lanes, then every card on your board strikes
// the card opposite it — or the enemy hero if that lane is empty.
// Resonance: two or more of your board cards sharing a suit each gain +1 ATK,
// so a hand can be built around a suit or spread for answers.
import { buildDeck } from './cards.js';

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newGame(seed = 1) {
  const rng = makeRng(seed);
  const mk = (name, hero) => ({
    name, hero, life: 20, energy: 0, maxEnergy: 0,
    deck: buildDeck(rng), hand: [], board: [null, null, null],
  });
  const g = {
    rng, turn: 1, phase: 'title', // title | play | ai | win | loss
    player: mk('You', 'Kaia, Lantern Keeper'),
    enemy: mk('Rival', 'Vex, Eclipse Herald'),
    selected: -1, log: ['Welcome to the Starforge.'], fx: [], shake: 0,
    winner: null, lastAction: '',
  };
  for (let i = 0; i < 5; i++) { draw(g.player); draw(g.enemy); }
  startTurn(g, g.player);
  return g;
}

export function draw(p) {
  if (p.deck.length && p.hand.length < 8) p.hand.push(p.deck.pop());
}

export function startTurn(g, p) {
  p.maxEnergy = Math.min(8, p.maxEnergy + 1);
  p.energy = p.maxEnergy;
  draw(p);
  for (const c of p.board) {
    if (!c) continue;
    if (c.id === 'seedling') { c.atk += 1; c.curHp += 1; c.hp += 1; }
    if (c.id === 'moss-golem') c.curHp = Math.min(c.hp, c.curHp + 1);
  }
}

export function resonance(p) {
  const counts = {};
  for (const c of p.board) if (c) counts[c.suit] = (counts[c.suit] || 0) + 1;
  return counts;
}

export function effectiveAtk(p, card) {
  let atk = card.atk;
  if (resonance(p)[card.suit] >= 2) atk += 1; // resonance bonus
  if (p.board.some(c => c && c.id === 'bloom-druid' && c !== card)) atk += 1;
  return atk;
}

export function canPlay(p, handIndex, lane) {
  const c = p.hand[handIndex];
  return !!c && !p.board[lane] && p.energy >= c.cost;
}

export function playCard(g, p, foe, handIndex, lane) {
  if (!canPlay(p, handIndex, lane)) return false;
  const [card] = p.hand.splice(handIndex, 1);
  p.energy -= card.cost;
  p.board[lane] = card;
  g.fx.push({ kind: 'play', lane, side: p === g.player ? 'player' : 'enemy', t: 0, card });
  applyOnPlay(g, p, foe, card, lane);
  log(g, `${p.name} plays ${card.name} (${card.cost}◆) in lane ${lane + 1}.`);
  checkEnd(g);
  return true;
}

function applyOnPlay(g, p, foe, card, lane) {
  switch (card.id) {
    case 'spark-mote': p.energy += 1; break;
    case 'mist-sprite': p.life = Math.min(20, p.life + 1); break;
    case 'pyre-dancer': draw(p); break;
    case 'tide-oracle': draw(p); draw(p); break;
    case 'sunforge-giant': foe.life -= 2; g.fx.push({ kind: 'heroHit', side: foe === g.player ? 'player' : 'enemy', t: 0, amount: 2 }); break;
    case 'frost-eel': if (foe.board[lane]) foe.board[lane].frozen = true; break;
    case 'wave-caller': for (const c of p.board) if (c) c.curHp = Math.min(c.hp, c.curHp + 2); break;
    case 'worldroot': for (const c of p.board) if (c && c !== card) { c.atk += 2; c.hp += 2; c.curHp += 2; } break;
    case 'mirror-sage': {
      const opp = foe.board[lane];
      if (opp) { card.atk = Math.max(card.atk, opp.atk); card.hp = Math.max(card.hp, opp.hp); card.curHp = card.hp; }
      break;
    }
    case 'nova-archer': {
      const targets = foe.board.map((c, i) => [c, i]).filter(([c]) => c);
      if (targets.length) { const [t, i] = targets.sort((a, b) => a[0].curHp - b[0].curHp)[0]; damageCard(g, foe, i, 2); }
      break;
    }
    case 'abyss-leviathan': {
      const idx = foe.board.findIndex(c => c);
      if (idx >= 0 && foe.hand.length < 8) { foe.hand.push(foe.board[idx]); foe.board[idx] = null; }
      break;
    }
    case 'eclipse-witch': for (const c of foe.board) if (c) c.frozen = true; break;
  }
}

export function damageCard(g, owner, lane, amount) {
  const c = owner.board[lane];
  if (!c) return;
  let dmg = amount;
  if (c.id === 'forge-knight' && !c.shieldUsed) { dmg = Math.max(0, dmg - 2); c.shieldUsed = true; }
  c.curHp -= dmg;
  g.fx.push({ kind: 'hit', lane, side: owner === g.player ? 'player' : 'enemy', t: 0, amount: dmg });
  if (c.curHp <= 0) {
    owner.board[lane] = null;
    g.fx.push({ kind: 'death', lane, side: owner === g.player ? 'player' : 'enemy', t: 0, card: c });
    log(g, `${c.name} shatters into stardust.`);
  }
}

// Every card on p's board strikes once. Guards pull attacks to their lane.
export function strikePhase(g, p, foe) {
  for (let lane = 0; lane < 3; lane++) {
    const card = p.board[lane];
    if (!card) continue;
    if (card.frozen) { card.frozen = false; log(g, `${card.name} is frozen and cannot strike.`); continue; }
    const strikes = card.id === 'astral-dragon' ? 2 : 1;
    for (let s = 0; s < strikes; s++) {
      if (!p.board[lane]) break;
      let targetLane = lane;
      const guardLane = foe.board.findIndex(c => c && (c.id === 'reef-guard' || c.id === 'elder-treant'));
      if (guardLane >= 0 && card.id !== 'comet-rider') targetLane = guardLane;
      let atk = effectiveAtk(p, card);
      if (card.id === 'ash-runner' && foe.board.every(c => c)) atk += 1;
      const target = foe.board[targetLane];
      if (target && card.id !== 'comet-rider') {
        damageCard(g, foe, targetLane, atk);
        if (card.id === 'magma-hound') {
          if (targetLane > 0) damageCard(g, foe, targetLane - 1, 1);
          if (targetLane < 2) damageCard(g, foe, targetLane + 1, 1);
        }
        const thorns = target.id === 'elder-treant' ? 2 : target.id === 'thorn-fox' ? 1 : 0;
        if (thorns) damageCard(g, p, lane, thorns);
      } else {
        foe.life -= atk;
        g.shake = 6;
        g.fx.push({ kind: 'heroHit', side: foe === g.player ? 'player' : 'enemy', t: 0, amount: atk });
        log(g, `${card.name} strikes ${foe.hero} for ${atk}!`);
      }
      if (checkEnd(g)) return;
    }
  }
}

export function checkEnd(g) {
  if (g.enemy.life <= 0) { g.phase = 'win'; g.winner = 'player'; return true; }
  if (g.player.life <= 0) { g.phase = 'loss'; g.winner = 'enemy'; return true; }
  return false;
}

export function log(g, msg) {
  g.log.push(msg);
  if (g.log.length > 6) g.log.shift();
  g.lastAction = msg;
}
