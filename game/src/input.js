// Keyboard input: turns raw keys into named actions so the game controller never reads key
// codes. Number keys 1-5 pick a tumbler directly.

const KEY_ACTIONS = {
  ArrowLeft: 'left', a: 'left', A: 'left',
  ArrowRight: 'right', d: 'right', D: 'right',
  ArrowUp: 'up', w: 'up', W: 'up',
  ArrowDown: 'down', s: 'down', S: 'down',
  h: 'hint', H: 'hint',
  Escape: 'pause', p: 'pause', P: 'pause',
  Enter: 'confirm', ' ': 'confirm',
  q: 'quit', Q: 'quit',
  t: 'title', T: 'title',
  m: 'mute', M: 'mute',
};

/** Call `onAction(action, number)` for each mapped key press; returns a function that unbinds. */
export function bindKeys(onAction) {
  function listener(event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^[1-5]$/.test(event.key)) {
      event.preventDefault();
      onAction('pick', Number(event.key) - 1);
      return;
    }
    const action = KEY_ACTIONS[event.key];
    if (action === undefined) return;
    event.preventDefault();
    onAction(action, 0);
  }
  window.addEventListener('keydown', listener);
  return () => window.removeEventListener('keydown', listener);
}
