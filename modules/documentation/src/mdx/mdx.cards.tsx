import { RegistryIllustration, SiteLinkCard } from "@modules/website/catalog";
import { cn } from "@packages/ui/lib/utils";
import { BookOpen, CodeXml, Download, History, PackagePlus } from "lucide-react";
import { Children, type ReactNode } from "react";

const icons = {
  installation: Download,
  import: PackagePlus,
  contributing: CodeXml,
  changelog: History,
  kit: BookOpen,
  source: CodeXml,
  component: PackagePlus,
} as const;

export function DocsLinkCards({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="docs-link-cards"
      className={cn(
        "my-5 grid min-w-0 gap-3 bg-secondary/30",
        Children.count(children) > 1 && "sm:grid-cols-2",
      )}
    >
      {children}
    </div>
  );
}

export function DocsLinkCard({
  href,
  title,
  description,
  icon,
  illustration,
  meta,
}: {
  href: string;
  title: string;
  description: string;
  icon: keyof typeof icons;
  illustration?: string;
  meta?: string;
}) {
  const Icon = icons[icon];
  return (
    <SiteLinkCard
      href={href}
      title={title}
      description={description}
      icon={<Icon className="size-5" strokeWidth={1.5} />}
      meta={meta}
      illustration={illustration && <RegistryIllustration name={illustration} />}
    />
  );
}
