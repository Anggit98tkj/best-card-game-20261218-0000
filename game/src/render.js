// Drawing Ember & Tide: title screen, duel table, cards and end screens.
// Everything is DOM and inline SVG shapes, no images and no network.
import { RANK_NOTES, SUITS, suitById } from './cards.js';

const SHAPE_PATHS = {
  flame: 'M50 4 C58 26 82 38 82 64 C82 84 68 96 50 96 C32 96 18 84 18 64 C18 48 30 38 38 26 C40 36 46 40 50 40 C46 28 46 16 50 4 Z',
  leaf: 'M86 12 C50 14 20 34 16 78 C15 86 18 90 26 88 C66 80 86 52 86 12 Z M24 84 C38 58 56 40 80 24 C58 44 40 62 30 86 Z',
  star: 'M50 2 L61 36 L97 36 L68 58 L79 94 L50 72 L21 94 L32 58 L3 36 L39 36 Z',
  drop: 'M50 3 C50 3 16 44 16 66 C16 84 31 97 50 97 C69 97 84 84 84 66 C84 44 50 3 50 3 Z',
};

export function suitShape(suitId, className = 'shape') {
  const suit = suitById(suitId);
  return `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true"><path d="${SHAPE_PATHS[suit.shape]}" fill="currentColor"/></svg>`;
}

function cardHtml(card, options = {}) {
  const suit = suitById(card.suit);
  const note = RANK_NOTES[card.value] ?? '';
  const badge = options.effective && options.effective !== card.value
    ? `<span class="eff">= ${options.effective}</span>` : '';
  const current = options.current ? ' current' : '';
  const selected = options.selected ? ' selected' : '';
  const size = options.size ?? '';
  const tag = options.button ? 'button' : 'div';
  const data = options.index !== undefined ? ` data-index="${options.index}"` : '';
  return `<${tag} class="card ${size}${current}${selected}" style="--suit:${suit.colour};--deep:${suit.deep}"${data}
    aria-label="${card.value} of ${suit.name}">
    <span class="corner"><b>${card.value}</b>${suitShape(card.suit, 'shape tiny')}</span>
    <span class="pip">${suitShape(card.suit)}</span>
    <span class="suit-name">${suit.name}</span>
    ${note ? `<span class="note">${note}</span>` : ''}
    ${badge}
  </${tag}>`;
}

function lifeBar(label, life, shield, tricks, tone) {
  const pct = Math.max(0, Math.min(100, (life / 24) * 100));
  return `<div class="fighter ${tone}">
    <div class="fighter-head"><span class="avatar">${label[0]}</span>
      <div><b>${label}</b><small>${tricks} tricks won${shield ? ` · shield ${shield}` : ''}</small></div>
      <span class="life-num">${life}<small> life</small></span></div>
    <div class="life-track"><div class="life-fill" style="width:${pct}%"></div></div>
  </div>`;
}

function titleHtml() {
  const fan = [
    { suit: 'ember', value: 9 }, { suit: 'tide', value: 7 },
    { suit: 'grove', value: 8 }, { suit: 'star', value: 6 },
  ].map((card, i) => `<div class="fan-card f${i}">${cardHtml(card, { size: 'big' })}</div>`).join('');
  const cycle = SUITS.map((suit) =>
    `<span class="cycle-chip" style="--suit:${suit.colour}">${suitShape(suit.id, 'shape tiny')} ${suit.name} ${suit.verb} ${suitById(suit.beats).name}</span>`).join('');
  return `<section class="title-screen">
    <div class="title-copy">
      <p class="kicker">AN OPEN-HAND CARD DUEL</p>
      <h1>EMBER<br><span>&amp; TIDE</span></h1>
      <p class="lede">You see every card Mira holds, and she tells you her intent.
        Out-read her, ride the glowing current, and burn her 24 life to zero.</p>
      <div class="cycle">${cycle}</div>
      <button class="primary" data-action="start">Start the duel</button>
      <p class="keys">Click a card, then Play · Keys 1-5 pick · Enter plays · S swaps</p>
    </div>
    <div class="fan">${fan}</div>
  </section>`;
}

function clashHtml(state, handlers) {
  const current = suitById(state.currentSuit);
  const last = state.lastTrick;
  const centre = last
    ? `<div class="clash-cards">${cardHtml(last.playerCard, { size: 'mini' })}
         <span class="vs">${last.playerPower} : ${last.opponentPower}</span>
         ${cardHtml(last.opponentCard, { size: 'mini' })}</div>`
    : `<div class="clash-empty">Your card&nbsp;·&nbsp;vs&nbsp;·&nbsp;Mira's card</div>`;
  const momentum = state.momentum >= 2 ? 'Momentum: you +2'
    : state.momentum <= -2 ? 'Momentum: Mira +2'
    : state.momentum === 1 ? 'Win again for Momentum +2'
    : state.momentum === -1 ? 'Mira is one win from Momentum' : 'Momentum: none yet';
  return `<section class="clash">
    <div class="current-chip" style="--suit:${current.colour}">
      ${suitShape(current.id, 'shape mid')}
      <div><small>ROUND ${state.round} · CURRENT</small><b>${current.name} +3</b></div>
    </div>
    <div class="clash-centre">${centre}<p class="message">${state.message}</p>
      <div class="cycle-row">${SUITS.map((suit) =>
        `<span style="--suit:${suit.colour}">${suitShape(suit.id, 'shape tiny')} ${suit.name} ${suit.verb} ${suitById(suit.beats).name} +2</span>`).join('')}</div>
    </div>
    <div class="side-stats">
      <span class="deck-pile" aria-hidden="true"></span>
      <div><b>${state.deck.length}</b><small>cards in deck</small></div>
      <div><b>${state.swapsLeft}</b><small>swaps left</small></div>
      <div class="momentum">${momentum}</div>
    </div>
  </section>`;
}

function endOverlay(state) {
  if (state.screen !== 'win' && state.screen !== 'loss') return '';
  const won = state.screen === 'win';
  const confetti = won
    ? Array.from({ length: 42 }, (_, i) => {
        const suit = SUITS[i % SUITS.length];
        const left = (i * 37) % 100;
        const delay = -((i * 13) % 30) / 10;
        return `<span class="confetti" style="left:${left}%;--suit:${suit.colour};animation-delay:${delay}s">${suitShape(suit.id, 'shape tiny')}</span>`;
      }).join('')
    : '';
  return `<section class="end-screen ${won ? 'won' : 'lost'}">${confetti}
    <p class="kicker">${won ? 'THE CURRENT CARRIES YOU HOME' : 'THE TIDE TAKES THIS ONE'}</p>
    <h2>${won ? 'VICTORY' : 'DEFEAT'}</h2>
    <p class="end-line">${won
      ? `Mira's last ember gutters out. You stand with ${state.playerLife} life to spare.`
      : `Mira reads your final card perfectly. Her ${state.opponentLife} life remains.`}</p>
    <div class="end-stats">
      <span><b>${state.round}</b><small>rounds</small></span>
      <span><b>${state.playerTricks} - ${state.opponentTricks}</b><small>tricks</small></span>
      <span><b>${state.playerLife} - ${state.opponentLife}</b><small>final life</small></span>
    </div>
    <button class="primary" data-action="start">Duel again</button>
    <p class="keys">Press Enter for a rematch</p>
  </section>`;
}

export function renderGame(state, handlers) {
  const intent = handlers.intent();
  const opponentCards = state.opponentHand.map((card) =>
    cardHtml(card, {
      size: 'small',
      current: card.suit === state.currentSuit,
      effective: handlers.effective(card, 'opponent'),
    })).join('');
  const playerCards = state.playerHand.map((card, index) =>
    cardHtml(card, {
      button: true,
      index,
      selected: index === state.selected,
      current: card.suit === state.currentSuit,
      effective: handlers.effective(card, 'player'),
    })).join('');
  document.querySelector('#stage').innerHTML = `
    <section class="table">
      <div class="row opponent-row">
        ${lifeBar('Mira, Tide-Reader', state.opponentLife, state.opponentShield, state.opponentTricks, 'foe')}
        <div class="hand opponent-hand">${opponentCards}</div>
        <aside class="intent"><b>${intent.label}</b><p>${intent.hint}</p></aside>
      </div>
      ${clashHtml(state, handlers)}
      <div class="row player-row">
        ${lifeBar('You', state.playerLife, state.playerShield, state.playerTricks, 'hero')}
        <div class="hand player-hand">${playerCards}</div>
        <aside class="actions">
          <button class="primary" data-action="play">Play card</button>
          <button class="ghost" data-action="swap" ${state.swapsLeft ? '' : 'disabled'}>Swap (${state.swapsLeft})</button>
          <p class="keys">1-5 pick · Enter play · S swap<br>Click selected card again to play</p>
        </aside>
      </div>
      ${endOverlay(state)}
    </section>`;
  wire(state, handlers);
}

export function renderScreen(state, handlers) {
  if (state.screen === 'title') {
    document.querySelector('#stage').innerHTML = titleHtml();
    wire(state, handlers);
  } else {
    renderGame(state, handlers);
  }
}

function wire(state, handlers) {
  document.querySelectorAll('[data-action="start"]').forEach((el) =>
    el.addEventListener('click', handlers.onStart));
  document.querySelector('[data-action="play"]')?.addEventListener('click', handlers.onPlay);
  document.querySelector('[data-action="swap"]')?.addEventListener('click', handlers.onSwap);
  document.querySelectorAll('.player-hand .card').forEach((el) => {
    el.addEventListener('click', () => {
      const index = Number(el.dataset.index);
      if (index === state.selected) handlers.onPlay();
      else handlers.onSelect(index);
    });
  });
}
