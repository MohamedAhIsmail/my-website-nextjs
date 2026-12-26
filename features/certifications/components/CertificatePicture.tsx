import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { PicturedCertification } from "../types/certification.types";

/** A4 on its side, the usual certificate, until the real shape is known. */
const DEFAULT_RATIO = 1.414;

/* Shapes of the pictures seen so far, so a second look opens at the right size. */
const knownRatios = new Map<string, number>();

/** A picture's width divided by its height, exact once it has loaded. */
export function usePictureRatio(src: string) {
  const [loadedRatio, setLoadedRatio] = useState<number>();
  const onRatio = (ratio: number) => {
    knownRatios.set(src, ratio);
    setLoadedRatio(ratio);
  };
  return {
    ratio: loadedRatio ?? knownRatios.get(src) ?? DEFAULT_RATIO,
    onRatio,
  };
}

interface CertificatePictureProps {
  item: PicturedCertification;
  /** Space the picture takes on screen, as in the `sizes` attribute. */
  sizes: string;
  width: number | string;
  ratio: number;
  onRatio: (ratio: number) => void;
}

/** The certificate itself, in a frame of its own shape. */
export function CertificatePicture({
  item,
  sizes,
  width,
  ratio,
  onRatio,
}: CertificatePictureProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg bg-muted",
        status === "loading" && "motion-safe:animate-pulse",
      )}
      style={{ width, aspectRatio: ratio }}
    >
      {status === "failed" ? (
        <p className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-muted-foreground">
          This picture couldn&apos;t be loaded.
        </p>
      ) : (
        <Image
          src={item.image}
          alt={`${item.title} certificate`}
          fill
          sizes={sizes}
          className="object-contain"
          onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => {
            if (naturalWidth && naturalHeight) {
              onRatio(naturalWidth / naturalHeight);
            }
            setStatus("ready");
          }}
          onError={() => setStatus("failed")}
        />
      )}
    </div>
  );
}
