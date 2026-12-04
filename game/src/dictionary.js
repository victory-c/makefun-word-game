// Word lookup for Tumbleword: which strings are words (everyday list plus extras), and the
// everyday words by length for the vault builder to draw answers from.
import { EXTRA_3, EXTRA_4, EXTRA_5 } from './words-extra.js';
import { WORDS_3, WORDS_4, WORDS_5 } from './words.js';

const BY_LENGTH = new Map();
const ALL = new Set();

for (const text of [WORDS_3, WORDS_4, WORDS_5]) {
  const list = text.trim().split(/\s+/);
  BY_LENGTH.set(list[0].length, list);
  for (const word of list) ALL.add(word);
}
// Accepted in a row, never chosen as an answer.
for (const text of [EXTRA_3, EXTRA_4, EXTRA_5]) {
  for (const word of text.trim().split(/\s+/)) ALL.add(word);
}

/** True when `text` (any case) is a word in the list. */
export function isWord(text) {
  return ALL.has(text.toUpperCase());
}

/** Every word of `length` letters (3, 4 or 5). */
export function wordsOfLength(length) {
  return BY_LENGTH.get(length) ?? [];
}

/** How many words the game knows, for the how-to-play panel. */
export function wordCount() {
  return ALL.size;
}
