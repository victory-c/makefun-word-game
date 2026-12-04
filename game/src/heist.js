// One heist from start to finish: the vault in front of the player, the heist clock, the loot,
// the stethoscope hints and the record of every vault cracked. No drawing here: view code reads
// this state and calls these functions.
import { buildHeist } from './builder.js';
import { CLOCK_BONUS, CLOCK_START, HEIST, HINTS_PER_HEIST, LOOT_AT_PAR, LOOT_NEAR_PAR, LOOT_PER_SECOND, LOOT_PER_WORD } from './levels.js';
import { makeRandom } from './random.js';
import { isOpen, litRows, rowTexts, turn } from './vault.js';

/** A fresh heist from `seed`: every vault built up front, the clock full. */
export function newHeist(seed) {
  return {
    seed,
    vaults: buildHeist(HEIST, makeRandom(seed)),
    index: 0,
    clock: CLOCK_START,
    loot: 0,
    hintsLeft: HINTS_PER_HEIST,
    results: [],
    ended: null,
    selected: 0,
  };
}

export function currentVault(heist) {
  return heist.vaults[heist.index];
}

/** Stars for a vault opened in `moves` turns against `par`: 3 at par, 2 near it, else 1. */
export function starsFor(moves, par) {
  if (moves <= par) return 3;
  if (moves <= par + Math.ceil(par / 2)) return 2;
  return 1;
}

/** Run the clock down by `seconds`; ends the heist as busted when it reaches zero. */
export function tickClock(heist, seconds) {
  if (heist.ended !== null) return false;
  heist.clock = Math.max(0, heist.clock - seconds);
  if (heist.clock > 0) return false;
  heist.ended = 'busted';
  return true;
}

/**
 * Turn tumbler `index` of the current vault. Returns what the view needs for feedback: the
 * tumblers that moved, rows that just lit or went dark, and the vault's result if it opened.
 */
export function turnTumbler(heist, index, direction) {
  const vault = currentVault(heist);
  if (heist.ended !== null || isOpen(vault)) return null;
  const before = litRows(vault);
  const moved = turn(vault, index, direction);
  const after = litRows(vault);
  const lit = after.map((on, row) => on && !before[row]);
  const dark = after.map((on, row) => !on && before[row]);
  const result = isOpen(vault) ? crack(heist, vault) : null;
  return { moved, lit, dark, result };
}

/** Score an opened vault, bank its loot and clock bonus, and record it. */
function crack(heist, vault) {
  const stars = starsFor(vault.moves, vault.par);
  const parBonus = stars === 3 ? LOOT_AT_PAR : stars === 2 ? LOOT_NEAR_PAR : 0;
  const loot = vault.rows * LOOT_PER_WORD + parBonus;
  const result = { name: vault.name, words: rowTexts(vault), hidden: vault.answers, moves: vault.moves, par: vault.par, stars, loot, hints: vault.hints.size };
  heist.loot += loot;
  heist.clock += CLOCK_BONUS;
  heist.results.push(result);
  return result;
}

/** Move on after a crack; ends the heist as escaped after the last vault. */
export function nextVault(heist) {
  if (heist.index + 1 >= heist.vaults.length) {
    heist.ended = 'escaped';
    heist.loot += Math.round(heist.clock) * LOOT_PER_SECOND;
    return false;
  }
  heist.index += 1;
  heist.selected = 0;
  return true;
}

/** Use the stethoscope on tumbler `index`: marks the letter it must show in the top row. */
export function useHint(heist, index) {
  const vault = currentVault(heist);
  if (heist.hintsLeft <= 0 || vault.hints.has(index) || heist.ended !== null) return false;
  vault.hints.add(index);
  heist.hintsLeft -= 1;
  return true;
}

/** Total stars over the vaults cracked so far. */
export function totalStars(heist) {
  return heist.results.reduce((sum, result) => sum + result.stars, 0);
}
