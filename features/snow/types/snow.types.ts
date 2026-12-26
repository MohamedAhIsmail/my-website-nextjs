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

export interface Crumb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
}

export interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  /* Bumps around the edge, so that no two balls are the same. */
  bumps: number[];
  /* The ball this one is stacked on. */
  base: Ball | null;
  isResting: boolean;
  idle: number;
}

/* The snow lying on the top edge of one element. */
export interface Bank {
  element: Element;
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
  shadow: string;
}
