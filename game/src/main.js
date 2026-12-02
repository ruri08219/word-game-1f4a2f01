// Bootstrap: builds state, renders, wires input. ?shot=start|play|end&seed=N
// renders a fixed screenshot scene; no ?shot= means the live playable game.
import { newGame, applyGuess, neighbours } from './state.js';
import { THEME_SETS } from './words.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { readParams } from './random.js';
import { CONFIG } from './config.js';

const root = document.getElementById('app');
const { shot, seed } = readParams(window.location.search);

function mount(state) {
  render(state, root);
  return bindInput(state, root, {
    rerender: () => render(state, root),
    // START CLIMBING / PLAY AGAIN must actually start playing: a fresh game
    // always begins on the play screen. (Before this fix restart() forced
    // screen 'start', so the start button only re-rolled the how-to screen
    // and the live game could never be entered at all — a dead control.)
    restart: () => {
      const fresh = newGame((seed + Date.now()) % 100000);
      fresh.screen = 'play';
      Object.assign(state, fresh);
      render(state, root);
    },
  });
}

// Stage a dense mid-game moment: climb two valid rungs along the ladder's own
// solution, then show the player halfway through typing the next rung.
function stagePlay(state) {
  const path = state.ladder.solution;
  const climbed = Math.min(2, path.length - 2);
  for (let i = 1; i <= climbed; i++) applyGuess(state, path[i]);
  // The next rung is a THEME rung whenever state.theme is set (every 3rd
  // rung): the staged guess must be a word the game itself would accept, so
  // pick a theme word one letter from the current word. Staging the next
  // solution word here used to show letters the theme rule would reject
  // (e.g. "DE" toward DEAD on an ANIMAL rung), which contradicts the badge.
  let next;
  if (state.theme) {
    const options = neighbours(state.current).filter((w) => THEME_SETS[state.theme].has(w));
    next = options.length > 0 ? options[0] : path[climbed + 1];
  } else {
    next = path[climbed + 1];
  }
  state.guess = next.slice(0, 2);
  // Keep the message applyGuess() already set: it carries the real points
  // of the last climb (base + streak + theme bonus). A hardcoded message
  // here used to claim "+100 pts" when the climb actually scored +125.
  return state;
}

if (shot === 'start') {
  const state = newGame(seed);
  state.screen = 'start';
  render(state, root);
} else if (shot === 'play') {
  render(stagePlay(newGame(seed)), root);
} else if (shot === 'end') {
  const state = newGame(seed);
  state.screen = 'win';
  state.score = 3250;
  state.laddersDone = CONFIG.LADDERS_TO_WIN;
  state.bestStreak = 7;
  state.validGuesses = 23;
  state.totalGuesses = 26;
  state.timeLeft = 34;
  render(state, root);
} else {
  const state = newGame(seed);
  state.screen = 'start';
  mount(state);
}
