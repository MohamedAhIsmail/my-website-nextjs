import type { FocusEvent, PointerEvent } from "react";
import { motion } from "framer-motion";
import { MaybeLink } from "@/components/MaybeLink";
import { RecordLogo } from "@/components/RecordLogo";
import { Icon } from "@/components/icons";
import { cardItem, hoverTransition } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CertificationItem } from "../types/certification.types";

interface CertificationCardProps {
  item: CertificationItem;
  /** Opens the picture at full size. Left out when there is no picture. */
  onOpen?: () => void;
  /** Pointed at or focused; `pointerX` only comes with a mouse. */
  onEnter?: (card: HTMLElement, pointerX?: number) => void;
  onLeave?: () => void;
}

export function CertificationCard({
  item,
  onOpen,
  onEnter,
  onLeave,
}: CertificationCardProps) {
  /* A finger has no hover: tapping goes straight to the full size. */
  const pictureHandlers = onOpen && {
    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") {
        onEnter?.(event.currentTarget, event.clientX);
      }
    },
    onPointerLeave: onLeave,
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.target.matches(":focus-visible")) {
        onEnter?.(event.currentTarget);
      }
    },
    onBlur: onLeave,
  };

  return (
    <motion.div
      variants={cardItem}
      whileHover={{ x: 3, transition: hoverTransition }}
      className={cn(
        "flex items-center gap-3.5 border border-border bg-card rounded-xl px-4 py-3.5 transition-[border-color] duration-300 hover:border-primary-line",
        onOpen && "relative",
      )}
      {...pictureHandlers}
    >
      {item.logo ? (
        <RecordLogo src={item.logo} />
      ) : (
        <span className="w-10 h-10 rounded-[10px] grid place-items-center shrink-0 bg-primary-soft text-primary border border-primary-line [&_svg]:w-5 [&_svg]:h-5">
          <Icon name="award" />
        </span>
      )}
      <div>
        {/* The link sits above the button covering the rest of the card. */}
        <div className="font-semibold text-body">
          {onOpen && item.url ? (
            <span className="relative z-1">
              <MaybeLink href={item.url}>{item.title}</MaybeLink>
            </span>
          ) : (
            <MaybeLink href={item.url}>{item.title}</MaybeLink>
          )}
        </div>
        <div className="text-muted-foreground text-sm">{item.subtitle}</div>
      </div>
      {onOpen && (
        <button
          type="button"
          aria-label={`View the ${item.title} certificate`}
          aria-haspopup="dialog"
          onClick={onOpen}
          className="absolute inset-0 cursor-zoom-in rounded-xl"
        />
      )}
    </motion.div>
  );
}
