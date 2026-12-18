// Canvas rendering: a lantern-lit forge table under a starfield.
// Cards are drawn big with cost, attack, health and suit shape readable
// at thumbnail size; the cover screenshot is the mid-duel table.
import { SUITS } from './cards.js';
import { effectiveAtk, resonance } from './state.js';

export const W = 1280, H = 720;
export const LANE_X = [430, 640, 850];
export const ENEMY_Y = 218, PLAYER_Y = 448;
export const CARD_W = 148, CARD_H = 196;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function starfield(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0b1026'); grad.addColorStop(0.55, '#17204a'); grad.addColorStop(1, '#241436');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 140; i++) {
    const x = (i * 173.3) % W, y = (i * 97.7) % H;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + i));
    ctx.fillStyle = `rgba(255,244,200,${0.25 * tw})`;
    ctx.beginPath(); ctx.arc(x, y, i % 7 === 0 ? 2.2 : 1.2, 0, 7); ctx.fill();
  }
  // the forge table
  const table = ctx.createRadialGradient(640, 360, 80, 640, 360, 620);
  table.addColorStop(0, 'rgba(255,170,80,0.20)'); table.addColorStop(0.6, 'rgba(90,60,160,0.16)'); table.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = table; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,210,130,0.35)'; ctx.lineWidth = 3;
  rr(ctx, 300, 96, 680, 528, 36); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,210,130,0.14)';
  for (const x of LANE_X) { rr(ctx, x - 86, 108, 172, 504, 24); ctx.stroke(); }
}

function suitShape(ctx, suit, x, y, size, color) {
  ctx.fillStyle = color; ctx.strokeStyle = color;
  ctx.beginPath();
  if (suit.shape === 'triangle') { ctx.moveTo(x, y - size); ctx.lineTo(x + size, y + size); ctx.lineTo(x - size, y + size); ctx.closePath(); ctx.fill(); }
  else if (suit.shape === 'drop') { ctx.arc(x, y, size * 0.85, 0, 7); ctx.fill(); }
  else if (suit.shape === 'leaf') { ctx.moveTo(x, y - size); ctx.lineTo(x + size, y); ctx.lineTo(x, y + size); ctx.lineTo(x - size, y); ctx.closePath(); ctx.fill(); }
  else { // star
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? size * 0.45 : size, a = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  }
}

export function drawCard(ctx, card, x, y, opts = {}) {
  const suit = SUITS[card.suit];
  const w = CARD_W * (opts.scale || 1), h = CARD_H * (opts.scale || 1);
  ctx.save();
  ctx.translate(x, y);
  if (opts.tilt) ctx.rotate(opts.tilt);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
  const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  body.addColorStop(0, '#fff8ea'); body.addColorStop(1, '#f3dfba');
  ctx.fillStyle = body; rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 6 : 4;
  ctx.strokeStyle = opts.selected ? '#ffe45e' : suit.dark;
  rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.stroke();
  // art window
  const art = ctx.createLinearGradient(0, -h / 2 + 34, 0, 6);
  art.addColorStop(0, suit.color); art.addColorStop(1, suit.dark);
  ctx.fillStyle = art; rr(ctx, -w / 2 + 10, -h / 2 + 36, w - 20, 74, 10); ctx.fill();
  suitShape(ctx, suit, 0, -h / 2 + 73, 26, 'rgba(255,255,255,0.92)');
  suitShape(ctx, suit, -34, -h / 2 + 58, 11, 'rgba(255,255,255,0.45)');
  suitShape(ctx, suit, 36, -h / 2 + 90, 13, 'rgba(255,255,255,0.35)');
  // name + suit
  ctx.fillStyle = '#2a1c10'; ctx.textAlign = 'center';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(card.name, 0, -h / 2 + 26, w - 44);
  ctx.font = 'bold 12px Georgia, serif'; ctx.fillStyle = suit.dark;
  ctx.fillText(suit.name.toUpperCase(), 0, 26);
  // rules text, wrapped
  ctx.font = '13px Georgia, serif'; ctx.fillStyle = '#4a3826';
  const words = card.text.split(' '); let line = '', ly = 46;
  for (const word of words) {
    if (ctx.measureText(line + word).width > w - 26) { ctx.fillText(line.trim(), 0, ly); ly += 16; line = ''; }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), 0, ly);
  // cost gem (top-left), attack (bottom-left), health (bottom-right)
  const gem = (gx, gy, val, fill) => {
    ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(gx, gy, 19, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#fff8ea'; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(val), gx, gy + 7);
  };
  gem(-w / 2 + 4, -h / 2 + 4, card.cost, '#3157c9');
  gem(-w / 2 + 4, h / 2 - 4, opts.atk ?? card.atk, '#c0392b');
  gem(w / 2 - 4, h / 2 - 4, card.curHp, card.curHp < card.hp ? '#e67e22' : '#27713c');
  if (card.frozen) {
    ctx.fillStyle = 'rgba(140,220,255,0.45)'; rr(ctx, -w / 2, -h / 2, w, h, 16); ctx.fill();
    ctx.fillStyle = '#eaf9ff'; ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('❄ FROZEN', 0, 0);
  }
  ctx.restore();
}

function drawCardBack(ctx, x, y, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(0, -CARD_H / 2, 0, CARD_H / 2);
  g.addColorStop(0, '#3b2a6e'); g.addColorStop(1, '#1c1440');
  ctx.fillStyle = g; rr(ctx, -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 16); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 4; ctx.strokeStyle = '#c9a84c'; rr(ctx, -CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 16); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,168,76,0.6)'; rr(ctx, -CARD_W / 2 + 12, -CARD_H / 2 + 12, CARD_W - 24, CARD_H - 24, 12); ctx.stroke();
  suitShape(ctx, SUITS.star, 0, 0, 34, '#ffd94d');
  ctx.restore();
}

function heroPanel(ctx, p, x, y, isPlayer, counts) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,14,38,0.78)'; rr(ctx, x, y, 252, 128, 18); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = isPlayer ? '#7ed957' : '#ff7a45'; rr(ctx, x, y, 252, 128, 18); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3d6'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(p.hero, x + 16, y + 32, 222);
  ctx.font = 'bold 30px Georgia, serif'; ctx.fillStyle = p.life <= 6 ? '#ff6b6b' : '#ff9d9d';
  ctx.fillText(`♥ ${p.life}`, x + 16, y + 72);
  ctx.font = 'bold 19px Georgia, serif'; ctx.fillStyle = '#8fc7ff';
  ctx.fillText(`◆ ${p.energy}/${p.maxEnergy}`, x + 118, y + 72);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#cfd6ff';
  ctx.fillText(`Deck ${p.deck.length} · Hand ${p.hand.length}`, x + 16, y + 100);
  // resonance pips
  let px = x + 160;
  for (const [key, suit] of Object.entries(SUITS)) {
    if ((counts[key] || 0) >= 2) { suitShape(ctx, suit, px, y + 94, 10, suit.color); px += 26; }
  }
  ctx.restore();
}

export function handCardPos(g, i) {
  const n = g.player.hand.length;
  const spread = Math.min(118, 760 / Math.max(1, n));
  const x = 640 + (i - (n - 1) / 2) * spread;
  const y = g.selected === i ? 596 : 622;
  const tilt = (i - (n - 1) / 2) * 0.045;
  return { x, y, tilt };
}

export function drawScene(ctx, g, t) {
  ctx.save();
  if (g.shake > 0) { ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake); g.shake *= 0.85; if (g.shake < 0.4) g.shake = 0; }
  starfield(ctx, t);

  if (g.phase === 'title') { drawTitle(ctx, g, t); ctx.restore(); return; }

  // enemy hand (backs) across the top
  const en = g.enemy.hand.length;
  for (let i = 0; i < en; i++) {
    const x = 640 + (i - (en - 1) / 2) * 86;
    ctx.save(); ctx.translate(x, 34); ctx.scale(0.52, 0.52); ctx.translate(-x, -34);
    drawCardBack(ctx, x, 34, (i - (en - 1) / 2) * 0.05);
    ctx.restore();
  }

  heroPanel(ctx, g.enemy, 24, 96, false, resonance(g.enemy));
  heroPanel(ctx, g.player, 24, 470, true, resonance(g.player));

  // turn banner
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,14,38,0.75)'; rr(ctx, 1004, 96, 252, 64, 16); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Turn ${g.turn}`, 1130, 124);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#cfd6ff';
  ctx.fillText(g.phase === 'ai' ? 'Vex is thinking…' : 'Your move', 1130, 148);

  // log
  ctx.textAlign = 'left'; ctx.font = '15px Georgia, serif';
  g.log.slice(-4).forEach((line, i) => {
    ctx.fillStyle = `rgba(230,235,255,${0.45 + i * 0.18})`;
    ctx.fillText(line, 1012, 196 + i * 22, 248);
  });

  // lane slots + board cards
  for (let lane = 0; lane < 3; lane++) {
    for (const [p, y] of [[g.enemy, ENEMY_Y], [g.player, PLAYER_Y]]) {
      const card = p.board[lane];
      if (card) {
        const bob = Math.sin(t / 600 + lane * 2 + (p === g.player ? 1 : 0)) * 3;
        drawCard(ctx, card, LANE_X[lane], y + bob, { atk: effectiveAtk(p, card) });
      } else {
        ctx.save();
        ctx.strokeStyle = g.selected >= 0 && p === g.player ? 'rgba(255,228,94,0.9)' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = g.selected >= 0 && p === g.player ? 4 : 2;
        ctx.setLineDash([8, 7]);
        rr(ctx, LANE_X[lane] - CARD_W / 2, y - CARD_H / 2, CARD_W, CARD_H, 16); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
        ctx.fillText(g.selected >= 0 && p === g.player ? 'PLAY HERE' : `LANE ${lane + 1}`, LANE_X[lane], y + 5);
        ctx.restore();
      }
    }
    // versus marker between lanes
    ctx.fillStyle = 'rgba(255,217,77,0.85)'; ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('⚔', LANE_X[lane], 340);
  }

  // player hand
  g.player.hand.forEach((card, i) => {
    const { x, y, tilt } = handCardPos(g, i);
    const affordable = card.cost <= g.player.energy;
    ctx.save();
    if (!affordable) ctx.globalAlpha = 0.55;
    drawCard(ctx, card, x, y, { tilt: g.selected === i ? 0 : tilt, selected: g.selected === i, scale: g.selected === i ? 1.06 : 0.94 });
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x, 712);
  });

  // end turn button
  ctx.fillStyle = g.phase === 'play' ? '#27713c' : '#3a4266';
  rr(ctx, 1036, 560, 220, 62, 16); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffe9b0'; rr(ctx, 1036, 560, 220, 62, 16); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 24px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('END TURN ⏎', 1146, 600);

  ctx.fillStyle = 'rgba(230,235,255,0.75)'; ctx.font = '14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Click a card, then a lane', 24, 640);
  ctx.fillText('Keys 1-8 select · Q/W/R lane · E ends turn', 24, 664);

  drawFx(ctx, g);
  if (g.phase === 'win' || g.phase === 'loss') drawEnd(ctx, g, t);
  ctx.restore();
}

function drawFx(ctx, g) {
  for (const fx of g.fx) {
    fx.t += 0.03;
    const y = fx.side === 'player' ? PLAYER_Y : ENEMY_Y;
    const x = fx.lane !== undefined ? LANE_X[fx.lane] : 150;
    if (fx.kind === 'hit' || fx.kind === 'heroHit') {
      ctx.fillStyle = `rgba(255,90,60,${Math.max(0, 1 - fx.t)})`;
      ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(`-${fx.amount}`, fx.kind === 'heroHit' ? 90 : x, (fx.kind === 'heroHit' ? (fx.side === 'player' ? 540 : 170) : y) - fx.t * 60);
    } else if (fx.kind === 'death') {
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2, r = fx.t * 90;
        ctx.fillStyle = `rgba(255,217,77,${Math.max(0, 1 - fx.t)})`;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 4, 0, 7); ctx.fill();
      }
    } else if (fx.kind === 'play') {
      ctx.strokeStyle = `rgba(255,228,94,${Math.max(0, 0.9 - fx.t)})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, 40 + fx.t * 90, 0, 7); ctx.stroke();
    }
  }
  g.fx = g.fx.filter(fx => fx.t < 1.1);
}

function drawTitle(ctx, g, t) {
  ctx.textAlign = 'center';
  // fanned showcase cards behind the title
  const showcase = [g.player.hand[0], g.enemy.hand[0], g.player.hand[1], g.enemy.hand[1], g.player.hand[2]].filter(Boolean);
  showcase.forEach((card, i) => {
    const x = 640 + (i - 2) * 190, y = 470 + Math.abs(i - 2) * 26 + Math.sin(t / 700 + i) * 5;
    drawCard(ctx, card, x, y, { tilt: (i - 2) * 0.14, scale: 1.05 });
  });
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 92px Georgia, serif';
  ctx.shadowColor = 'rgba(255,160,40,0.8)'; ctx.shadowBlur = 34;
  ctx.fillText('STARFORGE DUEL', 640, 168);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3d6'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('Ember ▲ · Tide ● · Grove ◆ · Star ★ — forge a resonance, break the Eclipse Herald', 640, 216);
  ctx.font = '20px Georgia, serif'; ctx.fillStyle = '#cfd6ff';
  ctx.fillText('Play cards into 3 lanes. They strike the card opposite — or the hero behind it.', 640, 258);
  ctx.fillText('Two cards of one suit resonate for +1 ATK. First hero to 0 life falls.', 640, 288);
  const pulse = 1 + Math.sin(t / 350) * 0.03;
  ctx.save(); ctx.translate(640, 660); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#c0392b'; rr(ctx, -170, -34, 340, 68, 18); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; rr(ctx, -170, -34, 340, 68, 18); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('⚔  START DUEL', 0, 11);
  ctx.restore();
}

function drawEnd(ctx, g, t) {
  ctx.fillStyle = g.phase === 'win' ? 'rgba(20,60,30,0.72)' : 'rgba(60,14,20,0.74)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  if (g.phase === 'win') {
    for (let i = 0; i < 60; i++) {
      const x = (i * 211.3 + t / 6) % W, y = ((i * 137.9 + t / 3) % H);
      ctx.fillStyle = ['#ffd94d', '#ff7a45', '#39c2d7', '#7ed957'][i % 4];
      ctx.save(); ctx.translate(x, y); ctx.rotate(t / 400 + i); ctx.fillRect(-6, -3, 12, 6); ctx.restore();
    }
  }
  ctx.fillStyle = g.phase === 'win' ? '#ffd94d' : '#ff9d9d';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24;
  ctx.fillText(g.phase === 'win' ? '★ VICTORY ★' : 'THE ECLIPSE FALLS', 640, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff3d6'; ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText(g.phase === 'win'
    ? `Vex, Eclipse Herald, shatters into stardust on turn ${g.turn}. The forge is yours, Kaia.`
    : `Kaia's lantern gutters out on turn ${g.turn}. Vex keeps the Starforge — this time.`, 640, 356);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#fff';
  ctx.fillText(`Final life — You ♥ ${Math.max(0, g.player.life)}   ·   Vex ♥ ${Math.max(0, g.enemy.life)}`, 640, 412);
  ctx.fillStyle = '#27713c'; rr(ctx, 470, 470, 340, 68, 18); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#ffd94d'; rr(ctx, 470, 470, 340, 68, 18); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText('↻  DUEL AGAIN', 640, 513);
}
