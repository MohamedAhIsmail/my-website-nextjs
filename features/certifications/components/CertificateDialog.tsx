import { useEffect, useRef } from "react";
import { Icon } from "@/components/icons";
import type { PicturedCertification } from "../types/certification.types";
import { CertificatePicture, usePictureRatio } from "./CertificatePicture";

const MAX_WIDTH = 1100;

interface CertificateDialogProps {
  item: PicturedCertification;
  onClose: () => void;
}

/** The certificate at full size, over the page. */
export function CertificateDialog({ item, onClose }: CertificateDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { ratio, onRatio } = usePictureRatio(item.image);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="certificate-title"
      data-lenis-prevent
      onClose={onClose}
      // The content fills the dialog, so only the backdrop is a direct hit.
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-w-none overscroll-contain rounded-2xl border border-border bg-card p-0 text-foreground shadow-lg backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/70 motion-safe:transition-opacity motion-safe:duration-200 starting:opacity-0"
    >
      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <div className="flex w-0 min-w-full items-center gap-3">
          <div className="min-w-0 flex-1">
            <h3 id="certificate-title" className="font-semibold text-body">
              {item.title}
            </h3>
            <p className="text-sm text-muted-foreground">{item.subtitle}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-border bg-background transition-colors hover:border-primary-line hover:bg-primary-soft hover:text-primary [&_svg]:size-4.5"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="flex min-w-[min(320px,100vw-4rem)] justify-center">
          <CertificatePicture
            item={item}
            sizes={`(max-width: ${MAX_WIDTH}px) 100vw, ${MAX_WIDTH}px`}
            width={`min(${MAX_WIDTH}px, 100vw - 4rem, max(200px, 100dvh - 13rem) * ${ratio})`}
            ratio={ratio}
            onRatio={onRatio}
          />
        </div>

        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-10 items-center gap-2 self-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground no-underline transition-colors hover:bg-primary-strong [&_svg]:size-4"
          >
            View credential
            <Icon name="external" />
          </a>
        )}
      </div>
    </dialog>
  );
}
