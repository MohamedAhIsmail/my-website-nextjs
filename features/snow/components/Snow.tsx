"use client";

import { useEffect, useRef, useState } from "react";
import { PiSnowflake } from "react-icons/pi";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "snow";
const LEDGES =
  ".service-card, .contact-card, main .bg-card.rounded-xl, main .bg-card.rounded-2xl";

/* Resolves once the intro has lifted and the browser has time to spare. */
function whenPageIsReady(signal: AbortSignal, onReady: () => void) {
  const { body } = document;
  let timer = 0;
  const watcher = new MutationObserver(check);

  function check() {
    if (body.classList.contains("preloading")) return;
    watcher.disconnect();
    timer = window.setTimeout(onReady, 600);
  }

  watcher.observe(body, { attributeFilter: ["class"] });
  signal.addEventListener("abort", () => {
    watcher.disconnect();
    clearTimeout(timer);
  });
  check();
}

/* A visitor's own choice wins. Otherwise it snows, unless they ask their
   device for less motion. */
function startsOn() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return saved === "on";
  } catch {
    /* Storage can be blocked: fall through to the default. */
  }
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Snow() {
  const sky = useRef<HTMLCanvasElement>(null);
  const ground = useRef<HTMLCanvasElement>(null);
  const floor = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isOn, setIsOn] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    whenPageIsReady(controller.signal, () => {
      setIsReady(true);
      setIsOn(startsOn());
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!isOn) return;
    let isStopped = false;
    let stop = () => {};
    import("../services/snow.engine")
      .then(({ SnowEngine }) => {
        if (isStopped) return;
        const layers = [sky.current, ground.current, floor.current] as const;
        const [skyLayer, groundLayer, floorLayer] = layers;
        if (!skyLayer || !groundLayer || !floorLayer) return;
        const engine = new SnowEngine(
          skyLayer,
          groundLayer,
          floorLayer,
          LEDGES,
        );
        stop = () => engine.destroy();
      })
      /* Decoration only: the page is complete without it. */
      .catch(() => {});
    return () => {
      isStopped = true;
      stop();
    };
  }, [isOn]);

  if (!isReady) return null;

  const toggle = () => {
    setIsOn(!isOn);
    try {
      localStorage.setItem(STORAGE_KEY, isOn ? "off" : "on");
    } catch {
      /* The choice then lasts for this visit only. */
    }
  };
  const label = isOn ? "Turn snow off" : "Turn snow on";

  return (
    <>
      {isOn && (
        <>
          <canvas
            ref={sky}
            aria-hidden="true"
            className="pointer-events-none fixed top-0 left-0 -z-1"
          />
          <canvas
            ref={ground}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-30"
          />
          <canvas
            ref={floor}
            aria-hidden="true"
            className="pointer-events-none fixed bottom-0 left-0 z-30"
          />
        </>
      )}
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={toggle}
        className={cn(
          "fixed top-4 right-4 z-65 size-9.5 rounded-full grid place-items-center bg-card border border-border shadow-md cursor-pointer [&_svg]:size-4.5 transition-[background-color,border-color,color] duration-200 ease-out hover:bg-primary-soft hover:border-primary-line hover:text-primary",
          isOn ? "text-foreground" : "text-muted-foreground",
        )}
      >
        <PiSnowflake aria-hidden="true" />
      </button>
    </>
  );
}
