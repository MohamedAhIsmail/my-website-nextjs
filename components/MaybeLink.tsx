import type { ReactNode } from "react";

interface MaybeLinkProps {
  href?: string;
  children: ReactNode;
}

/** Links to another site when there is an address, and is plain text if not. */
export function MaybeLink({ href, children }: MaybeLinkProps) {
  if (!href) return children;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-inherit no-underline hover:underline"
    >
      {children}
    </a>
  );
}
