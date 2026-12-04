// The heist: six vaults, each a little harder. `width` is the number of tumblers (and the word
// length), `rows` how many words the window shows at once, `ring` the letters on each tumbler,
// `links` the tumblers that drag their right neighbour, `minPar` the fewest turns a fair
// scramble must need.

export const HEIST = [
  { name: 'Piggy Bank', intro: 'Turn the tumblers until both rows spell words.', width: 3, rows: 2, ring: 5, links: [], minPar: 3, maxPar: 4 },
  { name: 'Corner Shop Till', intro: 'Four letters now. Watch how one turn changes both rows.', width: 4, rows: 2, ring: 6, links: [], minPar: 4, maxPar: 6 },
  { name: 'Hotel Strongbox', intro: 'Three rows! Every tumbler feeds three words at once.', width: 3, rows: 3, ring: 6, links: [], minPar: 4, maxPar: 6 },
  { name: 'Jeweller\'s Case', intro: 'New: a purple LINK. Turning #2 also turns #3.', width: 4, rows: 2, ring: 6, links: [1], minPar: 5, maxPar: 7 },
  { name: 'Museum Vault', intro: 'Linked and three rows deep. Read the ring strips to plan.', width: 4, rows: 3, ring: 7, links: [0], minPar: 6, maxPar: 8 },
  { name: 'The Grand Reserve', intro: 'Five letters, two links. The big one.', width: 5, rows: 3, ring: 7, links: [1, 3], minPar: 7, maxPar: 9 },
];

/** Seconds on the heist clock at the start, and added for each vault cracked. */
export const CLOCK_START = 180;
export const CLOCK_BONUS = 60;

/** Stethoscope uses for the whole heist. */
export const HINTS_PER_HEIST = 3;

/** Loot for a vault: a base per word, a bonus for matching par, a smaller one near par. */
export const LOOT_PER_WORD = 100;
export const LOOT_AT_PAR = 200;
export const LOOT_NEAR_PAR = 80;
/** Loot per second left on the clock when the getaway car leaves. */
export const LOOT_PER_SECOND = 5;
