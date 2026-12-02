// Renderer: builds every screen from state into #app. No game logic here.
import { CONFIG, THEME_COLORS } from './config.js';

const LETTERS = 'QWERTYUIOPASDFGHJKLZXCVBNM'.split('');

export function render(state, root) {
  root.innerHTML = '';
  if (state.screen === 'start') root.appendChild(startScreen(state));
  else if (state.screen === 'win') root.appendChild(endScreen(state, true));
  else if (state.screen === 'over') root.appendChild(endScreen(state, false));
  else root.appendChild(playScreen(state));
}

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

function heartsRow(n) {
  const row = el('div', 'hearts');
  for (let i = 0; i < CONFIG.HEARTS; i++) {
    row.appendChild(el('span', 'heart' + (i < n ? '' : ' lost'), i < n ? '♥' : '♡'));
  }
  return row;
}

function hud(state) {
  const h = el('header', 'hud');
  const left = el('div', 'hud-left');
  left.appendChild(el('div', 'logo', '⛰ RUNG RUSH'));
  left.appendChild(el('div', 'hud-sub', `Ladder ${state.ladderNumber} of ${CONFIG.LADDERS_TO_WIN}  •  Rung ${state.rungIndex + 1}`));
  h.appendChild(left);
  const mid = el('div', 'hud-mid');
  const bar = el('div', 'timebar');
  const fill = el('div', 'timefill');
  fill.style.width = Math.max(0, (state.timeLeft / CONFIG.START_TIME) * 100) + '%';
  fill.classList.add(state.timeLeft <= 15 ? 'low' : 'ok');
  bar.appendChild(fill);
  mid.appendChild(bar);
  mid.appendChild(el('div', 'timer', `⏱ ${state.timeLeft}s`));
  h.appendChild(mid);
  const right = el('div', 'hud-right');
  right.appendChild(el('div', 'score', `★ ${state.score}`));
  right.appendChild(el('div', 'streak', `🔥 streak ${state.streak}`));
  right.appendChild(heartsRow(state.hearts));
  h.appendChild(right);
  return h;
}

function ladderView(state) {
  const wrap = el('section', 'ladder');
  const top = el('div', 'ladder-top');
  const startBox = el('div', 'wordbox start');
  startBox.appendChild(el('div', 'wordbox-label', 'START'));
  startBox.appendChild(el('div', 'word', state.ladder.start));
  const arrow = el('div', 'ladder-arrow', '↓ climb ↓');
  const targetBox = el('div', 'wordbox target');
  targetBox.appendChild(el('div', 'wordbox-label', 'TARGET'));
  targetBox.appendChild(el('div', 'word', state.ladder.target));
  top.append(startBox, arrow, targetBox);
  wrap.appendChild(top);
  const chain = el('div', 'chain');
  state.chain.forEach((w, i) => {
    const chip = el('div', 'rung' + (i === state.chain.length - 1 ? ' current' : ''), w);
    chain.appendChild(chip);
    if (i < state.chain.length - 1) chain.appendChild(el('div', 'rung-link', '│'));
  });
  wrap.appendChild(chain);
  if (state.theme) {
    const badge = el('div', 'theme-badge', `★ THEME RUNG: word must be ${state.theme} ★`);
    badge.style.background = THEME_COLORS[state.theme];
    wrap.appendChild(badge);
  } else {
    wrap.appendChild(el('div', 'theme-badge none', 'Change ONE letter to climb — any real word'));
  }
  return wrap;
}

function guessArea(state) {
  const wrap = el('section', 'guess');
  const input = el('div', 'guess-box');
  const shown = (state.guess + '____').slice(0, CONFIG.WORD_LEN);
  for (let i = 0; i < CONFIG.WORD_LEN; i++) {
    input.appendChild(el('span', 'letter' + (state.guess[i] ? ' filled' : ''), shown[i]));
  }
  wrap.appendChild(input);
  const msg = el('div', 'message ' + (state.messageKind || 'info'),
    state.message || 'Type 4 letters, then ENTER — change exactly one letter!');
  wrap.appendChild(msg);
  const kb = el('div', 'keyboard');
  for (const letter of LETTERS) {
    const b = el('button', 'key', letter);
    b.dataset.key = letter;
    b.type = 'button';
    kb.appendChild(b);
  }
  const enter = el('button', 'key wide', '⏎ ENTER');
  enter.dataset.key = 'ENTER';
  enter.type = 'button';
  const back = el('button', 'key wide', '⌫ DEL');
  back.dataset.key = 'BACK';
  back.type = 'button';
  kb.append(enter, back);
  wrap.appendChild(kb);
  const hint = el('div', 'hint', 'Keyboard: type letters • ENTER to climb • BACKSPACE to delete • Mouse: tap the letter keys');
  wrap.appendChild(hint);
  return wrap;
}

function playScreen(state) {
  const s = el('div', 'screen play');
  s.appendChild(hud(state));
  const main = el('main', 'play-main');
  main.appendChild(ladderView(state));
  main.appendChild(guessArea(state));
  s.appendChild(main);
  s.appendChild(el('footer', 'foot', 'RUNG RUSH — change one letter per rung • every 3rd rung is a THEME rung • 5 ladders to win'));
  return s;
}

function startScreen(state) {
  const s = el('div', 'screen start');
  s.appendChild(el('h1', 'title', '⛰ RUNG RUSH'));
  s.appendChild(el('p', 'tagline', 'The word-ladder race with a twist on every 3rd rung!'));
  const rules = el('div', 'rules');
  const items = [
    ['🎯 GOAL', `Climb ${CONFIG.LADDERS_TO_WIN} ladders before the clock runs out. Each ladder: turn the START word into the TARGET word.`],
    ['🪜 HOW', 'Change exactly ONE letter per step. Every step must be a real 4-letter word. Example: COLD → CORD → WORD → WARD → WARM.'],
    ['★ TWIST', 'Every 3rd rung is a THEME rung — the word must belong to the shown theme (ANIMAL, FOOD, COLOUR, BODY or SKY).'],
    ['⏱ CLOCK', `${CONFIG.START_TIME} seconds. Finish a ladder: +${CONFIG.TIME_PER_LADDER}s. Wrong guess: lose a heart (you have ${CONFIG.HEARTS}).`],
    ['★ SCORE', `${CONFIG.BASE_POINTS} pts per rung + streak bonus +${CONFIG.THEME_BONUS} on theme rungs +${CONFIG.LADDER_BONUS} per ladder.`],
    ['⌨️ CONTROLS', 'Type on your keyboard, or tap the on-screen letter keys. ENTER climbs, BACKSPACE deletes.'],
  ];
  for (const [h, t] of items) {
    const row = el('div', 'rule');
    row.appendChild(el('b', '', h));
    row.appendChild(el('span', '', ' ' + t));
    rules.appendChild(row);
  }
  s.appendChild(rules);
  const btn = el('button', 'big-btn', '▶ START CLIMBING');
  btn.id = 'start-btn';
  btn.type = 'button';
  s.appendChild(btn);
  s.appendChild(el('p', 'foot', '5 ladders • 90 seconds • 3 hearts • good luck, climber!'));
  return s;
}

function endScreen(state, won) {
  const s = el('div', 'screen end');
  s.appendChild(el('h1', 'title', won ? '🏆 YOU WIN!' : '💔 GAME OVER'));
  s.appendChild(el('p', 'tagline', won
    ? `You climbed all ${CONFIG.LADDERS_TO_WIN} ladders! The mountain is yours.`
    : (state.timeLeft <= 0 ? 'The clock hit zero.' : 'Out of hearts.') + ' The mountain wins this time.'));
  const board = el('div', 'scoreboard');
  const rows = [
    ['Final score', String(state.score)],
    ['Ladders finished', `${state.laddersDone} / ${CONFIG.LADDERS_TO_WIN}`],
    ['Best streak', `x${state.bestStreak}`],
    ['Valid climbs', `${state.validGuesses} / ${state.totalGuesses} guesses`],
    ['Time left', `${state.timeLeft}s`],
  ];
  for (const [k, v] of rows) {
    const row = el('div', 'score-row');
    row.appendChild(el('span', '', k));
    row.appendChild(el('b', '', v));
    board.appendChild(row);
  }
  s.appendChild(board);
  const btn = el('button', 'big-btn', '↻ PLAY AGAIN');
  btn.id = 'restart-btn';
  btn.type = 'button';
  s.appendChild(btn);
  s.appendChild(el('p', 'foot', 'RUNG RUSH — change one letter, climb the mountain.'));
  return s;
}
