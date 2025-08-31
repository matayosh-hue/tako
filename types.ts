
export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum TakoyakiStatus {
  EMPTY = 'EMPTY',
  RAW = 'RAW',
  COOKING_SIDE_A = 'COOKING_SIDE_A',
  PERFECT_A = 'PERFECT_A', // The window to flip
  COOKING_SIDE_B = 'COOKING_SIDE_B',
  PERFECT_B = 'PERFECT_B', // The window to serve
  SERVED = 'SERVED',
  BURNT = 'BURNT',
}

export interface Takoyaki {
  id: number;
  status: TakoyakiStatus;
  progress: number; // 0-100, cooking progress for the current side
  cookSpeed: number; // multiplier for varied cooking times
}
