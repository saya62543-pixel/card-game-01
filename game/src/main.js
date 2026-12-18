// Starforge Duel entry point: input, turn flow, screenshot staging.
// Keyboard: 1-8 select a card, Q/W/R choose the lane, E ends the turn.
// Click a hand card to select it, click a glowing lane to play it,
// END TURN (or E) strikes with your board, then Vex answers.
import { newGame, playCard, strikePhase, startTurn, resonance } from './state.js';
import { aiTakeTurn } from './ai.js';
import { drawScene, handCardPos, LANE_X, PLAYER_Y, CARD_W, CARD_H, W, H } from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let g = newGame(seed);

function announce() {
  status.textContent = `${g.lastAction} Your life ${g.player.life}, Vex life ${g.enemy.life}, energy ${g.player.energy}.`;
}

function stageShot(name) {
  // Deterministic staged states so screenshots show the real game mid-duel.
  if (name === 'title') { g.phase = 'title'; return; }
  g.phase = 'play';
  g.turn = 5;
  g.player.life = 14; g.enemy.life = 11;
  g.player.maxEnergy = 5; g.player.energy = 2;
  g.enemy.maxEnergy = 5; g.enemy.energy = 0;
  const pick = (p, id) => {
    const i = p.deck.findIndex(c => c.id === id);
    return i >= 0 ? p.deck.splice(i, 1)[0] : p.hand.pop();
  };
  g.enemy.board = [pick(g.enemy, 'frost-eel'), pick(g.enemy, 'elder-treant'), pick(g.enemy, 'comet-rider')];
  g.player.board = [pick(g.player, 'forge-knight'), pick(g.player, 'pyre-dancer'), null];
  g.enemy.board[0].curHp = 2;
  g.log = ['Vex plays Elder Treant in lane 2.', 'Pyre Dancer draws a card.', 'Ember resonance: +1 ATK!', 'Your move — one lane open.'];
  if (name === 'win') { g.enemy.life = 0; g.phase = 'win'; g.winner = 'player'; }
  if (name === 'loss') { g.player.life = 0; g.phase = 'loss'; g.winner = 'enemy'; }
}
if (params.get('shot')) stageShot(params.get('shot'));

function endTurn() {
  if (g.phase !== 'play') return;
  g.selected = -1;
  strikePhase(g, g.player, g.enemy);
  announce();
  if (g.phase === 'win') { sfx.win(); return; }
  g.phase = 'ai';
  setTimeout(() => {
    startTurn(g, g.enemy);
    aiTakeTurn(g);
    if (g.phase !== 'loss' && g.phase !== 'win') strikePhase(g, g.enemy, g.player);
    announce();
    if (g.phase === 'loss') { sfx.loss(); return; }
    if (g.phase === 'win') { sfx.win(); return; }
    g.turn += 1;
    startTurn(g, g.player);
    g.phase = 'play';
    sfx.turn();
    announce();
  }, 650);
}

function tryPlay(handIndex, lane) {
  const before = resonance(g.player);
  if (playCard(g, g.player, g.enemy, handIndex, lane)) {
    const after = resonance(g.player);
    const resonated = Object.keys(after).some(k => after[k] >= 2 && (before[k] || 0) < 2);
    if (resonated) sfx.resonance(); else sfx.play();
    g.selected = -1;
    announce();
    if (g.phase === 'win') sfx.win();
    return true;
  }
  return false;
}

function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}

canvas.addEventListener('pointerdown', ev => {
  const { x, y } = canvasPos(ev);
  if (g.phase === 'title') {
    if (x > 470 && x < 810 && y > 626 && y < 694) { g.phase = 'play'; sfx.turn(); announce(); }
    return;
  }
  if (g.phase === 'win' || g.phase === 'loss') {
    if (x > 470 && x < 810 && y > 470 && y < 538) { g = newGame(seed + Math.floor(Math.random() * 9999)); g.phase = 'play'; }
    return;
  }
  if (g.phase !== 'play') return;
  if (x > 1036 && x < 1256 && y > 560 && y < 622) { endTurn(); return; }
  // lane click plays the selected card
  if (g.selected >= 0) {
    for (let lane = 0; lane < 3; lane++) {
      if (Math.abs(x - LANE_X[lane]) < CARD_W / 2 + 14 && Math.abs(y - PLAYER_Y) < CARD_H / 2 + 14) {
        tryPlay(g.selected, lane);
        return;
      }
    }
  }
  // hand click selects (topmost card last drawn wins)
  for (let i = g.player.hand.length - 1; i >= 0; i--) {
    const p = handCardPos(g, i);
    if (Math.abs(x - p.x) < 74 && Math.abs(y - p.y) < 98) {
      if (g.player.hand[i].cost > g.player.energy) { g.lastAction = 'Not enough energy for that card.'; announce(); return; }
      g.selected = g.selected === i ? -1 : i;
      sfx.select();
      return;
    }
  }
  g.selected = -1;
});

window.addEventListener('keydown', ev => {
  if (g.phase === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { g.phase = 'play'; return; }
  if (g.phase !== 'play') return;
  if (ev.key === 'e' || ev.key === 'E' || ev.key === 'Enter') endTurn();
  const n = Number(ev.key);
  if (n >= 1 && n <= g.player.hand.length) {
    if (g.player.hand[n - 1].cost <= g.player.energy) { g.selected = n - 1; sfx.select(); }
  }
  if (g.selected >= 0 && ['q', 'w', 'r'].includes(ev.key.toLowerCase())) {
    tryPlay(g.selected, 'qwr'.indexOf(ev.key.toLowerCase()));
  }
});

function frame(t) {
  drawScene(ctx, g, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();
