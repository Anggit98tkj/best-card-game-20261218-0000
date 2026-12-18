// Duel rules: effective values, trick resolution and Mira's readable brain.
// Mira plays open-handed and telegraphs her intent, so every loss teaches
// the counter instead of feeling like a coin flip.
import { suitById } from './cards.js';

export function momentumBonus(state, side) {
  if (side === 'player' && state.momentum >= 2) return 2;
  if (side === 'opponent' && state.momentum <= -2) return 2;
  return 0;
}

export function effectiveValue(state, card, side) {
  let total = card.value + momentumBonus(state, side);
  if (card.suit === state.currentSuit) total += 3; // riding the current
  return total;
}

export function suitBeats(card, other) {
  return suitById(card.suit).beats === other.suit;
}

// Mira's intent is a promise the player can plan around:
// behind on life she strikes with her best, ahead she guards with her worst,
// level she hunts the current suit.
export function opponentIntent(state) {
  if (state.opponentLife < state.playerLife - 3) {
    return { kind: 'strike', label: 'Intent: STRIKE', hint: 'Mira is behind. She plays her strongest card.' };
  }
  if (state.opponentLife > state.playerLife + 3) {
    return { kind: 'guard', label: 'Intent: GUARD', hint: 'Mira is ahead. She sheds her weakest card.' };
  }
  return { kind: 'hunt', label: 'Intent: HUNT', hint: 'Level game. Mira favours the glowing current suit.' };
}

export function chooseOpponentCard(state) {
  const intent = opponentIntent(state).kind;
  const scored = state.opponentHand.map((card, index) => ({
    index,
    power: effectiveValue(state, card, 'opponent'),
    current: card.suit === state.currentSuit,
  }));
  if (intent === 'strike') return scored.sort((a, b) => b.power - a.power)[0].index;
  if (intent === 'guard') return scored.sort((a, b) => a.power - b.power)[0].index;
  return scored.sort((a, b) => Number(b.current) - Number(a.current) || b.power - a.power)[0].index;
}

function damageAfterShield(raw, shield) {
  const soaked = Math.min(shield, raw);
  return { damage: raw - soaked, shieldLeft: shield - soaked };
}

export function resolveTrick(state, playerCard, opponentCard) {
  let playerPower = effectiveValue(state, playerCard, 'player');
  let opponentPower = effectiveValue(state, opponentCard, 'opponent');
  const notes = [];
  if (suitBeats(playerCard, opponentCard)) {
    playerPower += 2;
    notes.push(`${suitById(playerCard.suit).name} ${suitById(playerCard.suit).verb} ${suitById(opponentCard.suit).name} +2`);
  }
  if (suitBeats(opponentCard, playerCard)) {
    opponentPower += 2;
    notes.push(`${suitById(opponentCard.suit).name} ${suitById(opponentCard.suit).verb} ${suitById(playerCard.suit).name} +2`);
  }
  let playerShield = state.playerShield + (playerCard.value === 2 ? 2 : 0);
  let opponentShield = state.opponentShield + (opponentCard.value === 2 ? 2 : 0);
  let playerDamage = 0;
  let opponentDamage = 0;
  let winner = 'tie';
  if (playerPower > opponentPower) {
    winner = 'player';
    let raw = playerPower - opponentPower + (playerCard.value === 1 ? 4 : 0);
    if (playerCard.value === 1) notes.push('Spark bursts +4');
    const hit = damageAfterShield(raw, opponentShield);
    opponentDamage = hit.damage;
    opponentShield = hit.shieldLeft;
    if (suitBeats(playerCard, opponentCard)) playerShield += 2;
  } else if (opponentPower > playerPower) {
    winner = 'opponent';
    let raw = opponentPower - playerPower + (opponentCard.value === 1 ? 4 : 0);
    if (opponentCard.value === 1) notes.push('Spark bursts +4');
    const hit = damageAfterShield(raw, playerShield);
    playerDamage = hit.damage;
    playerShield = hit.shieldLeft;
    if (suitBeats(opponentCard, playerCard)) opponentShield += 2;
  }
  const score = `${playerPower} vs ${opponentPower}`;
  const extra = notes.length ? ` (${notes.join(', ')})` : '';
  const text =
    winner === 'player'
      ? `You take the trick ${score}${extra}. Mira loses ${opponentDamage} life.`
      : winner === 'opponent'
        ? `Mira takes the trick ${score}${extra}. You lose ${playerDamage} life.`
        : `Dead even ${score}${extra}. Nobody bleeds.`;
  return { winner, playerPower, opponentPower, playerDamage, opponentDamage, playerShield, opponentShield, text };
}
