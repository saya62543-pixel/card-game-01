// Vex, the Eclipse Herald: a readable opponent. It plays its most expensive
// affordable card into the lane where it trades best, prefers completing a
// suit resonance, and saves a finisher when the player is nearly dead —
// so you can read its hand from its energy and counter the lane it wants.
import { canPlay, playCard, resonance } from './state.js';

function laneScore(g, card, lane) {
  const foeCard = g.player.board[lane];
  let score = card.atk * 2 + card.hp;
  if (foeCard) {
    if (card.atk >= foeCard.curHp) score += 6;          // kills what it faces
    if (foeCard.atk >= card.hp) score -= 4;             // dies for free
    score += Math.min(card.atk, foeCard.curHp);         // value of the trade
  } else {
    score += card.atk * 1.5;                            // open lane = hero damage
  }
  const counts = resonance(g.enemy);
  if (counts[card.suit] === 1) score += 5;              // completes resonance
  if (counts[card.suit] >= 2) score += 2;
  if (card.cost === g.enemy.energy) score += 1;         // spends energy cleanly
  return score;
}

export function aiTakeTurn(g) {
  let guard = 0;
  while (guard++ < 6) {
    let best = null;
    for (let h = 0; h < g.enemy.hand.length; h++) {
      for (let lane = 0; lane < 3; lane++) {
        if (!canPlay(g.enemy, h, lane)) continue;
        const card = g.enemy.hand[h];
        // Hold the dragon back unless it can finish or the board is empty.
        if (card.id === 'astral-dragon' && g.player.life > 9 && g.enemy.board.some(c => c)) continue;
        const score = laneScore(g, card, lane);
        if (!best || score > best.score) best = { h, lane, score };
      }
    }
    if (!best) break;
    if (!playCard(g, g.enemy, g.player, best.h, best.lane)) break;
    if (g.phase === 'win' || g.phase === 'loss') return;
  }
}
