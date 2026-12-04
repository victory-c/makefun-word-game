// The overlays between turns: title, how to play, pause, vault cracked and the end of the heist.
// Each show* function fills #overlay and wires its buttons; keyboard shortcuts are in input.js.
import { formatClock, formatLoot } from './hud.js';
import { CLOCK_BONUS, HINTS_PER_HEIST } from './levels.js';
import { wordCount } from './dictionary.js';

const overlay = () => document.getElementById('overlay');

/** Show `html` in the overlay (solid hides the vault entirely) and bind button actions by data-act. */
function show(html, actions, solid = false) {
  const node = overlay();
  node.className = solid ? 'overlay solid' : 'overlay';
  node.innerHTML = html;
  for (const button of node.querySelectorAll('[data-act]')) {
    button.addEventListener('click', () => actions[button.dataset.act]?.());
  }
}

export function hideOverlay() {
  overlay().className = 'overlay hidden';
  overlay().replaceChildren();
}

export function overlayOpen() {
  return !overlay().classList.contains('hidden');
}

/**
 * A small static vault picture: `cols` is a list of letter columns (peek, rows..., peek),
 * `lit` the rows lit green, `sel` the selected column, `links` columns that drag the next.
 */
function miniVault(cols, lit = [], sel = -1, links = [], big = false) {
  const parts = cols.map((letters, col) => {
    const cells = letters.split('').map((letter, i) => {
      const peek = i === 0 || i === letters.length - 1;
      const row = i - 1;
      const cls = ['c', peek ? 'peek' : '', !peek && lit.includes(row) ? 'lit' : '', !peek && col === sel ? 'sel' : ''].join(' ');
      return `<div class="${cls}">${letter}</div>`;
    }).join('');
    const chain = links.includes(col) ? '<div class="chain"></div>' : '';
    return `<div class="col">${cells}</div>${chain}`;
  });
  return `<div class="mini${big ? ' big' : ''}">${parts.join('')}</div>`;
}

const SPIN_LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWY';

/** Spin the title vault's tumblers, then settle them left to right onto their words and light the rows. */
function spinTitleVault() {
  const cols = [...document.querySelectorAll('.mini.big .col')];
  const cells = cols.map((col) => [...col.children]);
  const finals = cells.map((list) => list.map((cell) => cell.textContent));
  const settled = cols.map(() => false);
  for (const list of cells) for (const cell of list) cell.classList.remove('lit');
  const timer = setInterval(() => {
    cells.forEach((list, c) => {
      if (settled[c]) return;
      for (const cell of list) cell.textContent = SPIN_LETTERS[Math.floor(Math.random() * SPIN_LETTERS.length)];
    });
  }, 70);
  cols.forEach((_, c) => setTimeout(() => {
    settled[c] = true;
    cells[c].forEach((cell, i) => { cell.textContent = finals[c][i]; });
    if (settled.every(Boolean)) {
      clearInterval(timer);
      for (const list of cells) list.slice(1, -1).forEach((cell) => cell.classList.add('lit'));
    }
  }, 500 + c * 280));
}

/** The title screen; `animate` spins the title vault into place. */
export function showTitle(best, actions, animate = false) {
  const bestLine = best > 0 ? `Best getaway: ${formatLoot(best)}` : 'Six vaults · one heist clock · 4,400 words';
  show(`
    <div class="title-wrap">
      <div class="logo">TUMBLE<span>WORD</span></div>
      <div class="tagline">A safecracking word game. Spin letter tumblers until <b>every row</b> of the vault window spells a word <b>at the same time</b>.</div>
      ${miniVault(['RSOGT', 'MAPOI', 'TFELA', 'KENDS'], [0, 1, 2], -1, [], true)}
      <div class="buttons">
        <button class="btn primary" data-act="start"><kbd>Enter</kbd> Start the heist</button>
        <button class="btn" data-act="howto"><kbd>H</kbd> How to play</button>
      </div>
      <div class="best">${bestLine}</div>
    </div>`, actions, true);
  if (animate) spinTitleVault();
}

/** The how-to-play screen: the twist, a worked turn, linked tumblers, controls and scoring. */
export function showHowTo(actions, fromPause = false) {
  show(`
    <div class="card">
      <h1>How to <span class="gold">crack a vault</span></h1>
      <p class="lede">Every tumbler is a ring of letters. The vault window shows a <b>stack of words</b>, one per row, read left to right. Turning one tumbler changes a letter in <b>every row at once</b>, so you are solving all the words together.</p>
      <div class="howto">
        <div>
          <h3>1 · One turn, every row</h3>
          <div class="demo">
            ${miniVault(['TSAL', 'OURI', 'KBNE'], [0], 2)}
            <div class="arrow">turn #3 ▲<br>⟶</div>
            ${miniVault(['TSAL', 'OURI', 'BNED'], [0, 1], 2)}
          </div>
          <p>Rows read <span class="green">SUB</span> and <span class="red">ARN</span>. One turn of tumbler #3 makes them <span class="green">SUN</span> and <span class="green">ARE</span>. Both lamps green: <b>vault open</b>.</p>
        </div>
        <div>
          <h3>2 · Linked tumblers</h3>
          <div class="demo">${miniVault(['XCB', 'MAI', 'PRT', 'LEN'], [0], 1, [1])}</div>
          <p>A <span class="violet">purple link</span> means turning that tumbler also turns its right-hand neighbour the same way. Plan around it.</p>
        </div>
        <div>
          <h3>Controls</h3>
          <ul>
            <li><kbd>←</kbd><kbd>→</kbd> or click: pick a tumbler</li>
            <li><kbd>↑</kbd><kbd>↓</kbd>, the ▲▼ buttons or the mouse wheel: turn it</li>
            <li><kbd>H</kbd> stethoscope (${HINTS_PER_HEIST} per heist): gold marks show where the picked tumbler's code letters sit</li>
            <li><kbd>Esc</kbd> pause and read these rules again</li>
          </ul>
        </div>
        <div>
          <h3>The heist</h3>
          <ul>
            <li>Six vaults, from 3-letter piggy banks to the 5-letter Grand Reserve.</li>
            <li>The alarm clock is shared: each vault cracked adds <b>+${CLOCK_BONUS}s</b>. At 0:00 you are <span class="red">busted</span>.</li>
            <li>Each vault has a <b>par</b>, the fewest turns that open it. At par: ★★★ and a bonus.</li>
            <li>Any real word counts, not just the one we hid (${wordCount().toLocaleString('en-US')} words known).</li>
          </ul>
        </div>
      </div>
      <div class="buttons">
        <button class="btn primary" data-act="close"><kbd>Enter</kbd> ${fromPause ? 'Back to the vault' : 'Start the heist'}</button>
      </div>
    </div>`, actions, !fromPause);
}

/** ★★☆ style stars out of three. */
function starRow(stars) {
  return '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`;
}

/** Big green letter tiles, one line per word. */
function wordTiles(words) {
  const lines = words.map((word) => `<div class="word">${word.split('').map((l) => `<span>${l}</span>`).join('')}</div>`);
  return `<div class="tiles">${lines.join('')}</div>`;
}

/** The vault-cracked card: the words that opened it, turns against par, stars and loot. */
export function showCracked(result, heist, actions) {
  const last = heist.index + 1 >= heist.vaults.length;
  const verdict = result.stars === 3 ? 'At par: a perfect crack!' : result.stars === 2 ? 'Close to par. Smooth work.' : 'Open at last. Noisy, but open.';
  show(`
    <div class="card narrow">
      <h1 class="good">VAULT CRACKED</h1>
      <p class="lede">${result.name} · ${verdict}</p>
      ${wordTiles(result.words)}
      ${result.words.join() === result.hidden.join() ? '<p class="note">You found the hidden code exactly.</p>' : `<p class="note">Your own words! The hidden code was <b>${result.hidden.join(' · ')}</b>.</p>`}
      <div class="stars">${starRow(result.stars)}</div>
      <div class="stats">
        <div class="stat"><small>TURNS / PAR</small><b>${result.moves} / ${result.par}</b></div>
        <div class="stat"><small>LOOT</small><b>+${formatLoot(result.loot)}</b></div>
        <div class="stat"><small>CLOCK</small><b>+${CLOCK_BONUS}s</b></div>
      </div>
      <div class="buttons">
        <button class="btn primary" data-act="next"><kbd>Enter</kbd> ${last ? 'Make the getaway' : 'Next vault'}</button>
      </div>
    </div>`, actions);
}

/** The pause card. */
export function showPause(actions) {
  show(`
    <div class="card narrow">
      <h1>Paused</h1>
      <p class="lede">The alarm clock is stopped while you think.</p>
      <div class="buttons">
        <button class="btn primary" data-act="resume"><kbd>Esc</kbd> Resume</button>
        <button class="btn" data-act="howto"><kbd>H</kbd> Rules</button>
        <button class="btn" data-act="quit"><kbd>Q</kbd> Abandon heist</button>
      </div>
    </div>`, actions);
}

/** The end of the heist: escaped or busted, total loot, and every vault's words. */
export function showEnd(heist, best, actions) {
  const escaped = heist.ended === 'escaped';
  const rows = heist.vaults.map((vault, index) => {
    const result = heist.results[index];
    if (!result) return `<tr><td>${index + 1}. ${vault.name}</td><td class="words miss">${index === heist.results.length ? `alarm! the code was ${vault.answers.join(' · ')}` : 'never reached'}</td><td>–</td><td>–</td></tr>`;
    return `<tr><td>${index + 1}. ${result.name}</td><td class="words">${result.words.join(' · ')}</td><td>${result.moves} / ${result.par}</td><td class="st">${'★'.repeat(result.stars)}</td></tr>`;
  }).join('');
  const stars = heist.results.reduce((sum, r) => sum + r.stars, 0);
  show(`
    <div class="card">
      <h1 class="${escaped ? 'good' : 'bad'}">${escaped ? 'CLEAN GETAWAY!' : 'BUSTED!'}</h1>
      <p class="lede">${escaped ? `All six vaults open with ${formatClock(heist.clock)} to spare.` : `The alarm caught you at vault ${heist.results.length + 1}. You keep what you carried out.`}</p>
      <div class="stats">
        <div class="stat"><small>TOTAL LOOT</small><b>${formatLoot(heist.loot)}</b></div>
        <div class="stat"><small>VAULTS</small><b>${heist.results.length} / ${heist.vaults.length}</b></div>
        <div class="stat"><small>STARS</small><b>${stars} / ${heist.vaults.length * 3}</b></div>
        <div class="stat"><small>BEST</small><b>${formatLoot(Math.max(best, heist.loot))}</b></div>
      </div>
      <table class="results"><tr><th>VAULT</th><th>WORDS THAT OPENED IT</th><th>TURNS / PAR</th><th>STARS</th></tr>${rows}</table>
      <div class="buttons">
        <button class="btn primary" data-act="again"><kbd>Enter</kbd> New heist</button>
        <button class="btn" data-act="title"><kbd>T</kbd> Title</button>
      </div>
    </div>`, actions, true);
}
