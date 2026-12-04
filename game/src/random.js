// A small seeded random source (mulberry32), so the same seed always builds the same vaults:
// screenshots and the daily heist depend on that.

/** A function returning floats in [0, 1) from a 32-bit seed. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [0, max). */
export function randomInt(random, max) {
  return Math.floor(random() * max);
}

/** One element of `list`. */
export function pick(random, list) {
  return list[randomInt(random, list.length)];
}

/** A shuffled copy of `list` (Fisher-Yates). */
export function shuffled(random, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(random, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** A 32-bit seed from any text (FNV-1a), e.g. today's date for the daily heist. */
export function seedFromText(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}
