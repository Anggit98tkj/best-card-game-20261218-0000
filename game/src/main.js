// Ember & Tide: game state, turn flow and input. The rules live in rules.js,
// the deck in cards.js, the drawing in render.js and the bleeps in audio.js.
import { buildDeck, shuffleDeck, SUITS } from './cards.js';
import { chooseOpponentCard, effectiveValue, opponentIntent, resolveTrick } from './rules.js';
import { renderGame, renderScreen } from './render.js';
import { playTone } from './audio.js';
import { demoState } from './shots.js';

const START_LIFE = 24;
const HAND_SIZE = 5;
const START_SWAPS = 3;

export function newGame(seed = Date.now()) {
  const deck = shuffleDeck(buildDeck(), seed);
  return {
    screen: 'title',
    deck,
    playerHand: deck.splice(0, HAND_SIZE),
    opponentHand: deck.splice(0, HAND_SIZE),
    playerLife: START_LIFE,
    opponentLife: START_LIFE,
    playerShield: 0,
    opponentShield: 0,
    playerTricks: 0,
    opponentTricks: 0,
    round: 1,
    currentSuit: SUITS[seed % SUITS.length].id,
    momentum: 0, // positive: player streak, negative: Mira streak
    swapsLeft: START_SWAPS,
    selected: 2,
    lastTrick: null,
    message: 'Pick a card. The glowing suit rides the current for +3.',
    busy: false,
    seed,
  };
}

let state = newGame(20261218);

function drawUpTo(hand) {
  while (hand.length < HAND_SIZE) {
    if (state.deck.length === 0) state.deck = shuffleDeck(buildDeck(), state.seed + state.round * 97);
    hand.push(state.deck.pop());
  }
}

function rotateCurrent() {
  const index = SUITS.findIndex((suit) => suit.id === state.currentSuit);
  state.currentSuit = SUITS[(index + 1) % SUITS.length].id;
}

function endIfFinished() {
  if (state.opponentLife <= 0) {
    state.screen = 'win';
    playTone('win');
    return true;
  }
  if (state.playerLife <= 0) {
    state.screen = 'loss';
    playTone('loss');
    return true;
  }
  return false;
}

export function playSelected() {
  if (state.screen !== 'table' || state.busy) return;
  const playerCard = state.playerHand[state.selected];
  if (!playerCard) return;
  state.busy = true;
  const opponentIndex = chooseOpponentCard(state);
  const opponentCard = state.opponentHand[opponentIndex];
  const result = resolveTrick(state, playerCard, opponentCard);
  state.lastTrick = { playerCard, opponentCard, ...result };
  state.playerHand.splice(state.selected, 1);
  state.opponentHand.splice(opponentIndex, 1);
  state.playerLife = Math.max(0, state.playerLife - result.playerDamage);
  state.opponentLife = Math.max(0, state.opponentLife - result.opponentDamage);
  state.playerShield = result.playerShield;
  state.opponentShield = result.opponentShield;
  if (result.winner === 'player') {
    state.playerTricks += 1;
    state.momentum = state.momentum > 0 ? state.momentum + 1 : 1;
  } else if (result.winner === 'opponent') {
    state.opponentTricks += 1;
    state.momentum = state.momentum < 0 ? state.momentum - 1 : -1;
  } else {
    state.momentum = 0;
  }
  state.message = result.text;
  playTone(result.winner === 'player' ? 'win-trick' : result.winner === 'opponent' ? 'lose-trick' : 'tie');
  drawUpTo(state.playerHand);
  drawUpTo(state.opponentHand);
  state.selected = Math.min(state.selected, state.playerHand.length - 1);
  renderGame(state, handlers);
  window.setTimeout(() => {
    state.busy = false;
    if (!endIfFinished()) {
      state.round += 1;
      rotateCurrent();
    }
    renderGame(state, handlers);
  }, 650);
}

export function swapSelected() {
  if (state.screen !== 'table' || state.busy || state.swapsLeft <= 0) return;
  const discarded = state.playerHand[state.selected];
  if (!discarded) return;
  if (state.deck.length === 0) state.deck = shuffleDeck(buildDeck(), state.seed + state.round * 131);
  state.playerHand[state.selected] = state.deck.pop();
  state.swapsLeft -= 1;
  state.message = `Swapped away the ${discarded.value}. ${state.swapsLeft} swaps left.`;
  playTone('swap');
  renderGame(state, handlers);
}

export function startDuel() {
  const seed = state.seed + state.round;
  state = newGame(seed);
  state.screen = 'table';
  playTone('deal');
  renderGame(state, handlers);
}

// Preview the selected card against the card Mira's intent commits her to,
// so picking a card is an informed decision, never a blind guess.
function previewSelection() {
  const playerCard = state.playerHand[state.selected];
  if (!playerCard) return;
  const opponentCard = state.opponentHand[chooseOpponentCard(state)];
  const result = resolveTrick(state, playerCard, opponentCard);
  const verdict =
    result.winner === 'player'
      ? `wins for ${result.opponentDamage} damage`
      : result.winner === 'opponent'
        ? `loses, you take ${result.playerDamage}`
        : 'ties, nobody bleeds';
  state.message =
    `Preview: your ${playerCard.value} fights at ${result.playerPower} vs ` +
    `Mira's ${opponentCard.value} at ${result.opponentPower} — ${verdict}. Enter to play it.`;
}

const handlers = {
  onSelect(index) {
    if (state.busy) return;
    state.selected = index;
    previewSelection();
    playTone('select');
    renderGame(state, handlers);
  },
  onPlay: playSelected,
  onSwap: swapSelected,
  onStart: startDuel,
  intent: () => opponentIntent(state),
  effective: (card, side) => effectiveValue(state, card, side),
};

function onKeyDown(event) {
  if (state.screen !== 'table') {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      startDuel();
    }
    return;
  }
  if (event.key >= '1' && event.key <= '5') handlers.onSelect(Number(event.key) - 1);
  else if (event.key === 'ArrowLeft') handlers.onSelect(Math.max(0, state.selected - 1));
  else if (event.key === 'ArrowRight') handlers.onSelect(Math.min(state.playerHand.length - 1, state.selected + 1));
  else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    playSelected();
  } else if (event.key.toLowerCase() === 's') swapSelected();
}

// Deterministic demo states for screenshots: ?shot=title|table|win|loss
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) state = demoState(shot, newGame);
document.addEventListener('keydown', onKeyDown);
renderScreen(state, handlers);
