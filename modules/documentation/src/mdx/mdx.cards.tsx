import { RegistryIllustration, SiteLinkCard, SiteLinkCardGroup } from "@modules/website/catalog";
import { BookOpen, CodeXml, Download, History, PackagePlus } from "lucide-react";
import { Children, type ReactNode } from "react";
import { toPublicDocumentationPath } from "../content/content.routes";

const icons = {
  installation: Download,
  import: PackagePlus,
  contributing: CodeXml,
  changelog: History,
  kit: BookOpen,
  source: CodeXml,
  component: PackagePlus,
} as const;

/** All documentation groups share the contained surface; retain the authored prop for compatibility. */
export function DocsLinkCards({
  children,
  iconTone = "accent",
}: {
  children: ReactNode;
  contained?: boolean;
  iconTone?: "accent" | "neutral";
}) {
  return (
    <SiteLinkCardGroup
      data-slot="docs-link-cards"
      surface
      iconTone={iconTone}
      className="my-5"
      columns={Children.count(children) > 1 ? 2 : 1}
    >
      {children}
    </SiteLinkCardGroup>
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
      href={toPublicDocumentationPath(href)}
      title={title}
      description={description}
      icon={<Icon className="size-4" strokeWidth={1.5} />}
      meta={meta}
      illustration={illustration && <RegistryIllustration name={illustration} />}
    />
  );
}
