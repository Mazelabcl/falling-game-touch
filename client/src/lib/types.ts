export interface GameConfig {
  gameSpeed: number; // 1-10 scale
  playTime: number; // seconds
  pointsToWin: number;
  fallingSpeed: number; // 1-10 scale
}

export interface FallingObject {
  id: string;
  x: number;
  y: number;
  vx: number; // velocity x
  vy: number; // velocity y
  type: 'good' | 'bad';
  size: number;
  width?: number;
  height?: number;
  imageSrc?: string; // Path to the image for good objects
}

export interface GameState {
  phase: 'start' | 'playing' | 'paused' | 'won' | 'lost';
  score: number;
  timeRemaining: number;
  basketX: number;
  fallingObjects: FallingObject[];
}

export interface BasketCollision {
  x: number;
  y: number;
  width: number;
  height: number;
}
