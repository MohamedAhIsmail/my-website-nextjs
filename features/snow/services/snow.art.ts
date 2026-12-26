import type { Ball, Bank, SnowTheme } from "../types/snow.types";

export const STEP = 4;
/* How far in from the sides of an element its snow begins. */
export const EDGE = 2;

export const LIGHT: SnowTheme = {
  flake: "#8ea3bb",
  snow: [205, 217, 231],
  shadow: "rgb(60 80 110 / 0.28)",
};
export const DARK: SnowTheme = {
  flake: "#d6d6d4",
  snow: [232, 232, 229],
  shadow: "rgb(0 0 0 / 0.35)",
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
  const { heights } = bank;
  const last = heights.length - 1;
  const xOf = (i: number) =>
    i === last ? bank.width - EDGE : EDGE + i * STEP;
  const sideDrop = cornerDrop(bank, EDGE);
  const topOf = (i: number) =>
    sideDrop * (1 - rounding(xOf(i), bank.width)) - heights[i];
  /* The underside sags a little over the edge, more where snow is deep. */
  const undersideOf = (i: number) =>
    cornerDrop(bank, xOf(i)) +
    Math.min(heights[i] * 0.24, 4.5) * (0.8 + Math.sin(i * 0.27) * 0.3);

  context.beginPath();
  context.moveTo(xOf(0), topOf(0));
  for (let i = 1; i <= last; i++) {
    const middleX = (xOf(i - 1) + xOf(i)) / 2;
    const middleY = (topOf(i - 1) + topOf(i)) / 2;
    context.quadraticCurveTo(xOf(i - 1), topOf(i - 1), middleX, middleY);
  }
  context.lineTo(xOf(last), topOf(last));
  for (let i = last; i >= 0; i--) context.lineTo(xOf(i), undersideOf(i));
  context.closePath();
}

export function drawBank(
  context: CanvasRenderingContext2D,
  bank: Bank,
  texture: CanvasPattern,
  theme: SnowTheme,
) {
  context.save();
  context.translate(bank.left, bank.top);
  traceBank(context, bank);
  context.save();
  context.translate(0, 1.5);
  context.fillStyle = theme.shadow;
  context.fill();
  context.restore();
  traceBank(context, bank);
  context.fillStyle = texture;
  context.fill();
  context.restore();
}

export function drawBall(
  context: CanvasRenderingContext2D,
  ball: Ball,
  texture: CanvasPattern,
  theme: SnowTheme,
) {
  const { bumps, radius } = ball;
  const count = bumps.length;
  const point = (i: number) => {
    const angle = (i / count) * FULL_TURN;
    const reach = radius * bumps[i % count];
    return [Math.cos(angle) * reach, Math.sin(angle) * reach] as const;
  };

  context.save();
  context.translate(ball.x, ball.y);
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
  context.strokeStyle = theme.shadow;
  context.lineWidth = 0.75;
  context.stroke();
  context.restore();
}

/* Two eyes and a carrot, for the head of a finished snowman. */
export function drawFace(context: CanvasRenderingContext2D, head: Ball) {
  const { x, y, radius } = head;
  context.fillStyle = "#2b2a28";
  for (const side of [-1, 1]) {
    context.beginPath();
    context.arc(
      x + side * radius * 0.34,
      y - radius * 0.2,
      Math.max(radius * 0.11, 1.1),
      0,
      FULL_TURN,
    );
    context.fill();
  }
  context.fillStyle = "#d9773f";
  context.beginPath();
  context.moveTo(x - radius * 0.08, y);
  context.lineTo(x + radius * 0.75, y + radius * 0.2);
  context.lineTo(x - radius * 0.04, y + radius * 0.28);
  context.fill();
}
