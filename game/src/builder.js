// Builds a vault from a level spec and a random source: picks answer words, winds each
// tumbler's ring with the answer letters side by side among decoy letters, then scrambles the
// tumblers until the solver says the vault takes a fair number of turns.
import { wordsOfLength } from './dictionary.js';
import { pick, randomInt } from './random.js';
import { createVault, litRows } from './vault.js';
import { parFrom } from './solver.js';

/** `count` different words of `length` letters. */
function pickAnswers(random, length, count) {
  const chosen = [];
  while (chosen.length < count) {
    const word = pick(random, wordsOfLength(length));
    if (!chosen.includes(word)) chosen.push(word);
  }
  return chosen;
}

/**
 * One tumbler's ring: the answer letters for column `column` in order from position `start`,
 * every other slot a decoy taken from the same column of another word, so decoys look plausible.
 */
function windRing(random, answers, column, size, start, length) {
  const ring = new Array(size).fill('');
  answers.forEach((word, row) => { ring[(start + row) % size] = word[column]; });
  const used = new Set(answers.map((word) => word[column]));
  for (let slot = 0; slot < size; slot += 1) {
    if (ring[slot] !== '') continue;
    let letter = '';
    for (let tries = 0; tries < 12 && (letter === '' || used.has(letter)); tries += 1) {
      letter = pick(random, wordsOfLength(length))[column];
    }
    used.add(letter);
    ring[slot] = letter;
  }
  return ring;
}

/**
 * A finished vault for `spec`, scrambled to a par between spec.minPar and spec.maxPar. If no
 * scramble lands in that range, the hardest fair one found is used, so building never fails.
 */
export function buildVault(spec, random) {
  let fallback = null;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const answers = pickAnswers(random, spec.width, spec.rows);
    const solution = [];
    const tumblers = [];
    for (let column = 0; column < spec.width; column += 1) {
      const start = randomInt(random, spec.ring);
      solution.push(start);
      tumblers.push(windRing(random, answers, column, spec.ring, start, spec.width));
    }
    const links = Array.from({ length: spec.width }, (_, i) => spec.links.includes(i));
    const vault = createVault({ name: spec.name, tumblers, offsets: solution, links, rows: spec.rows, answers });
    vault.solution = solution;
    vault.intro = spec.intro;
    for (let scramble = 0; scramble < 40; scramble += 1) {
      const offsets = tumblers.map((ring) => randomInt(random, ring.length));
      if (litRows(vault, offsets).some(Boolean)) continue;
      const par = parFrom(vault, offsets);
      if (par === Infinity || par === 0) continue;
      if (par >= spec.minPar && par <= spec.maxPar) {
        vault.offsets = offsets;
        vault.par = par;
        return vault;
      }
      if (fallback === null || par > fallback.par) fallback = { vault, offsets, par };
    }
  }
  if (fallback === null) return buildVault({ ...spec, ring: spec.ring + 1 }, random);
  fallback.vault.offsets = fallback.offsets;
  fallback.vault.par = fallback.par;
  return fallback.vault;
}

/** Every vault of the heist from one seed, in order. */
export function buildHeist(levels, random) {
  return levels.map((spec) => buildVault(spec, random));
}

