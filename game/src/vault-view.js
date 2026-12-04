// Draws the current vault into the page: tumbler drums with their visible rows and half-shown
// neighbours, links between tumblers, the row lamps, and stethoscope marks. Pure DOM, rebuilt
// on every change (a vault is at most five tumblers, so this is cheap).
import { dragChain, letterAt, litRows, rowTexts } from './vault.js';

const $ = (id) => document.getElementById(id);
const WHEEL_GAP_MS = 150;
let lastWheel = -Infinity;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Ring indexes that hold this tumbler's code letters (the built answer), for the stethoscope. */
function codeSlots(vault, index) {
  const size = vault.tumblers[index].length;
  const slots = new Set();
  for (let row = 0; row < vault.rows; row += 1) slots.add((vault.solution[index] + row) % size);
  return slots;
}

/** The shortest way round to the code position: "▲ 2", "▼ 1" or "set". */
function hintLabel(vault, index) {
  const size = vault.tumblers[index].length;
  const ahead = (((vault.solution[index] - vault.offsets[index]) % size) + size) % size;
  if (ahead === 0) return 'set ✓';
  return ahead <= size / 2 ? `▲ ${ahead}` : `▼ ${size - ahead}`;
}

/** One tumbler's drum: a peek letter above, the window rows, a peek letter below. */
function drawDrum(vault, index, lit, roll) {
  const size = vault.tumblers[index].length;
  const hinted = vault.hints.has(index);
  const code = hinted ? codeSlots(vault, index) : null;
  const drum = el('div', 'drum');
  const strip = el('div', 'strip');
  if (roll) strip.classList.add(roll > 0 ? 'roll-up' : 'roll-down');
  for (let row = -1; row <= vault.rows; row += 1) {
    const inWindow = row >= 0 && row < vault.rows;
    const cell = el('div', inWindow ? 'cell row' : 'cell peek', letterAt(vault, index, row));
    if (inWindow && lit[row]) cell.classList.add('lit');
    const slot = (((vault.offsets[index] + row) % size) + size) % size;
    if (code && code.has(slot)) cell.classList.add('code');
    strip.append(cell);
  }
  drum.append(strip);
  return drum;
}

/** The whole ring in small type, the letters now in the window highlighted, so turns can be planned. */
function drawRing(vault, index) {
  const size = vault.tumblers[index].length;
  const code = vault.hints.has(index) ? codeSlots(vault, index) : null;
  const strip = el('div', 'ring');
  for (let step = -1; step < size - 1; step += 1) {
    const inWindow = step >= 0 && step < vault.rows;
    const span = el('span', inWindow ? 'on' : '', letterAt(vault, index, step));
    const slot = (((vault.offsets[index] + step) % size) + size) % size;
    if (code && code.has(slot)) span.classList.add('code');
    strip.append(span);
  }
  return strip;
}

/**
 * Rebuild the vault display. `rolled` maps tumbler index to the direction it just turned, so
 * those drums animate; `onTurn(index, direction)` and `onSelect(index)` wire up the mouse.
 */
export function drawVault(vault, selected, rolled, onTurn, onSelect) {
  const host = $('tumblers');
  host.replaceChildren();
  host.style.setProperty('--rows', String(vault.rows));
  const preferred = vault.tumblers.length <= 3 && vault.rows <= 2 ? 104 : vault.tumblers.length <= 4 ? 92 : 84;
  // Fit the window to the door's height: buttons, ring strip, tag and toast take about 310px.
  const room = Math.floor((document.getElementById('door').clientHeight - 310) / (vault.rows + 1));
  const cell = Math.max(48, Math.min(preferred, room || preferred));
  host.style.setProperty('--cell', `${cell}px`);
  const lit = litRows(vault);
  const drags = dragChain(vault, selected).length - 1;
  vault.tumblers.forEach((_, index) => {
    const col = el('div', 'tumbler-col');
    if (index === selected) col.classList.add('selected');
    const up = el('button', 'turn up', '▲');
    up.title = 'Turn up';
    up.addEventListener('click', (event) => { event.stopPropagation(); onTurn(index, 1); });
    const down = el('button', 'turn down', '▼');
    down.title = 'Turn down';
    down.addEventListener('click', (event) => { event.stopPropagation(); onTurn(index, -1); });
    const drum = drawDrum(vault, index, lit, rolled.get(index) ?? 0);
    col.addEventListener('click', () => onSelect(index));
    col.addEventListener('wheel', (event) => {
      event.preventDefault();
      // Trackpads send a burst of wheel events per swipe: one turn per 150 ms at most.
      if (event.timeStamp - lastWheel < WHEEL_GAP_MS || Math.abs(event.deltaY) < 4) return;
      lastWheel = event.timeStamp;
      onTurn(index, event.deltaY > 0 ? -1 : 1);
    }, { passive: false });
    const tag = el('div', 'tag', index === selected && drags > 0 ? `#${index + 1} drags ${drags}` : `#${index + 1}`);
    col.append(up, drum, down, drawRing(vault, index), tag);
    if (vault.hints.has(index)) col.append(el('div', 'badge', hintLabel(vault, index)));
    host.append(col);
    if (index < vault.tumblers.length - 1 && vault.links[index]) {
      const link = el('div', 'linker');
      link.append(el('small', '', 'LINK'), el('div', 'bar'), el('span', '', '➜'));
      host.append(link);
    }
  });
  host.append(drawLamps(vault, lit));
}

/** The lamp column: one lamp per row with the text that row spells now. */
function drawLamps(vault, lit) {
  const wrap = el('div', 'lamps');
  const inner = el('div', 'lamp-wrap');
  rowTexts(vault).forEach((text, row) => {
    const lamp = el('div', lit[row] ? 'lamp lit' : 'lamp');
    lamp.append(el('i'), el('span', '', lit[row] ? `${text} ✓` : text));
    inner.append(lamp);
  });
  wrap.append(inner);
  return wrap;
}
