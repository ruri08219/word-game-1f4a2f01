// Input: keyboard + on-screen keys, and the 1-second clock.
// Calls back into main.js through the handlers object.
import { CONFIG } from './config.js';
import { validateGuess, applyGuess, applyBadGuess, nextLadder, tick } from './state.js';

export function bindInput(state, root, handlers) {
  const onKey = (ev) => {
    if (state.screen !== 'play') {
      if (ev.key === 'Enter' && (state.screen === 'start' || state.screen === 'win' || state.screen === 'over')) {
        handlers.restart();
      }
      return;
    }
    handleKey(state, ev.key, handlers);
  };
  document.addEventListener('keydown', onKey);

  root.addEventListener('click', (ev) => {
    const t = ev.target;
    if (t.id === 'start-btn' || t.id === 'restart-btn') { handlers.restart(); return; }
    const keyBtn = t.closest ? t.closest('[data-key]') : null;
    if (keyBtn && state.screen === 'play') {
      const k = keyBtn.dataset.key;
      handleKey(state, k === 'ENTER' ? 'Enter' : k === 'BACK' ? 'Backspace' : k, handlers);
    }
  });

  const timer = setInterval(() => {
    if (state.screen !== 'play') return;
    tick(state);
    handlers.rerender();
  }, 1000);
  return () => { clearInterval(timer); document.removeEventListener('keydown', onKey); };
}

function handleKey(state, key, handlers) {
  if (/^[a-zA-Z]$/.test(key)) {
    if (state.guess.length < CONFIG.WORD_LEN) {
      state.guess += key.toUpperCase();
      handlers.rerender();
    }
    return;
  }
  if (key === 'Backspace') {
    state.guess = state.guess.slice(0, -1);
    handlers.rerender();
    return;
  }
  if (key === 'Enter') {
    if (state.guess.length !== CONFIG.WORD_LEN) {
      state.message = `Type ${CONFIG.WORD_LEN} letters first!`;
      state.messageKind = 'bad';
      handlers.rerender();
      return;
    }
    const check = validateGuess(state, state.guess);
    if (!check.ok) {
      applyBadGuess(state, check.reason);
      handlers.rerender();
      return;
    }
    const done = applyGuess(state, state.guess);
    if (done) {
      if (state.laddersDone >= CONFIG.LADDERS_TO_WIN) {
        state.screen = 'win';
      } else {
        nextLadder(state);
      }
    }
    handlers.rerender();
  }
}
