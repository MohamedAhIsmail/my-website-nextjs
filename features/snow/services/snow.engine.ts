import type {
  Ball,
  Bank,
  Crumb,
  Flake,
  Lump,
  SnowTheme,
} from "../types/snow.types";
import {
  DARK,
  EDGE,
  LIGHT,
  STEP,
  cornerDrop,
  drawArms,
  drawBall,
  drawBank,
  drawFace,
  drawLump,
  paperTexture,
  rounding,
} from "./snow.art";

const GRAVITY = 1100;
/* Motion runs in equal small steps, whatever the screen's refresh rate. */
const TICK = 1 / 120;
const BANK_DEPTH = 20;
const FLOOR_DEPTH = 30;
const HEAP_DEPTH = 56;
/* The steepest side that snow holds, as rise over run. */
const REPOSE = 0.55;
/* What is left behind when snow is scraped away. */
const RESIDUE = 1.2;
const MIN_RADIUS = 3;
/* Balls grow bigger on the floor than over the text above a card. */
const MAX_RADIUS = 24;
const MAX_FLOOR_RADIUS = 42;
const MAX_BALLS = 16;
const MAX_CRUMBS = 260;
const MAX_LUMPS = 70;
/* Loose snow is packed tighter in a ball. */
const PACKING = 0.55;
/* The least snow that starts to roll, and that a hand picks up. */
const ROLLABLE = 90;
const HANDFUL = 1000;
/* How much snow lands with one flake. */
const FLURRY = 62;
const TALLEST_STACK = 3;
/* Landing faster than this, a ball breaks. */
const BREAK_SPEED = 500;
/* A swipe this fast knocks a snowman down. */
const DEMOLISH_SPEED = 900;
/* Seconds before a forgotten ball starts to melt. */
const BALL_LIFE = 60;
/* Painted beyond the screen, so that a quick scroll shows no gap. */
const MARGIN = 120;
const FLOOR_VIEW = 280;
const MIN_WIDTH = 140;

const INTERACTIVE =
  "a, button, input, textarea, select, label, dialog, [role=button]";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const random = (min: number, max: number) => min + Math.random() * (max - min);

const fallSpeed = (depth: number) => 32 + depth * 44;

const radiusOf = (area: number) => Math.sqrt((area * PACKING) / Math.PI);
const areaOf = (radius: number) => (Math.PI * radius ** 2) / PACKING;

export class SnowEngine {
  private readonly sky: CanvasRenderingContext2D;
  private readonly ground: CanvasRenderingContext2D;
  private readonly floorView: CanvasRenderingContext2D;
  private theme: SnowTheme = DARK;
  private texture!: CanvasPattern;

  private width = 0;
  private height = 0;
  private groundHeight = 0;
  private scroll = 0;

  private flakes: Flake[] = [];
  private crumbs: Crumb[] = [];
  private lumps: Lump[] = [];
  private balls: Ball[] = [];
  private banks: Bank[] = [];
  private floor!: Bank;
  private density = 1;

  private readonly pointer = { x: 0, y: 0, vx: 0, vy: 0, time: 0 };
  private tap = { x: 0, y: 0, time: 0 };
  private held: Ball | null = null;
  /* The one ball the pointer is rolling along, for as long as it keeps
     gathering, and which way it is going. */
  private rolling: { ball: Ball; bank: Bank; way: number } | null = null;
  private lastRolled = 0;
  /* How far the pointer has gone back on itself during a stroke. */
  private backtrack = 0;
  /* The snowman under the pointer when it was pressed. */
  private pressedStack: Ball[] = [];

  private time = 0;
  private unspent = 0;
  private nextSurvey = 0;
  private slowFrames = 0;
  private frame = 0;
  private last = 0;
  private readonly listeners = new AbortController();
  private readonly themeWatcher: MutationObserver;

  /* The sky is fixed behind the page. The ground scrolls with the page and
     the floor lies along the bottom of the screen, both in front of the page
     and letting every click through. */
  constructor(
    skyCanvas: HTMLCanvasElement,
    groundCanvas: HTMLCanvasElement,
    floorCanvas: HTMLCanvasElement,
    private readonly ledges: string,
  ) {
    this.sky = skyCanvas.getContext("2d")!;
    this.ground = groundCanvas.getContext("2d")!;
    this.floorView = floorCanvas.getContext("2d")!;
    this.scroll = window.scrollY;
    this.readTheme();
    this.resize();

    const { signal } = this.listeners;
    const passive = { signal, passive: true };
    window.addEventListener("resize", this.resize, passive);
    window.addEventListener("pointermove", this.onMove, passive);
    window.addEventListener("pointerdown", this.onPress, passive);
    window.addEventListener("pointerup", this.onRelease, passive);
    window.addEventListener("pointercancel", this.onRelease, passive);
    /* While a ball is held, the page neither scrolls nor selects text. */
    const keepStill = (event: Event) => this.held && event.preventDefault();
    window.addEventListener("touchstart", keepStill, {
      signal,
      passive: false,
    });
    window.addEventListener("mousedown", keepStill, { signal });
    document.addEventListener("visibilitychange", this.run, { signal });

    /* A graphics reset hands the canvases back blank and unscaled. */
    for (const canvas of [skyCanvas, groundCanvas, floorCanvas]) {
      canvas.addEventListener("contextrestored", this.repair, { signal });
    }

    this.themeWatcher = new MutationObserver(this.readTheme);
    this.themeWatcher.observe(document.documentElement, {
      attributeFilter: ["class"],
    });
    this.run();
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    this.listeners.abort();
    this.themeWatcher.disconnect();
    this.setCursor("");
  }

  /* ---- Setup ---- */

  private readonly run = () => {
    cancelAnimationFrame(this.frame);
    if (document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  };

  private readonly readTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");
    this.theme = isDark ? DARK : LIGHT;
    this.texture = paperTexture(this.ground, this.theme);
  };

  private readonly repair = () => {
    this.fitLayers();
    this.readTheme();
  };

  private readonly resize = () => {
    const width = document.documentElement.clientWidth;
    /* Phones shrink and grow as their address bar moves: only ever grow, so
       that the canvas is not wiped on every scroll. */
    const height =
      width === this.width
        ? Math.max(this.height, window.innerHeight)
        : window.innerHeight;
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    this.groundHeight = height + MARGIN * 2;

    this.fitLayers();
    if (this.floor?.width !== width) this.layFloor();
    this.fillSky();
  };

  private fillSky() {
    const wanted = Math.round(
      clamp((this.width * this.height) / 8800, 32, 180) * this.density,
    );
    while (this.flakes.length < wanted) {
      this.flakes.push(this.newFlake(random(-this.height * 0.6, 0)));
    }
    this.flakes.length = wanted;
  }

  private fitLayers() {
    const { width } = this;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const fit = (context: CanvasRenderingContext2D, height: number) => {
      const { canvas } = context;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(scale, 0, 0, scale, 0, 0);
    };
    fit(this.sky, this.height);
    fit(this.ground, this.groundHeight);
    fit(this.floorView, FLOOR_VIEW);
  }

  private layFloor() {
    const previous = this.floor;
    this.floor = this.newBank(null, this.width);
    this.floor.top = window.scrollY + window.innerHeight;
    if (!previous) return;
    this.floor.heights.set(
      previous.heights.subarray(0, this.floor.heights.length),
    );
    this.banks = this.banks.filter((bank) => bank !== previous);
    this.banks.push(this.floor);
    for (const ball of this.balls) {
      if (ball.bank === previous) ball.bank = this.floor;
    }
  }

  private newFlake(y = random(-30, -5)): Flake {
    /* Most flakes are far away: small, slow and faint. */
    const depth = Math.random() ** 1.6;
    return {
      x: random(-30, this.width + 30),
      y,
      vx: 0,
      vy: fallSpeed(depth),
      size: 1.1 + depth * 1.7,
      depth,
      phase: random(0, Math.PI * 2),
      spin: random(-1.6, 1.6),
    };
  }

  /* Finds what snow can lie on, keeping the snow that is already there. */
  private survey() {
    const known = new Map(this.banks.map((bank) => [bank.element, bank]));
    const ledges = Array.from(document.querySelectorAll(this.ledges))
      .filter((element) => element.clientWidth >= MIN_WIDTH)
      .map((element) => {
        const { width } = element.getBoundingClientRect();
        const bank = known.get(element);
        if (bank && Math.abs(bank.width - width) < 1) return bank;
        return this.newBank(element, width);
      });
    for (const bank of ledges) {
      if (bank.isSeen && !bank.isReady) bank.isReady = isShown(bank.element!);
    }
    /* The floor comes last, so that snow lands on what is above it first. */
    this.banks = [...ledges, this.floor];
  }

  private newBank(element: Element | null, width: number): Bank {
    const count = Math.floor((width - EDGE * 2) / STEP) + 1;
    const seed = random(0, 100);
    const limits = Float32Array.from({ length: count }, (_, i) => {
      const x = i * STEP;
      if (!element) {
        /* Drifts, long and low. */
        const drift =
          Math.sin(x * 0.0051 + seed) * 0.22 +
          Math.sin(x * 0.013 + seed * 2) * 0.1;
        return FLOOR_DEPTH * (0.76 + drift);
      }
      const rolling =
        0.84 +
        Math.sin(x * 0.011 + seed) * 0.1 +
        Math.sin(x * 0.027 + seed * 2) * 0.06;
      return BANK_DEPTH * rolling * rounding(EDGE + x, width);
    });
    const corner = element
      ? parseFloat(getComputedStyle(element).borderTopLeftRadius) || 0
      : 0;
    return {
      element,
      left: 0,
      top: 0,
      width,
      corner: Math.min(corner, 24),
      heights: new Float32Array(count),
      limits,
      isSeen: !element,
      isReady: !element,
      unrest: 0,
    };
  }

  /* ---- Pointer ---- */

  private readonly onMove = (event: PointerEvent) => {
    const { pointer } = this;
    /* A finger scrolling the page leaves the snow alone. */
    if (event.pointerType === "touch" && !this.held) return;

    const x = event.clientX;
    const y = event.clientY + window.scrollY;
    const seconds = Math.max((event.timeStamp - pointer.time) / 1000, 0.004);
    const isFirst = seconds > 0.25;
    const fromX = isFirst ? x : pointer.x;
    pointer.vx = isFirst ? 0 : clamp((x - fromX) / seconds, -1600, 1600);
    pointer.vy = isFirst ? 0 : clamp((y - pointer.y) / seconds, -1600, 1600);
    Object.assign(pointer, { x, y, time: event.timeStamp });

    if (this.held) return;
    this.setCursor(this.ballAt(x, y) && !isOnControl(event) ? "grab" : "");
    if (isFirst) return;
    if (!this.gather(fromX, x, y)) this.nudge(fromX, x, y);
  };

  private readonly onPress = (event: PointerEvent) => {
    const x = event.clientX;
    const y = event.clientY + window.scrollY;
    this.tap = { x, y, time: event.timeStamp };
    if (event.button !== 0 || isOnControl(event)) return;

    const isTouch = event.pointerType === "touch";
    const ball = this.ballAt(x, y) ?? (isTouch ? null : this.scoop(x, y));
    if (!ball) return;
    const stack = this.stackOf(ball);
    this.pressedStack = stack.length > 1 ? stack : [];
    this.stopRolling();
    this.letGoOf(ball);
    this.held = ball;
    Object.assign(this.pointer, { x, y, vx: 0, vy: 0, time: event.timeStamp });
    this.setCursor("grabbing");
  };

  private readonly onRelease = (event: PointerEvent) => {
    const { held, tap, pressedStack } = this;
    const isStill =
      event.type === "pointerup" &&
      event.timeStamp - tap.time < 300 &&
      Math.hypot(event.clientX - tap.x, event.clientY + scrollY - tap.y) < 8;
    this.held = null;
    this.pressedStack = [];
    if (held) {
      /* It keeps the speed it was carried at, so a flick throws it. */
      held.vx = clamp(held.vx * 0.8, -950, 950);
      held.vy = clamp(held.vy * 0.8, -950, 700);
      held.idle = 0;
      this.setCursor("");
      if (isStill && pressedStack.length) this.demolish(pressedStack, 0);
      return;
    }
    /* Fingers can't plough without scrolling, so a tap pops a ball out. */
    const isTap = isStill && event.pointerType === "touch";
    if (!isTap || isOnControl(event)) return;
    const ball = this.scoop(tap.x, tap.y);
    if (ball) Object.assign(ball, { vx: random(-60, 60), vy: -270 });
  };

  private setCursor(cursor: string) {
    const { style } = document.documentElement;
    if (style.cursor !== cursor) style.cursor = cursor;
  }

  private ballAt(x: number, y: number) {
    return this.balls.findLast(
      (ball) => Math.hypot(ball.x - x, ball.y - y) < ball.radius + 5,
    );
  }

  /* ---- Snow banks ---- */

  private columnAt(bank: Bank, x: number) {
    return clamp(
      Math.round((x - bank.left - EDGE) / STEP),
      0,
      bank.heights.length - 1,
    );
  }

  private spans(bank: Bank, x: number) {
    return bank.isSeen && x >= bank.left && x <= bank.left + bank.width;
  }

  /* Snow only ever gathers where a flake has come down. One flake on screen
     stands for a small flurry of them. */
  private lieDown(flake: Flake, bank: Bank) {
    /* The floor is far wider, so it gets more snow, more thinly spread. */
    const share = bank.element ? 1 : 3.4;
    const area = FLURRY * share * (0.6 + flake.depth);
    const spread = random(9, 17) * (bank.element ? 1 : 2.4);
    const peak = area / (spread * Math.sqrt(2 * Math.PI));
    this.forEachNear(bank, flake.x, spread * 3, (i, distance) => {
      const part = Math.exp(-(distance ** 2) / (2 * spread ** 2));
      const room = clamp(
        1.25 - bank.heights[i] / Math.max(bank.limits[i], 1),
        0,
        1,
      );
      bank.heights[i] += peak * part * room;
    });
    bank.unrest = Math.max(bank.unrest, 0.25);
  }

  private forEachNear(
    bank: Bank,
    x: number,
    reach: number,
    visit: (column: number, distance: number) => void,
  ) {
    const start = this.columnAt(bank, x - reach);
    const end = this.columnAt(bank, x + reach);
    for (let i = start; i <= end; i++) {
      const distance = Math.abs(bank.left + EDGE + i * STEP - x);
      if (distance <= reach) visit(i, distance);
    }
  }

  /* Hollows the snow out around a point, deepest in the middle, and says how
     much there was. */
  private dig(bank: Bank, x: number, reach: number, strength: number) {
    let area = 0;
    bank.unrest = 1;
    this.forEachNear(bank, x, reach, (i, distance) => {
      const taken =
        (bank.heights[i] - RESIDUE) *
        (0.5 + Math.cos((distance / reach) * Math.PI) / 2) *
        strength;
      if (taken <= 0) return;
      bank.heights[i] -= taken;
      area += taken * STEP;
    });
    return area;
  }

  /* Adds snow around a point as a rounded mound. */
  private heap(bank: Bank, x: number, area: number, spread: number) {
    const share = (distance: number) =>
      Math.exp(-(distance ** 2) / (2 * spread ** 2));
    let total = 0;
    this.forEachNear(bank, x, spread * 3, (_, d) => (total += share(d)));
    if (total === 0) return;
    bank.unrest = 1;
    this.forEachNear(bank, x, spread * 3, (i, distance) => {
      const added = (area / STEP) * (share(distance) / total);
      const edge = bank.element ? rounding(EDGE + i * STEP, bank.width) : 1;
      /* The higher it is, the less stays on top: heaps come out rounded. */
      const room = 1 - bank.heights[i] / Math.max(HEAP_DEPTH * edge, 1);
      bank.heights[i] += added * clamp(room * 1.6, 0, 1);
    });
  }

  /* The bank whose snow is under a stroke of the pointer. */
  private bankUnder(fromX: number, x: number, y: number) {
    return this.banks.find((bank) => {
      const right = bank.left + bank.width;
      if (!bank.isSeen || Math.max(fromX, x) < bank.left) return false;
      if (Math.min(fromX, x) > right || y > bank.top + 8) return false;
      const depth = Math.max(
        bank.heights[this.columnAt(bank, x)],
        bank.heights[this.columnAt(bank, fromX)],
      );
      return y >= bank.top - depth - 3;
    });
  }

  /* A loose ball that the pointer is pushing against. */
  private ballAhead(x: number, y: number, way: number) {
    return this.balls.find((ball) => {
      if (!ball.bank || ball.base || this.topOf(ball)) return false;
      const ahead = (ball.x - x) * way;
      return (
        ahead > -ball.radius * 0.3 &&
        ahead < ball.radius + 70 &&
        y > ball.y - ball.radius - 4 &&
        y < ball.bank.top + 8
      );
    });
  }

  /* The pointer gathers snow into a single ball that rolls ahead of it and
     grows for as long as the stroke goes on. */
  private gather(fromX: number, x: number, y: number) {
    const heading = Math.sign(x - fromX);
    const current = this.rolling;
    if (current) {
      const { ball, bank, way } = current;
      /* A shaky hand slips back now and then: that doesn't end the stroke. */
      this.backtrack =
        heading === -way ? this.backtrack + Math.abs(x - fromX) : 0;
      const isLow = y > ball.y - ball.radius - 45 && y < bank.top + 14;
      if (this.backtrack > 14 || !isLow) this.stopRolling();
      else if (heading !== way) return true;
    }
    const way = heading;
    if (way === 0) return false;

    const found = this.rolling ? null : this.ballAhead(x, y, way);
    const bank =
      this.rolling?.bank ?? found?.bank ?? this.bankUnder(fromX, x, y);
    if (!bank) return false;

    let area = 0;
    const steps = clamp(Math.ceil(Math.abs(x - fromX) / 6), 1, 60);
    for (let step = 1; step <= steps; step++) {
      const at = fromX + ((x - fromX) * step) / steps;
      if (this.spans(bank, at)) area += this.dig(bank, at, 18, 0.55);
    }

    if (!this.rolling) {
      if (found) {
        this.rolling = { ball: found, bank, way };
      } else if (area < ROLLABLE) {
        /* Too little to roll: it is only pushed along. */
        this.heap(bank, x + way * 24, area, 9);
        return true;
      } else {
        const ball = this.newBall(x + way * 8, bank.top - 6, area);
        ball.bank = bank;
        this.rolling = { ball, bank, way };
        area = 0;
      }
    }
    const { ball } = this.rolling!;
    this.grow(ball, area);
    ball.idle = 0;
    this.lastRolled = this.time;
    const speed = Math.abs(this.pointer.vx);
    if (Math.random() < speed / 1400) {
      this.puff(x + way * 5, ball.y + ball.radius * 0.6, 2, way * speed * 0.2);
    }
    return true;
  }

  /* The ball rolls on a little by itself. */
  private stopRolling() {
    if (!this.rolling) return;
    const { ball } = this.rolling;
    ball.vx = clamp(ball.vx * 0.4, -130, 130);
    this.rolling = null;
    this.backtrack = 0;
  }

  /* Keeps the rolling ball just ahead of the pointer. */
  private roll(seconds: number) {
    if (!this.rolling) return;
    const { ball, bank, way } = this.rolling;
    if (this.time - this.lastRolled > 0.3 || !this.balls.includes(ball)) {
      this.stopRolling();
      return;
    }
    const goal = this.pointer.x + way * (ball.radius * 0.8 + 7);
    /* Only ever pushed, never pulled back. */
    const missing = Math.max((goal - ball.x) * way, 0);
    const wanted = way * Math.min(missing * 22, 6000);
    ball.vx += (wanted - ball.vx) * (1 - Math.exp(-seconds * 26));
    if (!this.spans(bank, ball.x)) this.stopRolling();
  }

  /* A handful: powder rushes in from around the hand and packs together. */
  private scoop(x: number, y: number) {
    const bank = this.banks.find(
      (each) =>
        this.spans(each, x) &&
        y <= each.top + 6 &&
        y >= each.top - each.heights[this.columnAt(each, x)] - 3,
    );
    if (!bank || bank.heights[this.columnAt(bank, x)] < 5) return null;
    const area = Math.max(this.dig(bank, x, 62, 0.95), HANDFUL);
    const ball = this.newBall(x, y, area);
    for (let i = 0; i < 22; i++) {
      const away = random(-48, 48);
      this.addCrumb({
        x: x + away,
        y: bank.top - random(1, 12),
        vx: away * 1.5,
        vy: random(-150, -30),
        size: random(1, 2.4),
        life: 1,
        target: ball,
      });
    }
    return ball;
  }

  private addCrumb(crumb: Crumb) {
    if (this.crumbs.length < MAX_CRUMBS) this.crumbs.push(crumb);
  }

  private puff(x: number, y: number, amount: number, vx: number, lift = 1) {
    for (let i = 0; i < Math.min(amount, 26); i++) {
      this.addCrumb({
        x: x + random(-9, 9),
        y: y + random(-3, 3),
        vx: vx + random(-85, 85),
        vy: random(-150, -10) * lift,
        size: random(0.6, 2),
        life: random(0.5, 1.3),
        target: null,
      });
    }
  }

  private growBanks(seconds: number) {
    const sink = 1 - Math.exp(-seconds * 0.02);
    const steepest = STEP * REPOSE;
    for (const bank of this.banks) {
      const { heights, limits } = bank;
      if (!bank.isSeen || !bank.isReady) continue;
      for (let i = 0; i < heights.length; i++) {
        heights[i] -= Math.max(heights[i] - limits[i], 0) * sink;
      }
      if (bank.unrest < 0.02) continue;

      const last = heights.length - 1;
      for (let pass = 0; pass < 6; pass++) {
        /* Steep sides slump, both ways in turn so that heaps stay even. */
        const isForward = pass % 2 === 0;
        for (let n = 1; n <= last; n++) {
          const i = isForward ? n : last + 1 - n;
          const rise = heights[i] - heights[i - 1];
          const excess = Math.abs(rise) - steepest;
          if (excess <= 0) continue;
          const slide = Math.sign(rise) * excess * 0.16;
          heights[i] -= slide;
          heights[i - 1] += slide;
        }
        /* Peaks and creases soften, until the snow has come to rest. */
        let before = heights[0];
        for (let i = 1; i < last; i++) {
          const here = heights[i];
          const bend = before - 2 * here + heights[i + 1];
          before = here;
          heights[i] = here + bend * 0.1 * bank.unrest;
        }
      }
      bank.unrest *= Math.exp(-seconds * 1.6);
    }
  }

  /* ---- Snowballs ---- */

  private newBall(x: number, y: number, area: number) {
    if (this.balls.length >= MAX_BALLS) {
      const oldest = this.balls.find((ball) => ball !== this.held);
      if (oldest) this.remove(oldest);
    }
    const ball: Ball = {
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 3,
      size: clamp(radiusOf(area), 4, MAX_RADIUS),
      angle: random(0, Math.PI * 2),
      bumps: Array.from({ length: 13 }, () => random(0.97, 1.04)),
      squash: 0,
      squashSpeed: 0,
      base: null,
      bank: null,
      isResting: false,
      isFragile: false,
      dressed: 0,
      idle: 0,
    };
    this.balls.push(ball);
    return ball;
  }

  private grow(ball: Ball, area: number) {
    const limit = ball.bank?.element ? MAX_RADIUS : MAX_FLOOR_RADIUS;
    const size = Math.hypot(ball.size, radiusOf(area));
    ball.size = Math.max(ball.size, Math.min(size, limit));
  }

  /* Whatever was stacked on this ball is on its own from now on. */
  private letGoOf(ball: Ball) {
    ball.base = null;
    ball.bank = null;
    ball.isResting = false;
    for (const other of this.balls) {
      if (other.base === ball) other.base = null;
    }
  }

  private remove(ball: Ball) {
    this.letGoOf(ball);
    this.balls = this.balls.filter((other) => other !== ball);
  }

  /* Knocks a snowman down: every part tumbles and ends as a heap. */
  private demolish(stack: Ball[], vx: number) {
    stack.forEach((ball, level) => {
      this.letGoOf(ball);
      ball.isFragile = true;
      ball.vx = vx * (0.35 + level * 0.3) + random(-70, 70);
      ball.vy = -random(60, 130) - level * 50;
      this.puff(ball.x, ball.y, ball.radius * 0.6, vx * 0.3);
    });
  }

  private topOf(ball: Ball) {
    return this.balls.find((other) => other.base === ball);
  }

  /* The balls from the ground up to this one. */
  private stackUnder(ball: Ball) {
    const stack = [ball];
    while (stack[0].base) stack.unshift(stack[0].base);
    return stack;
  }

  /* Every ball in the stack this one is part of. */
  private stackOf(ball: Ball) {
    const stack = this.stackUnder(ball);
    for (let top = this.topOf(ball); top; top = this.topOf(top)) {
      stack.push(top);
    }
    return stack;
  }

  /* A passing pointer knocks loose balls about. A stack only minds a hard
     swipe, so that a snowman survives a visitor just reading. */
  private nudge(fromX: number, x: number, y: number) {
    const { vx, vy } = this.pointer;
    const speed = Math.hypot(vx, vy);
    if (speed < 60) return;
    for (const ball of this.balls) {
      /* Measured from the whole stroke: quick ones skip over a ball. */
      const nearest = clamp(ball.x, Math.min(fromX, x), Math.max(fromX, x));
      if (Math.hypot(ball.x - nearest, ball.y - y) > ball.radius + 3) continue;
      const stack = this.stackOf(ball);
      if (stack.length > 1) {
        if (speed > DEMOLISH_SPEED) this.demolish(stack, clamp(vx, -700, 700));
        continue;
      }
      ball.vx += (clamp(vx * 0.6, -480, 480) - ball.vx) * 0.4;
      ball.vy += Math.min(0, clamp(vy * 0.5, -420, 0) - ball.vy) * 0.4;
      ball.idle = 0;
    }
  }

  private carry(ball: Ball, seconds: number) {
    const { pointer } = this;
    /* On a soft spring, so that a ball has some weight in the hand. */
    ball.vx += ((pointer.x - ball.x) * 1100 - ball.vx * 52) * seconds;
    ball.vy += ((pointer.y - ball.y) * 1100 - ball.vy * 52) * seconds;
    ball.x += ball.vx * seconds;
    ball.y = Math.min(
      ball.y + ball.vy * seconds,
      this.floor.top - ball.radius * 0.7,
    );
    ball.angle += ball.vx * seconds * 0.012;

    /* Dragged through snow, it picks up more. */
    if (Math.abs(ball.vx) < 40) return;
    for (const bank of this.banks) {
      if (!this.spans(bank, ball.x)) continue;
      const surface = bank.top - bank.heights[this.columnAt(bank, ball.x)];
      const bottom = ball.y + ball.radius;
      if (bottom < surface || ball.y - ball.radius > bank.top) continue;
      this.grow(ball, this.dig(bank, ball.x, ball.radius, 0.12));
    }
  }

  private moveBalls(seconds: number) {
    const { held } = this;
    this.roll(seconds);
    for (const ball of [...this.balls]) {
      ball.radius += (ball.size - ball.radius) * (1 - Math.exp(-seconds * 11));
      ball.squashSpeed +=
        (-ball.squash * 420 - ball.squashSpeed * 24) * seconds;
      ball.squash += ball.squashSpeed * seconds;

      if (ball === held) {
        this.carry(ball, seconds);
        continue;
      }
      if (ball.base) continue;
      /* What lies on a ledge waits there while the ledge is off screen. */
      if (ball.bank && !ball.bank.isSeen) continue;
      const previousBottom = ball.y + ball.radius;
      ball.vy += GRAVITY * seconds;
      ball.x += ball.vx * seconds;
      ball.y += ball.vy * seconds;
      ball.angle += (ball.vx / Math.max(ball.radius, 6)) * seconds;
      ball.isResting = false;
      const { bank } = ball;
      ball.bank = null;
      /* Snow lies where it landed, even as the page scrolls ledges past it. */
      const isLying = bank !== null && this.spans(bank, ball.x);
      this.land(ball, isLying ? [bank] : this.banks, previousBottom, seconds);
    }
    this.collide();

    const ease = 1 - Math.exp(-seconds * 12);
    for (const ball of [...this.balls]) {
      const { base } = ball;
      const top = this.topOf(ball);
      if (base) {
        const y = base.y - (base.radius + ball.radius) * 0.84;
        ball.x += (base.x - ball.x) * ease;
        ball.y += (y - ball.y) * ease;
        ball.vx = base.vx;
        ball.vy = 0;
      }
      const isHead = base !== null && !top;
      const dress = 1 - Math.exp(-seconds * 5);
      ball.dressed += ((isHead ? 1 : 0) - ball.dressed) * dress;

      ball.idle = ball === held ? 0 : ball.idle + seconds;
      /* A snowman lasts longer than a stray ball. */
      const life = base || top ? BALL_LIFE * 3 : BALL_LIFE;
      if (ball.idle > life) ball.size -= seconds * 1.5;
      const isGone =
        ball.size < MIN_RADIUS ||
        ball.y > this.floor.top + 80 ||
        ball.x < -60 ||
        ball.x > this.width + 60;
      if (isGone && ball !== held && ball.bank?.isSeen !== false) {
        this.remove(ball);
      }
    }
  }

  private land(
    ball: Ball,
    banks: Bank[],
    previousBottom: number,
    seconds: number,
  ) {
    if (ball.vy < 0) return;
    for (const bank of banks) {
      if (!this.spans(bank, ball.x)) continue;
      const depth = bank.heights[this.columnAt(bank, ball.x)];
      const surface =
        bank.top + cornerDrop(bank, ball.x - bank.left) - depth * 0.7;
      if (ball.y + ball.radius < surface) continue;
      /* It passed this ledge some time ago. The floor has no way past. */
      if (bank.element && previousBottom > bank.top + 14) continue;

      const impact = ball.vy;
      ball.bank = bank;
      ball.vy = 0;
      if (impact > BREAK_SPEED || (ball.isFragile && impact > 60)) {
        this.shatter(ball, bank, impact);
        return;
      }
      /* Eased onto the surface, which may still be rising under it. */
      const y = surface - ball.radius;
      ball.y = impact > 60 ? y : ball.y + (y - ball.y) * 0.25;
      if (impact > 60) this.dent(ball, bank, impact);
      ball.isResting = true;
      if (this.rolling?.ball === ball) return;

      ball.vx *= Math.exp(-seconds * 2.4);
      if (Math.abs(ball.vx) < 4) {
        ball.vx = 0;
      } else {
        const strength = clamp(Math.abs(ball.vx) * seconds * 0.05, 0, 0.5);
        this.grow(ball, this.dig(bank, ball.x, ball.radius * 0.9, strength));
      }
      return;
    }
  }

  /* A soft landing: the ball sinks in a bit and pushes up a low rim. */
  private dent(ball: Ball, bank: Bank, impact: number) {
    const force = clamp(impact / BREAK_SPEED, 0, 1);
    const { x, radius } = ball;
    ball.squashSpeed += impact * 0.012;
    const area = this.dig(bank, x, radius * 1.1, force * 0.45);
    for (const side of [-1, 1]) {
      this.heap(bank, x + side * radius * 1.35, area / 2, radius * 0.4);
    }
    this.puff(x, bank.top - 4, force * 8, ball.vx * 0.3, force * 0.6);
  }

  /* A hard landing: the ball cracks into lumps of all sizes, which tumble
     away from each other, while the rest slumps into a low, uneven mound. */
  private shatter(ball: Ball, bank: Bank, impact: number) {
    const { x, y, vx, size } = ball;
    const force = clamp(impact / 750, 0.35, 1.25);
    let left = areaOf(size);
    this.remove(ball);

    const crater = this.dig(bank, x, size * 1.2, force * 0.3);
    left += crater;

    const count = Math.round(clamp(size * 0.75, 6, 22));
    const total = left;
    for (let i = 0; i < count && left > total * 0.3; i++) {
      if (this.lumps.length >= MAX_LUMPS) break;
      /* Many small lumps and a few big ones. */
      const lump = size * (0.13 + Math.random() ** 2.4 * 0.36);
      const side = random(-1, 1);
      left -= areaOf(lump);
      this.lumps.push({
        x: x + side * size * 0.7,
        y: y + random(-0.5, 0.6) * size,
        vx: vx * 0.45 + side * random(50, 210) * force,
        vy: -random(10, 190) * force * (1.2 - Math.abs(side) * 0.6),
        size: lump,
        angle: random(0, Math.PI * 2),
        corners: Array.from({ length: 7 }, () => random(0.72, 1.12)),
      });
    }
    /* Three uneven helpings, so that no two mounds look alike. */
    for (const share of [0.5, 0.28, 0.22]) {
      const away = random(-0.9, 0.9) * size + vx * 0.04;
      this.heap(bank, x + away, left * share, size * random(0.7, 1.2));
    }
    this.puff(x, y + size * 0.5, size * force * 0.9, vx * 0.35, force);
  }

  private moveLumps(seconds: number) {
    this.lumps = this.lumps.filter((lump) => {
      lump.vy += GRAVITY * seconds;
      lump.x += lump.vx * seconds;
      lump.y += lump.vy * seconds;
      lump.angle += (lump.vx / Math.max(lump.size, 3)) * seconds * 0.8;
      if (lump.vy < 0) return true;

      const bank = this.banks.find((each) => {
        if (!this.spans(each, lump.x)) return false;
        const depth = each.heights[this.columnAt(each, lump.x)];
        const bottom = lump.y + lump.size * 0.6;
        return bottom >= each.top - depth && lump.y < each.top + 16;
      });
      if (!bank) return lump.y < this.floor.top + 60;

      const depth = bank.heights[this.columnAt(bank, lump.x)];
      lump.y = bank.top - depth - lump.size * 0.55;
      lump.vy = lump.vy > 150 ? lump.vy * -0.22 : 0;
      lump.vx *= Math.exp(-seconds * 6);
      if (Math.abs(lump.vx) > 12 || lump.vy < 0) return true;

      /* At rest, it slowly becomes part of the snow around it. */
      const size = lump.size - seconds * (1.2 + lump.size * 0.35);
      const lost = areaOf(lump.size) - areaOf(Math.max(size, 0));
      this.heap(bank, lump.x, lost, lump.size + 5);
      lump.size = size;
      return size > 0.8;
    });
  }

  private collide() {
    for (const upper of this.balls) {
      for (const lower of this.balls) {
        if (upper === lower || upper.y > lower.y) continue;
        if (upper === this.held || lower === this.held) continue;
        if (upper.base === lower || lower.base === upper) continue;
        const dx = upper.x - lower.x;
        const dy = upper.y - lower.y;
        const gap = Math.hypot(dx, dy) || 1;
        const overlap = upper.radius + lower.radius - gap;
        if (overlap <= 0) continue;

        const speed = Math.hypot(upper.vx - lower.vx, upper.vy - lower.vy);
        const canStack =
          !upper.base &&
          !this.topOf(lower) &&
          (lower.isResting || lower.base) &&
          Math.abs(dx) < gap * 0.72 &&
          !upper.isFragile &&
          speed < 650 &&
          this.stackUnder(lower).length < TALLEST_STACK;
        if (canStack) {
          upper.base = lower;
          for (const ball of this.stackUnder(upper)) ball.idle = 0;
          upper.squashSpeed += speed * 0.006;
          lower.squashSpeed += speed * 0.008;
          lower.vx *= 0.3;
          this.puff(upper.x, upper.y + upper.radius, 6, 0);
          continue;
        }

        const nx = dx / gap;
        const ny = dy / gap;
        if (!upper.base) {
          upper.x += nx * overlap * 0.5;
          upper.y += ny * overlap * 0.5;
        }
        if (!lower.base) lower.x -= nx * overlap * 0.5;
        const closing = (upper.vx - lower.vx) * nx + (upper.vy - lower.vy) * ny;
        if (closing >= 0) continue;
        const isStacked = upper.base ?? lower.base ?? this.topOf(lower);
        if (speed > (isStacked ? 480 : 700)) {
          /* A snowball fight: whatever is hit hard comes apart. */
          const vx = upper.vx + lower.vx;
          this.demolish([...this.stackOf(lower), ...this.stackOf(upper)], vx);
          return;
        }
        upper.vx -= closing * nx * 0.65;
        upper.vy -= closing * ny * 0.65;
        lower.vx += closing * nx * 0.65;
      }
    }
  }

  /* ---- Frame ---- */

  private readonly tick = (now: number) => {
    const elapsed = now - this.last;
    this.last = now;
    this.watchSpeed(elapsed);
    this.step(clamp(elapsed / 1000, 0, 1 / 20));
    this.draw();
    this.frame = requestAnimationFrame(this.tick);
  };

  /* A device that can't keep up gets fewer flakes. */
  private watchSpeed(elapsed: number) {
    this.slowFrames = clamp(this.slowFrames + (elapsed > 26 ? 1 : -0.5), 0, 90);
    if (this.slowFrames < 90 || this.density < 0.3) return;
    this.slowFrames = 0;
    this.density *= 0.7;
    this.fillSky();
  }

  private step(seconds: number) {
    this.time += seconds;
    if (this.time >= this.nextSurvey) {
      this.nextSurvey = this.time + 0.5;
      this.survey();
    }
    this.moveFlakes(seconds);
    this.trackBanks();
    this.growBanks(seconds);
    this.unspent += seconds;
    while (this.unspent >= TICK) {
      this.unspent -= TICK;
      this.moveBalls(TICK);
    }
    this.moveLumps(seconds);
    this.moveCrumbs(seconds);
  }

  private trackBanks() {
    /* The floor follows the screen and takes along what lies on it. */
    const { floor, held } = this;
    const moved = window.scrollY + window.innerHeight - floor.top;
    floor.top += moved;
    if (moved) {
      if (held) this.pointer.y += moved;
      for (const ball of this.balls) {
        const isCarried = ball === held || this.liesOnFloor(ball);
        if (isCarried) ball.y += moved;
      }
    }
    for (const bank of this.banks) {
      if (!bank.element) continue;
      const box = bank.element.getBoundingClientRect();
      bank.left = box.left;
      bank.top = box.top + this.scroll;
      bank.isSeen =
        box.width > 0 && box.top > -MARGIN && box.top < this.height + MARGIN;
    }
  }

  private liesOnFloor(ball: Ball) {
    return this.stackUnder(ball)[0].bank === this.floor;
  }

  private moveFlakes(seconds: number) {
    const { pointer, height, width } = this;
    const scrolled = window.scrollY - this.scroll;
    this.scroll = window.scrollY;
    const wind =
      Math.sin(this.time * 0.19) * 9 + Math.sin(this.time * 0.07) * 8;
    const ease = 1 - Math.exp(-seconds * 1.8);

    this.flakes.forEach((flake, i) => {
      const { depth, phase } = flake;
      const sway = Math.sin(this.time * (0.5 + depth) + phase) * 11;
      flake.vx += ((wind + sway) * (0.5 + depth * 0.7) - flake.vx) * ease;
      flake.vy += (fallSpeed(depth) - flake.vy) * ease;

      const dx = flake.x - pointer.x;
      const dy = flake.y - (pointer.y - this.scroll);
      const near = 1 - Math.hypot(dx, dy) / 90;
      if (near > 0) {
        flake.vx += pointer.vx * near * seconds * 1.6;
        flake.vy += pointer.vy * near * seconds * 1.6;
      }
      flake.x += flake.vx * seconds;
      /* Nearer flakes follow the page more when it scrolls. */
      flake.y += flake.vy * seconds - scrolled * (0.15 + depth * 0.35);
      const bank = this.bankBelow(flake);
      if (bank) {
        this.lieDown(flake, bank);
        this.flakes[i] = this.newFlake();
        return;
      }

      if (flake.x < -35) flake.x = width + 30;
      else if (flake.x > width + 35) flake.x = -30;
      if (flake.y > height + 20) this.flakes[i] = this.newFlake();
      else if (flake.y < -height) flake.y = random(-30, height);
    });
    pointer.vx *= 0.92;
    pointer.vy *= 0.92;
  }

  /* The bank a flake has just come down on, if any. */
  private bankBelow({ x, y, depth }: Flake) {
    return this.banks.find((bank) => {
      if (!bank.isReady || !this.spans(bank, x)) return false;
      /* The furthest flakes fall behind the page, down to the floor. */
      if (bank.element && depth < 0.12) return false;
      const height = bank.heights[this.columnAt(bank, x)];
      const below = y + this.scroll - (bank.top - height);
      return below >= 0 && (!bank.element || below < height + 6);
    });
  }

  private moveCrumbs(seconds: number) {
    const drag = Math.exp(-seconds * 2.2);
    this.crumbs = this.crumbs.filter((crumb) => {
      const { target } = crumb;
      crumb.life -= seconds;
      if (crumb.life <= 0) return false;
      if (target && this.balls.includes(target)) {
        /* Drawn in ever faster, until it is part of the ball. */
        const dx = target.x - crumb.x;
        const dy = target.y - crumb.y;
        const pull = 1 - Math.exp(-seconds * (4 + (1 - crumb.life) * 26));
        crumb.vx += (dx * 11 - crumb.vx) * pull;
        crumb.vy += (dy * 11 - crumb.vy) * pull;
        crumb.x += crumb.vx * seconds;
        crumb.y += crumb.vy * seconds;
        return Math.hypot(dx, dy) > target.radius * 0.7;
      }
      crumb.vx *= drag;
      crumb.vy = crumb.vy * drag + GRAVITY * 0.45 * seconds;
      crumb.x += crumb.vx * seconds;
      crumb.y += crumb.vy * seconds;
      if (crumb.vy < 0) return true;
      return !this.banks.some((bank) => {
        if (!this.spans(bank, crumb.x)) return false;
        const depth = bank.heights[this.columnAt(bank, crumb.x)];
        return crumb.y > bank.top - depth && crumb.y < bank.top + 12;
      });
    });
  }

  private draw() {
    this.drawSky();
    this.drawGround();
    this.drawFloor();
  }

  private drawSky() {
    const { sky, theme } = this;
    sky.clearRect(0, 0, this.width, this.height);
    sky.fillStyle = theme.flake;
    for (const { x, y, size, depth, phase, spin } of this.flakes) {
      /* Little cut-out chips of paper, turning as they fall. */
      const angle = phase + this.time * spin;
      const cos = Math.cos(angle) * size;
      const sin = Math.sin(angle) * size;
      sky.globalAlpha = 0.35 + depth * 0.6;
      sky.beginPath();
      sky.moveTo(x + cos, y + sin);
      sky.lineTo(x - sin * 0.6, y + cos * 0.6);
      sky.lineTo(x - cos * 0.8, y - sin * 0.8);
      sky.lineTo(x + sin * 0.7, y - cos * 0.7);
      sky.fill();
    }
    sky.globalAlpha = 1;
  }

  private drawGround() {
    const { ground, theme, texture, held } = this;
    /* Kept within the page, so that it never makes the page any longer. */
    const lowest = document.body.offsetHeight - this.groundHeight;
    const top = Math.max(0, Math.min(this.scroll - MARGIN, lowest));
    ground.canvas.style.transform = `translateY(${top}px)`;
    ground.clearRect(0, 0, this.width, this.groundHeight);

    ground.save();
    ground.translate(0, -top);
    this.drawBalls(ground, (ball) => !this.liesOnFloor(ball));
    for (const bank of this.banks) {
      if (bank.element && bank.isSeen && bank.isReady) {
        drawBank(ground, bank, texture, theme);
      }
    }
    for (const lump of this.lumps) drawLump(ground, lump, texture, theme);
    ground.fillStyle = texture;
    for (const { x, y, size, life } of this.crumbs) {
      ground.globalAlpha = Math.min(1, life * 2.5);
      ground.beginPath();
      ground.arc(x, y, size, 0, Math.PI * 2);
      ground.fill();
    }
    ground.globalAlpha = 1;
    if (held) drawBall(ground, held, texture, theme);
    ground.restore();
  }

  /* On its own fixed layer, so that it never trembles as the page scrolls. */
  private drawFloor() {
    const { floorView, floor } = this;
    floorView.clearRect(0, 0, this.width, FLOOR_VIEW);
    floorView.save();
    floorView.translate(0, FLOOR_VIEW - floor.top);
    this.drawBalls(floorView, (ball) => this.liesOnFloor(ball));
    drawBank(floorView, floor, this.texture, this.theme);
    floorView.restore();
  }

  private drawBalls(
    context: CanvasRenderingContext2D,
    isHere: (ball: Ball) => boolean,
  ) {
    const balls = this.balls.filter(
      (ball) => ball !== this.held && isHere(ball),
    );
    const heads = balls.filter((ball) => ball.base && ball.dressed > 0.02);
    for (const { base, dressed } of heads) drawArms(context, base!, dressed);
    for (const ball of balls) drawBall(context, ball, this.texture, this.theme);
    for (const head of heads) {
      drawFace(context, head, head.base!, head.dressed);
    }
  }
}

function isOnControl({ target }: Event) {
  return target instanceof Element && target.closest(INTERACTIVE) !== null;
}

/* Sections fade in as they are reached: no snow on what can't be seen yet. */
function isShown(element: Element) {
  for (let each: Element | null = element; each; each = each.parentElement) {
    if (Number(getComputedStyle(each).opacity) < 0.98) return false;
  }
  return true;
}
