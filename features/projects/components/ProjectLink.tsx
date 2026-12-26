import { Icon, type IconName } from "@/components/icons";

interface ProjectLinkProps {
  href: string;
  icon: IconName;
  label: string;
}

export function ProjectLink({ href, icon, label }: ProjectLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary no-underline hover:underline transition-opacity duration-150 hover:opacity-80 [&_svg]:w-3.75 [&_svg]:h-3.75"
    >
      <Icon name={icon} /> {label}
    </a>
  );
}
