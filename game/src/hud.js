// The frame around the vault: the top bar's meters (clock, loot, turns against par, hints), the
// heist progress pips, the safecracker's log and the toast that calls out each row as it lights.

const $ = (id) => document.getElementById(id);
const LOG_LIMIT = 6;

/** Seconds as m:ss. */
export function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function formatLoot(amount) {
  return `$${amount.toLocaleString('en-US')}`;
}

/** Refresh every meter in the top bar from the heist. */
export function drawHud(heist, vault) {
  $('vault-name').textContent = `Vault ${heist.index + 1}/${heist.vaults.length} · ${vault.name}`;
  $('clock').textContent = formatClock(heist.clock);
  $('meter-clock').classList.toggle('urgent', heist.clock <= 20);
  $('loot').textContent = formatLoot(heist.loot);
  $('moves').textContent = `${vault.moves} / ${vault.par}`;
  $('hints').textContent = '◉'.repeat(heist.hintsLeft) + '○'.repeat(Math.max(0, 3 - heist.hintsLeft));
  const pips = $('vault-pips');
  pips.replaceChildren();
  heist.vaults.forEach((_, index) => {
    const pip = document.createElement('span');
    pip.className = index < heist.index || (index === heist.index && heist.results.length > index) ? 'pip done' : index === heist.index ? 'pip now' : 'pip';
    pips.append(pip);
  });
}

/** Refresh just the clock (every animation frame). */
export function drawClock(heist) {
  $('clock').textContent = formatClock(heist.clock);
  $('meter-clock').classList.toggle('urgent', heist.clock <= 20);
}

/**
 * Add a line to the log, newest on top. `kind` is lit, dark, crack, hint or plain; `word` is
 * shown in letter type and coloured by kind.
 */
export function logLine(kind, before, word = '', after = '') {
  const log = $('log');
  const item = document.createElement('li');
  item.className = kind;
  item.append(before);
  if (word) {
    const strong = document.createElement('b');
    strong.textContent = word;
    item.append(strong);
  }
  if (after) item.append(after);
  log.prepend(item);
  while (log.children.length > LOG_LIMIT) log.lastChild.remove();
}

export function clearLog() {
  $('log').replaceChildren();
}

let toastTimer = 0;
/** Flash a short message over the vault; `tone` is good, bad or plain. */
export function toast(text, tone = 'plain', ms = 1400) {
  const node = $('toast');
  node.textContent = text;
  node.className = `toast show ${tone}`;
  clearTimeout(toastTimer);
  if (ms > 0) toastTimer = setTimeout(() => { node.className = 'toast'; }, ms);
}

/** Briefly add `className` to the door (shake, open). */
export function pulseDoor(className, ms = 400) {
  const door = $('door');
  door.classList.remove(className);
  void door.offsetWidth;
  door.classList.add(className);
  if (ms > 0) setTimeout(() => door.classList.remove(className), ms);
}
