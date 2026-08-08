"use client";

import { useState, useEffect } from "react";

/* Tracks whether the viewport is below a breakpoint (default 500px). */
export function useIsMobile(breakpoint = 500) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < breakpoint);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, [breakpoint]);

  return isMobile;
}
