import type {
  Ball,
  Bank,
  Crumb,
  Flake,
  SnowTheme,
} from "../types/snow.types";
import {
  DARK,
  EDGE,
  LIGHT,
  STEP,
  cornerDrop,
  drawBall,
  drawBank,
  drawFace,
  paperTexture,
  rounding,
} from "./snow.art";

const GRAVITY = 1000;
const BANK_DEPTH = 20;
/* What is left behind when snow is scraped away. */
const RESIDUE = 1.2;
const MAX_RADIUS = 19;
const MAX_BALLS = 14;
const MAX_CRUMBS = 160;
/* Loose snow is packed tighter in a ball. */
const PACKING = 0.55;
const SNOWMAN_BALLS = 3;
/* Seconds before a forgotten ball starts to melt. */
const BALL_LIFE = 60;
/* Painted beyond the screen, so that a quick scroll shows no gap. */
const MARGIN = 120;
const MIN_WIDTH = 140;

const INTERACTIVE =
  "a, button, input, textarea, select, label, dialog, [role=button]";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const random = (min: number, max: number) => min + Math.random() * (max - min);

const radiusOf = (area: number) => Math.sqrt((area * PACKING) / Math.PI);

export class SnowEngine {
  private readonly sky: CanvasRenderingContext2D;
  private readonly ground: CanvasRenderingContext2D;
  private theme: SnowTheme = DARK;
  private texture!: CanvasPattern;

  private width = 0;
  private height = 0;
  private groundHeight = 0;
  private scroll = 0;

  private flakes: Flake[] = [];
  private crumbs: Crumb[] = [];
  private balls: Ball[] = [];
  private banks: Bank[] = [];
  private density = 1;

  private readonly pointer = { x: 0, y: 0, vx: 0, vy: 0, time: 0 };
  private tap = { x: 0, y: 0, time: 0 };
  private held: Ball | null = null;

  private time = 0;
  private nextSurvey = 0;
  private slowFrames = 0;
  private frame = 0;
  private last = 0;
  private readonly listeners = new AbortController();
  private readonly themeWatcher: MutationObserver;

  /* The sky is fixed behind the page. The ground scrolls with the page, in
     front of it, and lets every click through. */
  constructor(
    skyCanvas: HTMLCanvasElement,
    groundCanvas: HTMLCanvasElement,
    private readonly ledges: string,
  ) {
    this.sky = skyCanvas.getContext("2d")!;
    this.ground = groundCanvas.getContext("2d")!;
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

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const fit = (context: CanvasRenderingContext2D, tall: number) => {
      const { canvas } = context;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(tall * scale);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${tall}px`;
      context.setTransform(scale, 0, 0, scale, 0, 0);
    };
    fit(this.sky, height);
    fit(this.ground, this.groundHeight);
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

  private newFlake(y = random(-30, -5)): Flake {
    /* Most flakes are far away: small, slow and faint. */
    const depth = Math.random() ** 1.6;
    return {
      x: random(-30, this.width + 30),
      y,
      vx: 0,
      vy: 20 + depth * 30,
      size: 1.1 + depth * 1.7,
      depth,
      phase: random(0, Math.PI * 2),
      spin: random(-1.6, 1.6),
    };
  }

  /* Finds what snow can lie on, keeping the snow that is already there. */
  private survey() {
    const known = new Map(this.banks.map((bank) => [bank.element, bank]));
    this.banks = Array.from(document.querySelectorAll(this.ledges))
      .filter((element) => element.clientWidth >= MIN_WIDTH)
      .map((element) => {
        const { width } = element.getBoundingClientRect();
        const bank = known.get(element);
        if (bank && Math.abs(bank.width - width) < 1) return bank;
        return this.newBank(element, width);
      });
    for (const bank of this.banks) {
      if (bank.isSeen && !bank.isReady) bank.isReady = isShown(bank.element);
    }
  }

  private newBank(element: Element, width: number): Bank {
    const count = Math.floor((width - EDGE * 2) / STEP) + 1;
    const seed = random(0, 100);
    const limits = Float32Array.from({ length: count }, (_, i) => {
      const x = i * STEP;
      const rolling =
        0.84 +
        Math.sin(x * 0.011 + seed) * 0.1 +
        Math.sin(x * 0.027 + seed * 2) * 0.06;
      return BANK_DEPTH * rolling * rounding(EDGE + x, width);
    });
    const { borderTopLeftRadius } = getComputedStyle(element);
    return {
      element,
      left: 0,
      top: 0,
      width,
      corner: Math.min(parseFloat(borderTopLeftRadius) || 0, 24),
      heights: new Float32Array(count),
      limits,
      isSeen: false,
      isReady: false,
      loose: 0,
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
    this.plough(fromX, x, y);
    this.nudge(x, y);
  };

  private readonly onPress = (event: PointerEvent) => {
    const x = event.clientX;
    const y = event.clientY + window.scrollY;
    this.tap = { x, y, time: event.timeStamp };
    if (event.button !== 0 || isOnControl(event)) return;

    const isTouch = event.pointerType === "touch";
    const ball = this.ballAt(x, y) ?? (isTouch ? null : this.scoop(x, y));
    if (!ball) return;
    this.letGoOf(ball);
    this.held = ball;
    Object.assign(this.pointer, { x, y, vx: 0, vy: 0, time: event.timeStamp });
    this.setCursor("grabbing");
  };

  private readonly onRelease = (event: PointerEvent) => {
    const { held, pointer, tap } = this;
    this.held = null;
    if (held) {
      /* A ball let go of at rest is placed, not thrown. */
      const isThrown = event.timeStamp - pointer.time < 70;
      held.vx = isThrown ? clamp(pointer.vx * 0.6, -800, 800) : 0;
      held.vy = isThrown ? clamp(pointer.vy * 0.6, -800, 600) : 0;
      held.idle = 0;
      this.setCursor("");
      return;
    }
    /* Fingers can't plough without scrolling, so a tap pops a ball out. */
    const isTap =
      event.type === "pointerup" &&
      event.pointerType === "touch" &&
      event.timeStamp - tap.time < 300 &&
      Math.hypot(event.clientX - tap.x, event.clientY + scrollY - tap.y) < 8;
    if (!isTap || isOnControl(event)) return;
    const ball = this.scoop(tap.x, tap.y);
    if (ball) Object.assign(ball, { vx: random(-90, 90), vy: -260 });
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

  /* Takes snow away between two points and says how much there was. */
  private scrape(bank: Bank, fromX: number, toX: number) {
    const start = this.columnAt(bank, Math.min(fromX, toX));
    const end = this.columnAt(bank, Math.max(fromX, toX));
    let area = 0;
    for (let i = start; i <= end; i++) {
      const taken = bank.heights[i] - RESIDUE;
      if (taken <= 0) continue;
      bank.heights[i] = RESIDUE;
      area += taken * STEP;
    }
    return area;
  }

  /* The pointer pushes snow ahead of it, which rolls up into a ball. */
  private plough(fromX: number, x: number, y: number) {
    const way = Math.sign(x - fromX);
    if (way === 0) return;
    const { vx, vy } = this.pointer;

    for (const bank of this.banks) {
      if (!bank.isSeen) continue;
      const right = bank.left + bank.width;
      if (Math.max(fromX, x) < bank.left || Math.min(fromX, x) > right) {
        continue;
      }
      const depth = bank.heights[this.columnAt(bank, x)];
      const reach = Math.max(depth, bank.heights[this.columnAt(bank, fromX)]);
      if (y < bank.top - reach - 3 || y > bank.top + 8) continue;

      const area = this.scrape(bank, fromX - way * 4, x + way * 6);
      if (area <= 0) continue;
      this.scatter(x, bank.top - 5, Math.min(area / 90, 5), vx * 0.3);

      const push = way * clamp(Math.abs(vx) * 0.7, 50, 420);
      const ahead = this.balls.find(
        (ball) =>
          !ball.base &&
          Math.abs(ball.y - bank.top) < 45 &&
          (ball.x - x) * way > -ball.radius &&
          (ball.x - x) * way < 46,
      );
      if (ahead) {
        this.grow(ahead, area);
        ahead.vx = push;
        ahead.idle = 0;
        continue;
      }
      bank.loose += area;
      if (radiusOf(bank.loose) < 5) continue;
      const ball = this.newBall(x + way * 10, bank.top, bank.loose);
      bank.loose = 0;
      ball.y -= ball.radius;
      ball.vx = push;
      ball.vy = Math.min(0, vy * 0.4);
    }
  }

  private scoop(x: number, y: number) {
    const bank = this.banks.find(
      (each) =>
        this.spans(each, x) &&
        y <= each.top + 6 &&
        y >= each.top - each.heights[this.columnAt(each, x)] - 3,
    );
    if (!bank || bank.heights[this.columnAt(bank, x)] < 5) return null;
    const area = this.scrape(bank, x - 34, x + 34);
    this.scatter(x, bank.top - 8, 5, 0);
    return this.newBall(x, y, area);
  }

  private scatter(x: number, y: number, amount: number, vx: number) {
    for (let i = 0; i < amount && this.crumbs.length < MAX_CRUMBS; i++) {
      this.crumbs.push({
        x: x + random(-8, 8),
        y,
        vx: vx + random(-60, 60),
        vy: random(-170, -30),
        size: random(0.9, 2.2),
      });
    }
  }

  private growBanks(seconds: number) {
    const settle = 1 - Math.exp(-seconds * 0.07);
    for (const { heights, limits, isSeen, isReady } of this.banks) {
      if (!isSeen || !isReady) continue;
      for (let i = 0; i < heights.length; i++) {
        heights[i] += (limits[i] - heights[i]) * settle;
        /* Steep sides slump until they can hold themselves up. */
        if (i === 0) continue;
        const step = heights[i] - heights[i - 1];
        if (Math.abs(step) < STEP * 0.8) continue;
        const slide = (step - Math.sign(step) * STEP * 0.8) * 0.2;
        heights[i] -= slide;
        heights[i - 1] += slide;
      }
    }
  }

  /* ---- Snowballs ---- */

  private newBall(x: number, y: number, area: number) {
    if (this.balls.length >= MAX_BALLS) {
      const oldest = this.balls.find((ball) => ball !== this.held);
      if (oldest) this.crush(oldest);
    }
    const ball: Ball = {
      x,
      y,
      vx: 0,
      vy: 0,
      radius: clamp(radiusOf(area), 5, MAX_RADIUS),
      angle: random(0, Math.PI * 2),
      bumps: Array.from({ length: 11 }, () => random(0.94, 1.07)),
      base: null,
      isResting: false,
      idle: 0,
    };
    this.balls.push(ball);
    return ball;
  }

  private grow(ball: Ball, area: number) {
    ball.radius = Math.min(
      Math.hypot(ball.radius, radiusOf(area)),
      Math.max(ball.radius, MAX_RADIUS),
    );
  }

  /* Whatever was stacked on this ball is on its own from now on. */
  private letGoOf(ball: Ball) {
    ball.base = null;
    ball.isResting = false;
    for (const other of this.balls) {
      if (other.base === ball) other.base = null;
    }
  }

  private crush(ball: Ball) {
    this.letGoOf(ball);
    this.balls = this.balls.filter((other) => other !== ball);
    this.scatter(ball.x, ball.y, ball.radius * 1.2, ball.vx * 0.3);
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

  /* A passing pointer knocks loose balls about. A stack only minds a hard
     swipe, so that a snowman survives a visitor just reading. */
  private nudge(x: number, y: number) {
    const { vx, vy } = this.pointer;
    const speed = Math.hypot(vx, vy);
    if (speed < 60) return;
    for (const ball of this.balls) {
      if (Math.hypot(ball.x - x, ball.y - y) > ball.radius + 3) continue;
      const isStacked = ball.base || this.topOf(ball);
      if (isStacked && speed < 1300) continue;
      this.letGoOf(ball);
      ball.vx = clamp(vx * 0.6, -520, 520);
      ball.vy = clamp(vy * 0.6, -560, 200) - 40;
      ball.idle = 0;
    }
  }

  private moveBalls(seconds: number) {
    const { held, pointer } = this;
    const pageBottom = document.body.offsetHeight;
    if (held) {
      held.x = pointer.x;
      held.y = pointer.y;
    }
    for (const ball of this.balls) {
      if (ball === held || ball.base) continue;
      const previousBottom = ball.y + ball.radius;
      ball.vy += GRAVITY * seconds;
      ball.x += ball.vx * seconds;
      ball.y += ball.vy * seconds;
      ball.angle += (ball.vx / ball.radius) * seconds;
      ball.isResting = false;
      this.land(ball, previousBottom, seconds);
    }
    this.collide();

    for (const ball of this.balls) {
      const { base } = ball;
      if (base) {
        ball.x += (base.x - ball.x) * Math.min(1, seconds * 9);
        ball.y = base.y - (base.radius + ball.radius) * 0.86;
        ball.vx = base.vx;
        ball.vy = 0;
      }
      ball.idle = ball === held ? 0 : ball.idle + seconds;
      /* A snowman lasts longer than a stray ball. */
      const life = base || this.topOf(ball) ? BALL_LIFE * 3 : BALL_LIFE;
      if (ball.idle > life) ball.radius -= seconds * 1.5;
    }
    const isGone = (ball: Ball) =>
      ball.radius < 4 ||
      ball.y > pageBottom + 60 ||
      ball.x < -60 ||
      ball.x > this.width + 60;
    for (const ball of this.balls.filter(isGone)) {
      if (ball === held) continue;
      this.letGoOf(ball);
      this.balls.splice(this.balls.indexOf(ball), 1);
    }
  }

  private land(ball: Ball, previousBottom: number, seconds: number) {
    if (ball.vy < 0) return;
    for (const bank of this.banks) {
      if (!this.spans(bank, ball.x)) continue;
      const depth = bank.heights[this.columnAt(bank, ball.x)];
      const surface =
        bank.top + cornerDrop(bank, ball.x - bank.left) - depth * 0.7;
      const bottom = ball.y + ball.radius;
      if (bottom < surface || previousBottom > bank.top + 14) continue;

      if (ball.vy > 950) {
        this.crush(ball);
        return;
      }
      ball.y = surface - ball.radius;
      ball.vy = ball.vy > 160 ? ball.vy * -0.22 : 0;
      ball.vx *= Math.exp(-seconds * 1.5);
      ball.isResting = true;
      if (Math.abs(ball.vx) < 5) ball.vx = 0;
      else if (ball.radius < MAX_RADIUS) {
        const reach = ball.radius * 0.5;
        this.grow(ball, this.scrape(bank, ball.x - reach, ball.x + reach));
      }
      return;
    }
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
          speed < 620 &&
          this.stackUnder(lower).length < SNOWMAN_BALLS;
        if (canStack) {
          upper.base = lower;
          for (const ball of this.stackUnder(upper)) ball.idle = 0;
          lower.vx *= 0.3;
          continue;
        }

        const nx = dx / gap;
        const ny = dy / gap;
        if (!upper.base) {
          upper.x += nx * overlap * 0.5;
          upper.y += ny * overlap * 0.5;
        }
        if (!lower.base) lower.x -= nx * overlap * 0.5;
        const closing =
          (upper.vx - lower.vx) * nx + (upper.vy - lower.vy) * ny;
        if (closing >= 0) continue;
        if (speed > 560) {
          this.letGoOf(upper);
          this.letGoOf(lower);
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
    this.step(clamp(elapsed / 1000, 0, 1 / 30));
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
    this.moveBalls(seconds / 2);
    this.moveBalls(seconds / 2);
    this.moveCrumbs(seconds);
  }

  private trackBanks() {
    for (const bank of this.banks) {
      const box = bank.element.getBoundingClientRect();
      bank.left = box.left;
      bank.top = box.top + this.scroll;
      bank.isSeen =
        box.width > 0 && box.top > -MARGIN && box.top < this.height + MARGIN;
    }
  }

  private moveFlakes(seconds: number) {
    const { pointer, height, width } = this;
    const scrolled = window.scrollY - this.scroll;
    this.scroll = window.scrollY;
    const wind = Math.sin(this.time * 0.19) * 9 + Math.sin(this.time * 0.07) * 8;
    const ease = 1 - Math.exp(-seconds * 1.8);

    this.flakes.forEach((flake, i) => {
      const { depth, phase } = flake;
      const sway = Math.sin(this.time * (0.5 + depth) + phase) * 11;
      flake.vx += ((wind + sway) * (0.5 + depth * 0.7) - flake.vx) * ease;
      flake.vy += (20 + depth * 30 - flake.vy) * ease;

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

      if (flake.x < -35) flake.x = width + 30;
      else if (flake.x > width + 35) flake.x = -30;
      if (flake.y > height + 10) this.flakes[i] = this.newFlake();
      else if (flake.y < -height) flake.y = random(-30, height);
    });
    pointer.vx *= 0.92;
    pointer.vy *= 0.92;
  }

  private moveCrumbs(seconds: number) {
    const bottom = this.scroll + this.height + MARGIN;
    this.crumbs = this.crumbs.filter((crumb) => {
      crumb.vy += GRAVITY * 0.7 * seconds;
      crumb.x += crumb.vx * seconds;
      crumb.y += crumb.vy * seconds;
      if (crumb.vy < 0) return true;
      for (const bank of this.banks) {
        if (!this.spans(bank, crumb.x)) continue;
        const column = this.columnAt(bank, crumb.x);
        const surface = bank.top - bank.heights[column];
        if (crumb.y < surface || crumb.y > bank.top + 12) continue;
        bank.heights[column] = Math.min(
          bank.heights[column] + crumb.size * 0.5,
          BANK_DEPTH,
        );
        return false;
      }
      return crumb.y < bottom;
    });
  }

  private draw() {
    this.drawSky();
    this.drawGround();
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
    for (const ball of this.balls) {
      if (ball === held) continue;
      drawBall(ground, ball, texture, theme);
    }
    for (const ball of this.balls) {
      const isHead =
        ball.base && this.stackUnder(ball).length === SNOWMAN_BALLS;
      if (isHead) drawFace(ground, ball);
    }
    for (const bank of this.banks) {
      if (bank.isSeen && bank.isReady) drawBank(ground, bank, texture, theme);
    }
    ground.fillStyle = texture;
    for (const { x, y, size } of this.crumbs) {
      ground.beginPath();
      ground.arc(x, y, size, 0, Math.PI * 2);
      ground.fill();
    }
    if (held) drawBall(ground, held, texture, theme);
    ground.restore();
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
