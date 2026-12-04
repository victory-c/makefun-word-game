// Breadth-first search over every tumbler setting: the fewest turns from a setting to any open
// one. A five-tumbler vault of eight-letter rings has 32,768 settings, so this is instant, and it
// gives each vault its exact par.
import { isOpen, turnedOffsets } from './vault.js';

/** A setting as one integer (mixed radix over the ring sizes). */
function encode(vault, offsets) {
  let key = 0;
  for (let i = 0; i < offsets.length; i += 1) key = key * vault.tumblers[i].length + offsets[i];
  return key;
}

/**
 * The shortest list of turns ({ index, direction }) from `start` to an open setting, or null
 * when none is reachable within `limit` settings searched.
 */
export function solve(vault, start = vault.offsets, limit = 200000) {
  if (isOpen(vault, start)) return [];
  const seen = new Map([[encode(vault, start), null]]);
  let frontier = [start];
  while (frontier.length > 0 && seen.size < limit) {
    const next = [];
    for (const offsets of frontier) {
      for (let index = 0; index < vault.tumblers.length; index += 1) {
        for (const direction of [1, -1]) {
          const after = turnedOffsets(vault, offsets, index, direction);
          const key = encode(vault, after);
          if (seen.has(key)) continue;
          seen.set(key, { from: offsets, index, direction });
          if (isOpen(vault, after)) return tracePath(vault, seen, after);
          next.push(after);
        }
      }
    }
    frontier = next;
  }
  return null;
}

/** Walk the search's back-links from `end` to the start, returning the turns in order. */
function tracePath(vault, seen, end) {
  const path = [];
  let step = seen.get(encode(vault, end));
  while (step !== null) {
    path.push({ index: step.index, direction: step.direction });
    step = seen.get(encode(vault, step.from));
  }
  return path.reverse();
}

/** The fewest turns to open the vault from `start` (Infinity when it cannot be opened). */
export function parFrom(vault, start = vault.offsets) {
  const path = solve(vault, start);
  return path === null ? Infinity : path.length;
}
