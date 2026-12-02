// RUNG RUSH config: every tunable number in one place.
export const CONFIG = {
  WORD_LEN: 4,
  LADDERS_TO_WIN: 5,
  START_TIME: 90,          // seconds on the clock
  TIME_PER_LADDER: 10,     // bonus seconds per completed ladder
  HEARTS: 3,               // wrong guesses allowed
  THEME_EVERY: 3,          // every 3rd rung is a theme rung
  MIN_PATH: 4,             // ladder start->target shortest path
  MAX_PATH: 5,
  BASE_POINTS: 100,        // per valid rung
  LADDER_BONUS: 250,       // per completed ladder
  STREAK_STEP: 25,         // extra points per streak step
  THEME_BONUS: 50,         // extra points for a theme rung
  THEMES: ['ANIMAL', 'FOOD', 'COLOUR', 'BODY', 'SKY'],
};

export const THEME_COLORS = {
  ANIMAL: '#e07b39',
  FOOD: '#4caf50',
  COLOUR: '#8e44ad',
  BODY: '#c0392b',
  SKY: '#2980b9',
};
