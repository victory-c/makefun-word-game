// Screenshot scenes behind ?shot=title|howto|play|links|cracked|end&seed=N. Each starts a real
// heist from the seed and plays it forward with the solver's own shortest turns (plus a few
// wasted turns on some vaults, as a person makes), so every frame is the game as it is played.
import { currentVault, nextVault, turnTumbler } from './heist.js';
import { logLine } from './hud.js';
import { solve } from './solver.js';
import { litRows, turnedOffsets } from './vault.js';

/** Open the current vault silently: optional wasted turns first, then the solver's path. */
function crackQuietly(heist, wasted) {
  const vault = currentVault(heist);
  for (let i = 0; i < wasted; i += 1) turnTumbler(heist, i % vault.tumblers.length, i % 2 === 0 ? 1 : -1);
  for (const step of solve(vault)) turnTumbler(heist, step.index, step.direction);
  const result = heist.results[heist.results.length - 1];
  logLine('crack', `✓ ${result.name}: ${result.moves} turns, par ${result.par}`);
  nextVault(heist);
}

/** Wasted turns per vault for the scenes: a mix of perfect and slower cracks. */
const WASTE = [0, 2, 0, 4, 0, 6];

/** Play the vault in front of the player up to `left` turns before it opens, with feedback shown. */
function approach(api, left) {
  const vault = currentVault(api.game.heist);
  const path = solve(vault);
  path.slice(0, Math.max(0, path.length - left)).forEach((step) => {
    api.game.heist.selected = step.index;
    api.turnSelected(step.direction);
  });
  const next = path[path.length - left];
  if (next) api.select(next.index);
}

/** Play along the solver's path to the not-yet-open moment with the most rows lit (latest on a tie). */
function approachBrightest(api) {
  const vault = currentVault(api.game.heist);
  const path = solve(vault);
  let offsets = vault.offsets;
  let best = 0;
  let bestLit = -1;
  path.slice(0, -1).forEach((step, i) => {
    offsets = turnedOffsets(vault, offsets, step.index, step.direction);
    const lit = litRows(vault, offsets).filter(Boolean).length;
    if (lit >= bestLit) { bestLit = lit; best = i + 1; }
  });
  approach(api, path.length - best);
}

/** Start a heist and crack the first `count` vaults out of sight. */
function skipTo(api, seed, count, clock) {
  api.startHeist(seed);
  const heist = api.game.heist;
  for (let i = 0; i < count; i += 1) crackQuietly(heist, WASTE[i]);
  heist.clock = clock;
  api.redraw();
}

export function stageShot(name, seed, api) {
  const { showers } = api;
  if (name === 'title') { showers.showTitle(0, {}); return; }
  if (name === 'first') { api.startHeist(seed); return; }
  if (name === 'howto') { api.startHeist(seed); showers.showHowTo({}, false); return; }
  if (name === 'play') { skipTo(api, seed, 5, 96); approachBrightest(api); return; }
  if (name === 'links') {
    skipTo(api, seed, 4, 121);
    approach(api, 3);
    showers.stethoscope();
    return;
  }
  if (name === 'cracked') {
    skipTo(api, seed, 4, 131);
    approach(api, 0);
    return;
  }
  if (name === 'busted') {
    skipTo(api, seed, 4, 0);
    approach(api, 4);
    api.game.heist.ended = 'busted';
    showers.endHeist();
    return;
  }
  if (name === 'end') {
    skipTo(api, seed, 5, 37);
    crackQuietly(api.game.heist, WASTE[5]);
    showers.endHeist();
  }
}
