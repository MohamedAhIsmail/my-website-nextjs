import type { PreviewAnchor } from "../hooks/useCertificatePreview";
import type { PicturedCertification } from "../types/certification.types";
import { CertificatePicture, usePictureRatio } from "./CertificatePicture";

const MAX_WIDTH = 440;
const MAX_HEIGHT = 340;
/** Space between the preview and the card. */
const GAP = 8;
/** Space kept free along the edges of the screen. */
const MARGIN = 12;
/** Padding and border around the picture, both sides together. */
const FRAME = 14;

/** Fits the picture above or below the card, wherever there is more room. */
function place(anchor: PreviewAnchor, ratio: number) {
  const { x, top, bottom, viewportWidth, viewportHeight } = anchor;
  const roomAbove = top - GAP - MARGIN;
  const roomBelow = viewportHeight - bottom - GAP - MARGIN;
  const isAbove = roomAbove >= roomBelow;

  const maxHeight = Math.min(MAX_HEIGHT, Math.max(roomAbove, roomBelow));
  const maxWidth = Math.min(MAX_WIDTH, viewportWidth - 2 * MARGIN);
  const width = Math.max(
    0,
    Math.min(maxWidth - FRAME, (maxHeight - FRAME) * ratio),
  );
  const outerWidth = width + FRAME;

  return {
    width,
    style: {
      left: Math.max(
        MARGIN,
        Math.min(x - outerWidth / 2, viewportWidth - MARGIN - outerWidth),
      ),
      ...(isAbove
        ? { bottom: viewportHeight - top + GAP }
        : { top: bottom + GAP }),
    },
  };
}

interface CertificatePreviewProps {
  item: PicturedCertification;
  anchor: PreviewAnchor;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
  onClick: () => void;
}

/** The certificate floating beside its card while it is pointed at. */
export function CertificatePreview({
  item,
  anchor,
  ...handlers
}: CertificatePreviewProps) {
  const { ratio, onRatio } = usePictureRatio(item.image);
  const { width, style } = place(anchor, ratio);

  return (
    <div
      {...handlers}
      style={style}
      className="fixed z-80 cursor-zoom-in rounded-xl border border-primary-line bg-popover p-1.5 shadow-lg motion-safe:transition-opacity motion-safe:duration-200 starting:opacity-0"
    >
      <CertificatePicture
        item={item}
        sizes={`${MAX_WIDTH}px`}
        width={width}
        ratio={ratio}
        onRatio={onRatio}
      />
    </div>
  );
}
