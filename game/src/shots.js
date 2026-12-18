// Deterministic demo states for screenshots (?shot=title|table|win|loss).
// Each one is a real game state the duel itself can reach, dealt from a fixed
// seed with a few rounds already played into the numbers.

export function demoState(shot, newGame) {
  const state = newGame(20261218);
  if (shot === 'title') return state;
  state.screen = 'table';
  // A legible mid-duel: varied suits both sides, current suit glowing,
  // Mira behind so her STRIKE intent is on show.
  state.playerHand = [
    { id: 'ember-8', suit: 'ember', value: 8 },
    { id: 'tide-2', suit: 'tide', value: 2 },
    { id: 'star-9', suit: 'star', value: 9 },
    { id: 'grove-5', suit: 'grove', value: 5 },
    { id: 'tide-1', suit: 'tide', value: 1 },
  ];
  state.opponentHand = [
    { id: 'grove-7', suit: 'grove', value: 7 },
    { id: 'ember-4', suit: 'ember', value: 4 },
    { id: 'star-3', suit: 'star', value: 3 },
    { id: 'tide-8', suit: 'tide', value: 8 },
    { id: 'ember-6', suit: 'ember', value: 6 },
  ];
  state.currentSuit = 'tide';
  state.round = 7;
  state.playerLife = 17;
  state.opponentLife = 11;
  state.playerShield = 2;
  state.playerTricks = 4;
  state.opponentTricks = 2;
  state.momentum = 2;
  state.swapsLeft = 2;
  state.selected = 2;
  state.lastTrick = {
    playerCard: { id: 'grove-6', suit: 'grove', value: 6 },
    opponentCard: { id: 'star-5', suit: 'star', value: 5 },
    playerPower: 8,
    opponentPower: 5,
    winner: 'player',
  };
  state.message = 'You take the trick 8 vs 5 (Grove roots Star +2). Mira loses 3 life.';
  if (shot === 'win') {
    state.screen = 'win';
    state.opponentLife = 0;
    state.playerLife = 9;
    state.round = 11;
    state.playerTricks = 7;
    state.opponentTricks = 4;
  }
  if (shot === 'loss') {
    state.screen = 'loss';
    state.playerLife = 0;
    state.opponentLife = 8;
    state.round = 10;
    state.playerTricks = 4;
    state.opponentTricks = 6;
  }
  return state;
}
