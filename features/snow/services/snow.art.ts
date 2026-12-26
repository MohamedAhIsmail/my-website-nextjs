import type { Ball, Bank, Lump, SnowTheme } from "../types/snow.types";

export const STEP = 4;
/* How far in from the sides of an element its snow begins. */
export const EDGE = 2;

export const LIGHT: SnowTheme = {
  flake: "#8ea3bb",
  snow: [212, 223, 236],
  outline: "rgb(60 80 110 / 0.28)",
  shade: "rgb(70 100 145 / 0.3)",
  light: "rgb(255 255 255 / 0.65)",
};
export const DARK: SnowTheme = {
  flake: "#d6d6d4",
  snow: [232, 232, 229],
  outline: "rgb(0 0 0 / 0.3)",
  shade: "rgb(58 76 108 / 0.36)",
  light: "rgb(255 255 255 / 0.4)",
};

const TILE = 160;
const FULL_TURN = Math.PI * 2;

/* Rough paper: fine noise with a few broad, faint patches. */
export function paperTexture(
  context: CanvasRenderingContext2D,
  { snow }: SnowTheme,
) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = TILE;
  const paint = tile.getContext("2d")!;
  const image = paint.createImageData(TILE, TILE);
  const wave = (value: number, turns: number) =>
    Math.sin((value / TILE) * FULL_TURN * turns);

  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const patch = wave(x, 2) * wave(y, 3) + wave(x + y, 1);
      const speck = Math.random() < 0.06 ? -14 : 0;
      const tone = patch * 3 + (Math.random() - 0.5) * 12 + speck;
      const at = (y * TILE + x) * 4;
      snow.forEach((channel, i) => (image.data[at + i] = channel + tone));
      image.data[at + 3] = 255;
    }
  }
  paint.putImageData(image, 0, 0);
  return context.createPattern(tile, "repeat")!;
}

/* Rises from 0 at the sides to 1, along a quarter circle. */
export function rounding(x: number, width: number) {
  const inset = Math.max(Math.min(x, width - x) - EDGE, 0);
  return Math.sqrt(1 - (1 - Math.min(inset / 18, 1)) ** 2);
}

/* How far a rounded corner has curved down, this far in from the side. */
export function cornerDrop({ corner, width }: Bank, x: number) {
  const inset = Math.min(x, width - x);
  if (inset >= corner) return 0;
  return corner - Math.sqrt(corner ** 2 - (corner - Math.max(inset, 0)) ** 2);
}

function traceBank(context: CanvasRenderingContext2D, bank: Bank) {
  const { heights, width } = bank;
  const last = heights.length - 1;
  const isFloor = bank.element === null;
  const xOf = (i: number) => (i === last ? width - EDGE : EDGE + i * STEP);
  const sideDrop = cornerDrop(bank, EDGE);
  const topOf = (i: number) =>
    sideDrop * (1 - rounding(xOf(i), width)) - heights[i];
  /* The underside sags a little over the edge, more where snow is deep. */
  const undersideOf = (i: number) =>
    cornerDrop(bank, xOf(i)) +
    Math.min(heights[i] * 0.24, 4.5) * (0.8 + Math.sin(i * 0.27) * 0.3);

  context.beginPath();
  context.moveTo(isFloor ? 0 : xOf(0), topOf(0));
  for (let i = 1; i <= last; i++) {
    const middleX = (xOf(i - 1) + xOf(i)) / 2;
    const middleY = (topOf(i - 1) + topOf(i)) / 2;
    context.quadraticCurveTo(xOf(i - 1), topOf(i - 1), middleX, middleY);
  }
  context.lineTo(isFloor ? width : xOf(last), topOf(last));
  if (isFloor) {
    context.lineTo(width, 4);
    context.lineTo(0, 4);
  } else {
    for (let i = last; i >= 0; i--) context.lineTo(xOf(i), undersideOf(i));
  }
  context.closePath();
}

export function drawBank(
  context: CanvasRenderingContext2D,
  bank: Bank,
  texture: CanvasPattern,
  theme: SnowTheme,
) {
  const deepest = bank.heights.reduce((a, b) => Math.max(a, b), 1);
  context.save();
  context.translate(bank.left, bank.top);
  traceBank(context, bank);
  context.strokeStyle = theme.outline;
  context.lineWidth = 1.5;
  context.stroke();
  context.fillStyle = texture;
  context.fill();
  /* Lit from above, so that heaps and hollows read as depth. */
  const shading = context.createLinearGradient(0, -deepest, 0, 6);
  shading.addColorStop(0, theme.light);
  shading.addColorStop(0.45, "rgb(255 255 255 / 0)");
  shading.addColorStop(1, theme.shade);
  context.fillStyle = shading;
  context.fill();
  context.restore();
}

export function drawBall(
  context: CanvasRenderingContext2D,
  ball: Ball,
  texture: CanvasPattern,
  theme: SnowTheme,
) {
  const { bumps, radius, squash } = ball;
  const count = bumps.length;
  const point = (i: number) => {
    const angle = (i / count) * FULL_TURN;
    const reach = radius * bumps[i % count];
    return [Math.cos(angle) * reach, Math.sin(angle) * reach] as const;
  };

  context.save();
  /* Flattened against whatever it lies on, not around its middle. */
  context.translate(ball.x, ball.y + radius);
  context.scale(1 + squash * 0.7, 1 - squash);
  context.translate(0, -radius);

  context.save();
  context.rotate(ball.angle);
  context.beginPath();
  for (let i = 0; i <= count; i++) {
    const [x, y] = point(i);
    const [nextX, nextY] = point(i + 1);
    const middle = [(x + nextX) / 2, (y + nextY) / 2] as const;
    if (i === 0) context.moveTo(...middle);
    else context.quadraticCurveTo(x, y, ...middle);
  }
  context.closePath();
  context.fillStyle = texture;
  context.fill();
  context.strokeStyle = theme.outline;
  context.lineWidth = 0.75;
  context.stroke();
  context.restore();

  /* The light stays above while the ball rolls. */
  const shading = context.createRadialGradient(
    -radius * 0.35,
    -radius * 0.4,
    radius * 0.1,
    -radius * 0.1,
    -radius * 0.1,
    radius * 1.15,
  );
  shading.addColorStop(0, theme.light);
  shading.addColorStop(0.5, "rgb(255 255 255 / 0)");
  shading.addColorStop(1, theme.shade);
  context.fillStyle = shading;
  context.beginPath();
  context.arc(0, 0, radius * 0.98, 0, FULL_TURN);
  context.fill();
  context.restore();
}

export function drawLump(
  context: CanvasRenderingContext2D,
  { x, y, size, angle, corners }: Lump,
  texture: CanvasPattern,
  theme: SnowTheme,
) {
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.beginPath();
  /* Curves through the middle of each side round the corners off. */
  const corner = (i: number) => {
    const turn = (i / corners.length) * FULL_TURN;
    const reach = corners[i % corners.length] * size * 1.12;
    return [Math.cos(turn) * reach, Math.sin(turn) * reach];
  };
  for (let i = 0; i <= corners.length; i++) {
    const [fromX, fromY] = corner(i);
    const [toX, toY] = corner(i + 1);
    const middleX = (fromX + toX) / 2;
    const middleY = (fromY + toY) / 2;
    if (i === 0) context.moveTo(middleX, middleY);
    else context.quadraticCurveTo(fromX, fromY, middleX, middleY);
  }
  context.closePath();
  context.lineJoin = "round";
  context.strokeStyle = theme.outline;
  context.lineWidth = 0.75;
  context.stroke();
  context.fillStyle = texture;
  context.fill();
  context.restore();
}

/* Twigs for arms, drawn behind the ball that carries them. */
export function drawArms(
  context: CanvasRenderingContext2D,
  body: Ball,
  dressed: number,
) {
  const { radius } = body;
  context.save();
  context.translate(body.x, body.y - radius * 0.25);
  context.strokeStyle = "#7a5a41";
  context.lineCap = "round";
  context.lineWidth = Math.max(radius * 0.1, 1.4);
  for (const side of [-1, 1]) {
    const reach = side * radius * (0.7 + dressed * 1.05);
    const lift = -radius * 0.75 * dressed;
    context.beginPath();
    context.moveTo(side * radius * 0.6, 0);
    context.lineTo(reach, lift);
    context.moveTo(reach * 0.78, lift * 0.72);
    context.lineTo(reach * 0.86, lift * 1.2);
    context.stroke();
  }
  context.restore();
}

/* A face for the top ball, with a scarf below it and buttons on the body. */
export function drawFace(
  context: CanvasRenderingContext2D,
  head: Ball,
  body: Ball,
  dressed: number,
) {
  const { radius } = head;
  const dot = (x: number, y: number, size: number) => {
    context.beginPath();
    context.arc(x, y, size * dressed, 0, FULL_TURN);
    context.fill();
  };

  context.save();
  context.translate(head.x, head.y);
  context.fillStyle = "#2b2a28";
  dot(-radius * 0.36, -radius * 0.22, Math.max(radius * 0.11, 1.2));
  dot(radius * 0.36, -radius * 0.22, Math.max(radius * 0.11, 1.2));
  for (let i = -2; i <= 2; i++) {
    dot(i * radius * 0.17, radius * (0.5 - i * i * 0.04), radius * 0.055);
  }
  context.fillStyle = "#dd7a3c";
  context.beginPath();
  context.moveTo(-radius * 0.08, -radius * 0.04);
  context.lineTo(radius * 0.85 * dressed, radius * 0.18);
  context.lineTo(-radius * 0.04, radius * 0.24);
  context.fill();

  context.strokeStyle = "#b4493c";
  context.lineCap = "round";
  context.lineWidth = radius * 0.3;
  context.globalAlpha = dressed;
  context.beginPath();
  context.moveTo(-radius * 0.66, radius * 0.76);
  context.quadraticCurveTo(0, radius * 1.12, radius * 0.66, radius * 0.76);
  context.moveTo(radius * 0.42, radius * 0.95);
  context.lineTo(radius * 0.52, radius * 1.5);
  context.stroke();
  context.restore();

  context.fillStyle = "#2b2a28";
  dot(body.x, body.y + body.radius * 0.08, body.radius * 0.09);
  dot(body.x, body.y + body.radius * 0.42, body.radius * 0.09);
}
