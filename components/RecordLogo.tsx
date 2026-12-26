import Image from "next/image";

/** A company, school or issuer logo. White behind it suits any logo colour. */
export function RecordLogo({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={40}
      height={40}
      className="w-10 h-10 rounded-[10px] object-contain bg-white p-1 border border-border shrink-0"
    />
  );
}
