// The four suits of Ember & Tide. Each suit has its own colour AND shape, so a
// card reads at thumbnail size and for colour-blind players alike. The cycle
// says which suit beats which: Ember burns Grove, Grove roots Star, Star
// outshines Tide, Tide douses Ember.

export const SUITS = [
  { id: 'ember', name: 'Ember', shape: 'flame', colour: '#ff7a3c', deep: '#8a2b12', beats: 'grove', verb: 'burns' },
  { id: 'grove', name: 'Grove', shape: 'leaf', colour: '#52d273', deep: '#14532d', beats: 'star', verb: 'roots' },
  { id: 'star', name: 'Star', shape: 'star', colour: '#ffd94d', deep: '#7a5410', beats: 'tide', verb: 'outshines' },
  { id: 'tide', name: 'Tide', shape: 'drop', colour: '#4dc3ff', deep: '#0c3d63', beats: 'ember', verb: 'douses' },
];

export const suitById = (id) => SUITS.find((suit) => suit.id === id);

// Ranks with a small twist, printed on the card so nothing is hidden.
export const RANK_NOTES = {
  1: 'Spark: +4 if it wins',
  2: 'Ward: gain 2 shield',
  9: 'Crown: heavy hitter',
};

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let value = 1; value <= 9; value += 1) {
      deck.push({ id: `${suit.id}-${value}`, suit: suit.id, value });
    }
  }
  return deck;
}

// Small deterministic shuffle so demo screenshots are stable.
export function shuffleDeck(deck, seed) {
  let s = (seed >>> 0) || 1;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const out = [...deck];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
