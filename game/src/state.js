// Game state: ladder generation (BFS over one-letter neighbours), guess
// validation, scoring, timer and hearts. No DOM here — pure logic.
import { CONFIG } from './config.js';
import { WORDS, WORD_SET, THEME_SETS, THEME_NAMES } from './words.js';
import { mulberry32, pick, shuffle } from './random.js';

// Words that differ by exactly one letter.
export function neighbours(word) {
  const out = [];
  for (let i = 0; i < CONFIG.WORD_LEN; i++) {
    for (let c = 0; c < 26; c++) {
      const ch = String.fromCharCode(65 + c);
      if (ch === word[i]) continue;
      const w = word.slice(0, i) + ch + word.slice(i + 1);
      if (WORD_SET.has(w)) out.push(w);
    }
  }
  return out;
}

// Shortest path (BFS) from start to target; null when unreachable.
export function shortestPath(start, target) {
  if (start === target) return [start];
  const prev = new Map([[start, null]]);
  const queue = [start];
  for (let qi = 0; qi < queue.length; qi++) {
    const w = queue[qi];
    for (const n of neighbours(w)) {
      if (prev.has(n)) continue;
      prev.set(n, w);
      if (n === target) {
        const path = [target];
        let cur = target;
        while (prev.get(cur) !== null) { cur = prev.get(cur); path.unshift(cur); }
        return path;
      }
      queue.push(n);
    }
  }
  return null;
}

// Pick a start/target pair whose shortest path is MIN_PATH..MAX_PATH steps.
export function makeLadder(rng) {
  for (let tries = 0; tries < 400; tries++) {
    const start = pick(rng, WORDS);
    const target = pick(rng, WORDS);
    if (start === target) continue;
    const path = shortestPath(start, target);
    if (!path) continue;
    const steps = path.length - 1;
    if (steps >= CONFIG.MIN_PATH && steps <= CONFIG.MAX_PATH) {
      return { start, target, solution: path };
    }
  }
  // Fallback: a hand-checked ladder, always valid.
  return { start: 'COLD', target: 'WARM', solution: ['COLD', 'CORD', 'WORD', 'WARD', 'WARM'] };
}

// Theme for the rung the player is about to climb: only a theme that has at
// least one word one letter away from the current word, so the rung is
// always climbable. Returns null when no theme fits (plain rung instead).
export function pickThemeFor(state) {
  if ((state.rungIndex + 1) % CONFIG.THEME_EVERY !== 0) return null;
  const fits = THEME_NAMES.filter((name) =>
    neighbours(state.current).some((w) => THEME_SETS[name].has(w)));
  if (fits.length === 0) return null;
  return pick(state.rng, fits);
}

// Theme for a rung index (0-based): every 3rd rung (rung 3, 6, ...) is themed.
export function themeForRung(rungIndex, rng) {
  if ((rungIndex + 1) % CONFIG.THEME_EVERY !== 0) return null;
  return pick(rng, THEME_NAMES);
}

export function newGame(seed) {
  const rng = mulberry32(seed);
  const ladder = makeLadder(rng);
  return {
    seed,
    rng,
    screen: 'play',          // 'start' | 'play' | 'win' | 'over'
    ladder,
    rungIndex: 0,            // rungs already climbed in this ladder
    ladderNumber: 1,
    laddersDone: 0,
    current: ladder.start,   // word the player stands on
    chain: [ladder.start],   // words climbed so far
    guess: '',
    message: '',
    messageKind: '',         // 'good' | 'bad' | 'info'
    score: 0,
    streak: 0,
    bestStreak: 0,
    hearts: CONFIG.HEARTS,
    timeLeft: CONFIG.START_TIME,
    theme: themeForRung(0, rng),
    totalGuesses: 0,
    validGuesses: 0,
  };
}

// Validate a guess against the current word, theme and dictionary.
// Returns { ok, reason } — reason is the player-facing message.
export function validateGuess(state, guess) {
  const g = guess.toUpperCase();
  if (g.length !== CONFIG.WORD_LEN) return { ok: false, reason: `Need ${CONFIG.WORD_LEN} letters — you typed ${g.length}.` };
  if (!WORD_SET.has(g)) return { ok: false, reason: `"${g}" is not in the dictionary.` };
  if (g === state.current) return { ok: false, reason: 'That is the word you are standing on.' };
  let diff = 0;
  for (let i = 0; i < CONFIG.WORD_LEN; i++) if (g[i] !== state.current[i]) diff++;
  if (diff !== 1) return { ok: false, reason: `Change exactly ONE letter (you changed ${diff}).` };
  if (state.theme && !THEME_SETS[state.theme].has(g)) {
    return { ok: false, reason: `THEME rung! The word must be ${state.theme.toLowerCase()}.` };
  }
  return { ok: true, reason: '' };
}

// Apply a validated guess; returns true when the ladder was completed.
export function applyGuess(state, guess) {
  const g = guess.toUpperCase();
  state.totalGuesses++;
  state.validGuesses++;
  state.streak++;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  let points = CONFIG.BASE_POINTS + (state.streak - 1) * CONFIG.STREAK_STEP;
  if (state.theme) points += CONFIG.THEME_BONUS;
  state.score += points;
  state.current = g;
  state.chain.push(g);
  state.rungIndex++;
  state.guess = '';
  if (g === state.ladder.target) {
    state.score += CONFIG.LADDER_BONUS;
    state.timeLeft += CONFIG.TIME_PER_LADDER;
    state.laddersDone++;
    state.message = `LADDER DONE! +${CONFIG.LADDER_BONUS} pts, +${CONFIG.TIME_PER_LADDER}s`;
    state.messageKind = 'good';
    return true;
  }
  state.theme = pickThemeFor(state);
  state.message = `+${points} pts — ${state.streak > 1 ? `streak x${state.streak}! ` : ''}Keep climbing!`;
  state.messageKind = 'good';
  return false;
}

export function applyBadGuess(state, reason) {
  state.totalGuesses++;
  state.streak = 0;
  state.hearts--;
  state.guess = '';
  state.message = reason;
  state.messageKind = 'bad';
  if (state.hearts <= 0) state.screen = 'over';
}

export function nextLadder(state) {
  state.ladder = makeLadder(state.rng);
  state.rungIndex = 0;
  state.current = state.ladder.start;
  state.chain = [state.ladder.start];
  state.ladderNumber++;
  state.theme = themeForRung(0, state.rng);
}

export function tick(state) {
  if (state.screen !== 'play') return;
  state.timeLeft--;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = 'over';
  }
}
