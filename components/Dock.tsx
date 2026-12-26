"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useSyncExternalStore,
} from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { Icon } from "./icons";

/* Reports false on the server and through hydration, then true. Lets the dock
   render server-matching markup first and swap in theme-dependent text after. */
const neverChanges = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );

const DOCK_ITEMS = [
  { id: "top", label: "Home", icon: "home" },
  { id: "services", label: "Services", icon: "briefcase" },
  { id: "stack", label: "Stack", icon: "grid" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "experience", label: "Experience", icon: "clock" },
  { id: "education", label: "Education", icon: "graduation" },
] as const;

interface DockProps {
  /** Ids of sections the page left out. */
  hidden: string[];
}

export function Dock({ hidden }: DockProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [active, setActive] = useState("top");
  const [hover, setHover] = useState<string | null>(null);
  const [bub, setBub] = useState({ x: 0, y: 0, w: 0, h: 0, on: false });
  const btnRefs = useRef<Record<string, HTMLElement | null>>({});

  /* scroll-spy */
  useEffect(() => {
    const ids = [...DOCK_ITEMS.map((d) => d.id), "contact"];
    const onScroll = () => {
      const mid = window.scrollY + window.innerHeight * 0.42;
      let cur = "top";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= mid) cur = id;
      }
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4)
        cur = "contact";
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  /* bubble position */
  useEffect(() => {
    const place = () => {
      const key =
        hover ?? (DOCK_ITEMS.some((d) => d.id === active) ? active : null);
      const el = key ? btnRefs.current[key] : null;
      if (el) {
        setBub({
          x: el.offsetLeft,
          y: el.offsetTop,
          w: el.offsetWidth,
          h: el.offsetHeight,
          on: true,
        });
      } else {
        setBub((b) => ({ ...b, on: false }));
      }
    };
    place();
    window.addEventListener("resize", place);
    const t = setTimeout(place, 300);
    return () => {
      window.removeEventListener("resize", place);
      clearTimeout(t);
    };
  }, [hover, active]);

  /* next-themes cannot know the stored theme while rendering on the server, so
     the first client render has to match the server exactly. The icons switch
     in CSS instead (next-themes sets .dark before paint, so there is no flash);
     only the tooltip text waits for hydration, and it is never seen before hover. */
  const hydrated = useHydrated();

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const isDark = !hydrated || resolvedTheme !== "light";

  return (
    <nav
      className="dock"
      aria-label="Primary"
      onMouseLeave={() => setHover(null)}
    >
      {/* Spring-animated bubble */}
      <motion.span
        className="dock-bubble"
        aria-hidden="true"
        animate={{
          x: bub.x,
          y: bub.y,
          width: bub.w,
          height: bub.h,
          opacity: bub.on ? 1 : 0,
        }}
        transition={{
          x: { type: "spring", stiffness: 500, damping: 35, mass: 0.5 },
          y: { type: "spring", stiffness: 500, damping: 35, mass: 0.5 },
          width: { type: "spring", stiffness: 500, damping: 35, mass: 0.5 },
          height: { duration: 0.25 },
          opacity: { duration: 0.2 },
        }}
      />

      {DOCK_ITEMS.filter((d) => !hidden.includes(d.id)).map((d) => (
        <a
          key={d.id}
          href={"#" + d.id}
          ref={(el) => {
            btnRefs.current[d.id] = el;
          }}
          onMouseEnter={() => setHover(d.id)}
          className={"dock-btn" + (active === d.id ? " active" : "")}
          data-tip={d.label}
          aria-label={d.label}
        >
          <Icon name={d.icon} />
        </a>
      ))}

      <span className="dock-sep" />

      <button
        className="dock-btn"
        ref={(el) => {
          btnRefs.current.theme = el;
        }}
        onMouseEnter={() => setHover("theme")}
        onClick={toggleTheme}
        data-tip={isDark ? "Light mode" : "Dark mode"}
        aria-label="Toggle theme"
      >
        <Icon name="sun" className="hidden dark:block" />
        <Icon name="moon" className="block dark:hidden" />
      </button>
    </nav>
  );
}
