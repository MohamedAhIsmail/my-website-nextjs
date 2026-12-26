/* Positions are in page pixels, so snow stays put while the page scrolls. */

export interface Flake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  depth: number;
  phase: number;
  spin: number;
}

/* Loose powder. With a target, it is on its way into that ball. */
export interface Crumb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  target: Ball | null;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /* What is drawn now, always easing towards the size it should have. */
  radius: number;
  size: number;
  angle: number;
  /* Bumps around the edge, so that no two balls are the same. */
  bumps: number[];
  /* How flattened it is by a landing, and how fast that is changing. */
  squash: number;
  squashSpeed: number;
  /* The ball this one is stacked on, and the snow it lies on. */
  base: Ball | null;
  bank: Bank | null;
  isResting: boolean;
  /* Broken loose: turns into a heap wherever it lands. */
  isFragile: boolean;
  /* Seconds left of falling apart into a heap, or 0. */
  spreading: number;
  /* From 0 to 1, as a snowman's face and arms appear. */
  dressed: number;
  idle: number;
}

/* The snow lying on the top edge of one element, or along the floor. */
export interface Bank {
  element: Element | null;
  left: number;
  top: number;
  width: number;
  corner: number;
  heights: Float32Array;
  limits: Float32Array;
  isSeen: boolean;
  isReady: boolean;
  /* Scraped snow that is not yet enough for a ball. */
  loose: number;
}

export interface SnowTheme {
  flake: string;
  snow: readonly [number, number, number];
  outline: string;
  shade: string;
  light: string;
}
