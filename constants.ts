
export const GRID_SIZE = 9;
export const GAME_DURATION_SECONDS = 60;
export const MAX_MISTAKES = 3;

// Progress thresholds (0-100 scale)
export const RAW_TO_COOKING_A_THRESHOLD = 5;
export const COOKING_A_TO_PERFECT_A_THRESHOLD = 60;
export const PERFECT_A_TO_COOKING_B_THRESHOLD = 80; // After this, it's considered overcooked for side A
export const COOKING_B_TO_PERFECT_B_THRESHOLD = 60;
export const PERFECT_B_TO_BURNT_THRESHOLD = 80; // After this, it's considered overcooked for side B
export const BURNT_THRESHOLD = 100;

// Interval delays in milliseconds
export const GAME_TICK_MS = 100;
export const SPAWN_CHANCE_PERCENT = 5;
