import { useCallback, useEffect, useRef, useState } from "react";
import type { PicturedCertification } from "../types/certification.types";

/* Long enough to cross the list without setting previews off, and to move from
   the card to its preview without losing it. */
const OPEN_DELAY = 120;
const CLOSE_DELAY = 180;

/** Where the preview hangs, in viewport pixels. */
export interface PreviewAnchor {
  x: number;
  top: number;
  bottom: number;
  viewportWidth: number;
  viewportHeight: number;
}

interface Preview {
  item: PicturedCertification;
  card: HTMLElement;
  /** Pointer position when it opened; the card's centre for the keyboard. */
  pointerX?: number;
  anchor: PreviewAnchor;
}

function measure(card: HTMLElement, pointerX?: number): PreviewAnchor {
  const { left, top, bottom, width } = card.getBoundingClientRect();
  return {
    x: pointerX ?? left + width / 2,
    top,
    bottom,
    viewportWidth: document.documentElement.clientWidth,
    viewportHeight: window.innerHeight,
  };
}

/** Follows the card as the page moves, and lets go once it is out of view. */
function follow(preview: Preview | null): Preview | null {
  if (!preview) return null;
  const anchor = measure(preview.card, preview.pointerX);
  const isVisible = anchor.bottom > 0 && anchor.top < anchor.viewportHeight;
  return isVisible ? { ...preview, anchor } : null;
}

/** The one certificate preview open at a time, shared by every card. */
export function useCertificatePreview() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const isOpen = preview !== null;

  const keep = useCallback(() => window.clearTimeout(timer.current), []);

  const hide = useCallback(() => {
    keep();
    setPreview(null);
  }, [keep]);

  const hideSoon = useCallback(() => {
    keep();
    timer.current = window.setTimeout(() => setPreview(null), CLOSE_DELAY);
  }, [keep]);

  const show = useCallback(
    (item: PicturedCertification, card: HTMLElement, pointerX?: number) => {
      keep();
      timer.current = window.setTimeout(() => {
        setPreview((current) =>
          current?.card === card
            ? current
            : { item, card, pointerX, anchor: measure(card, pointerX) },
        );
      }, OPEN_DELAY);
    },
    [keep],
  );

  useEffect(() => keep, [keep]);

  useEffect(() => {
    if (!isOpen) return;
    const onMove = () => setPreview(follow);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") hide();
    };
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, hide]);

  return { preview, show, keep, hide, hideSoon };
}
