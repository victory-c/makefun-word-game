// The vault model: a row of tumblers (letter wheels) seen through a window `rows` letters tall.
// Each visible row reads across every tumbler and must spell a word for the vault to open.
// A linked tumbler drags the tumbler to its right one notch the same way (and that one its own
// right neighbour, if it is linked too).
import { isWord } from './dictionary.js';

/**
 * A vault: `tumblers` is a list of letter rings (arrays of single letters), `offsets` the ring
 * index showing in the top row of each, `links[i]` true when tumbler i drags tumbler i + 1, and
 * `answers` the words the vault was built from (one per row, top first).
 */
export function createVault({ name, tumblers, offsets, links, rows, answers }) {
  return {
    name,
    tumblers,
    offsets: offsets.slice(),
    links: links.slice(),
    rows,
    answers,
    solution: null,
    moves: 0,
    par: 0,
    hints: new Set(),
  };
}

/** The letter tumbler `index` shows in window row `row` (0 is the top) at `offset`. */
export function letterAt(vault, index, row, offset = vault.offsets[index]) {
  const ring = vault.tumblers[index];
  return ring[(((offset + row) % ring.length) + ring.length) % ring.length];
}

/** The text window row `row` spells, left to right. */
export function rowText(vault, row, offsets = vault.offsets) {
  let text = '';
  for (let i = 0; i < vault.tumblers.length; i += 1) text += letterAt(vault, i, row, offsets[i]);
  return text;
}

/** Every visible row's text, top first. */
export function rowTexts(vault, offsets = vault.offsets) {
  const texts = [];
  for (let row = 0; row < vault.rows; row += 1) texts.push(rowText(vault, row, offsets));
  return texts;
}

/** For each row, whether it spells a word right now. */
export function litRows(vault, offsets = vault.offsets) {
  return rowTexts(vault, offsets).map(isWord);
}

/** True when every visible row is a word: the vault is open. */
export function isOpen(vault, offsets = vault.offsets) {
  return litRows(vault, offsets).every(Boolean);
}

/** The tumblers a turn of tumbler `index` moves: itself, then right neighbours along the links. */
export function dragChain(vault, index) {
  const chain = [index];
  for (let i = index; i < vault.tumblers.length - 1 && vault.links[i]; i += 1) chain.push(i + 1);
  return chain;
}

/**
 * Offsets after turning tumbler `index` by `direction` (+1 brings the next letter up into each
 * row, -1 the previous), linked neighbours included. Returns a new array.
 */
export function turnedOffsets(vault, offsets, index, direction) {
  const next = offsets.slice();
  for (const i of dragChain(vault, index)) {
    const size = vault.tumblers[i].length;
    next[i] = (((next[i] + direction) % size) + size) % size;
  }
  return next;
}

/** Turn tumbler `index` in place, count the move, and return the tumblers that moved. */
export function turn(vault, index, direction) {
  const moved = dragChain(vault, index);
  vault.offsets = turnedOffsets(vault, vault.offsets, index, direction);
  vault.moves += 1;
  return moved;
}

/** True when tumbler `index` sits where the vault's built answer puts it. */
export function isTumblerSet(vault, index) {
  return vault.solution !== null && vault.offsets[index] === vault.solution[index];
}
