// Tumbleword's controller: which screen is up, what each action does on it, and the heist
// clock's animation-frame loop. Rules live in heist.js and vault.js; drawing in the *-view,
// hud and screens modules.
import { sound, toggleMute } from './audio.js';
import { currentVault, newHeist, nextVault, tickClock, turnTumbler, useHint } from './heist.js';
import { clearLog, drawClock, drawHud, logLine, pulseDoor, toast } from './hud.js';
import { bindKeys } from './input.js';
import { hideOverlay, showCracked, showEnd, showHowTo, showPause, showTitle } from './screens.js';
import { stageShot } from './shots.js';
import { litRows, rowTexts } from './vault.js';
import { drawVault } from './vault-view.js';

const BEST_KEY = 'tumbleword.best';
const game = { mode: 'title', cardReady: false, heist: null, best: loadBest(), rolled: new Map(), last: 0, lastWhole: 0 };

function loadBest() {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
}

function saveBest(loot) {
  game.best = Math.max(game.best, loot);
  try { localStorage.setItem(BEST_KEY, String(game.best)); } catch { /* private mode: keep it in memory */ }
}

/** Redraw the vault and the top bar from the heist. */
function redraw() {
  const vault = currentVault(game.heist);
  drawHud(game.heist, vault);
  drawVault(vault, game.heist.selected, game.rolled, turnFromMouse, select);
  game.rolled = new Map();
}

function announceVault() {
  const vault = currentVault(game.heist);
  logLine('plain', `Vault ${game.heist.index + 1}: ${vault.name}. ${vault.intro}`);
  toast(`${vault.name} · ${vault.intro}`, 'plain', 3200);
}

export function startHeist(seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0) {
  game.heist = newHeist(seed);
  game.mode = 'play';
  hideOverlay();
  clearLog();
  document.getElementById('door').classList.remove('open');
  redraw();
  announceVault();
}

function select(index) {
  if (game.mode !== 'play') return;
  const count = currentVault(game.heist).tumblers.length;
  game.heist.selected = (index + count) % count;
  redraw();
}

function turnFromMouse(index, direction) {
  if (game.mode !== 'play') return;
  game.heist.selected = index;
  turnSelected(direction);
}

/** Turn the selected tumbler and give feedback: rows lit or broken, or the vault opening. */
function turnSelected(direction) {
  const heist = game.heist;
  const outcome = turnTumbler(heist, heist.selected, direction);
  if (outcome === null) return;
  for (const index of outcome.moved) game.rolled.set(index, direction);
  sound.click();
  const texts = rowTexts(currentVault(heist));
  outcome.lit.forEach((on, row) => {
    if (!on) return;
    logLine('lit', `Row ${row + 1} lit: `, texts[row]);
  });
  if (!outcome.result && outcome.lit.some(Boolean)) {
    const vault = currentVault(heist);
    const words = texts.filter((_, row) => outcome.lit[row]).join(' + ');
    const count = litRows(vault).filter(Boolean).length;
    const left = vault.rows - count === 1 ? ' · one row to go!' : '';
    toast(`${words} ✓  ${count} of ${vault.rows} rows lit${left}`, 'good');
    sound.lit();
  }
  outcome.dark.forEach((off, row) => {
    if (!off) return;
    logLine('dark', `Row ${row + 1} broke: `, texts[row]);
    if (!outcome.lit.some(Boolean)) toast(`Row ${row + 1} broke: ${texts[row]} is not a word`, 'bad');
    sound.dark();
  });
  redraw();
  if (outcome.result) crackedVault(outcome.result);
}

function crackedVault(result) {
  game.mode = 'cracked';
  sound.open();
  pulseDoor('open', 0);
  logLine('crack', `✓ ${result.name}: ${result.moves} turns, par ${result.par}`);
  toast('CLICK. The door swings open!', 'good', 900);
  game.cardReady = false;
  const heist = game.heist;
  setTimeout(() => {
    if (game.mode !== 'cracked' || game.heist !== heist) return;
    game.cardReady = true;
    showCracked(result, heist, { next: advance });
  }, 750);
}

function advance() {
  if (game.mode !== 'cracked' || !game.cardReady) return;
  document.getElementById('door').classList.remove('open');
  if (nextVault(game.heist)) {
    game.mode = 'play';
    hideOverlay();
    redraw();
    announceVault();
  } else {
    endHeist();
  }
}

function endHeist() {
  game.mode = 'end';
  saveBest(game.heist.loot);
  redraw();
  showEnd(game.heist, game.best, { again: () => startHeist(), title: goTitle });
}

function goTitle() {
  game.mode = 'title';
  showTitle(game.best, { start: () => startHeist(), howto: openHowTo }, true);
}

function openHowTo() {
  const fromPause = game.mode === 'paused';
  game.mode = fromPause ? 'paused-howto' : 'howto';
  showHowTo({ close: closeHowTo }, fromPause);
}

function closeHowTo() {
  if (game.mode === 'paused-howto') resume();
  else startHeist();
}

function pause() {
  game.mode = 'paused';
  showPause({ resume, howto: openHowTo, quit: goTitle });
}

function resume() {
  game.mode = 'play';
  hideOverlay();
  game.last = performance.now();
}

function stethoscope() {
  const heist = game.heist;
  if (useHint(heist, heist.selected)) {
    sound.hint();
    logLine('hint', `Stethoscope on tumbler #${heist.selected + 1}: `, 'gold marks');
    toast('Gold marks: this tumbler\'s code letters', 'plain');
    redraw();
  } else {
    sound.deny();
    toast(heist.hintsLeft <= 0 ? 'No stethoscope uses left' : 'Already listened to this tumbler', 'bad');
  }
}

/** What each keyboard action does on the screen that is up. */
function onAction(action, number) {
  if (action === 'mute') { toast(toggleMute() ? 'Sound off' : 'Sound on'); return; }
  switch (game.mode) {
    case 'title':
      if (action === 'confirm') startHeist();
      else if (action === 'hint') openHowTo();
      break;
    case 'howto':
    case 'paused-howto':
      if (action === 'confirm' || action === 'pause') closeHowTo();
      break;
    case 'paused':
      if (action === 'pause' || action === 'confirm') resume();
      else if (action === 'hint') openHowTo();
      else if (action === 'quit') goTitle();
      break;
    case 'cracked':
      if (action === 'confirm') advance();
      break;
    case 'end':
      if (action === 'confirm') startHeist();
      else if (action === 'title') goTitle();
      break;
    case 'play':
      if (action === 'left') select(game.heist.selected - 1);
      else if (action === 'right') select(game.heist.selected + 1);
      else if (action === 'pick') select(Math.min(number, currentVault(game.heist).tumblers.length - 1));
      else if (action === 'up') turnSelected(1);
      else if (action === 'down') turnSelected(-1);
      else if (action === 'hint') stethoscope();
      else if (action === 'pause') pause();
      break;
    default:
      break;
  }
}

/** The heist clock: runs only while a vault is being worked, ticks aloud in the last ten seconds. */
function frame(now) {
  const seconds = Math.min(0.25, (now - game.last) / 1000);
  game.last = now;
  if (game.mode === 'play') {
    const busted = tickClock(game.heist, seconds);
    drawClock(game.heist);
    const whole = Math.ceil(game.heist.clock);
    if (whole !== game.lastWhole && whole <= 10 && whole > 0) sound.tick();
    game.lastWhole = whole;
    if (busted) {
      sound.busted();
      logLine('dark', 'ALARM! ', 'BUSTED');
      endHeist();
    }
  }
  requestAnimationFrame(frame);
}

function boot() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot !== null) {
    stageShot(shot, Number(params.get('seed') ?? 1), { game, redraw, startHeist, turnSelected, select, showers: { showHowTo, showTitle, showEnd, showCracked, endHeist, stethoscope } });
    return;
  }
  if (params.has('debug')) {
    // Test hooks for automated play-throughs: the vault in front of the player and the clock.
    window.__tw = () => currentVault(game.heist);
    window.__twClock = (seconds) => { game.heist.clock = seconds; };
  }
  bindKeys(onAction);
  window.addEventListener('resize', () => { if (game.heist !== null) redraw(); });
  goTitle();
  game.last = performance.now();
  requestAnimationFrame(frame);
}

boot();
