import DocsPage, {
  generateMetadata as getDocsMetadata,
  generateStaticParams as getDocsParams,
} from "@modules/documentation/page";
import { notFound } from "next/navigation";

type GuidePageProps = { params: Promise<{ name: string; slug?: string[] }> };

function isGuideKit(
  name: string | undefined,
): name is
  | "field-kit"
  | "form-kit"
  | "breadcrumbs-kit"
  | "action-kit"
  | "uploader-kit"
  | "filter-kit"
  | "pagination-kit"
  | "listing-kit"
  | "shell-kit" {
  return (
    name === "field-kit" ||
    name === "form-kit" ||
    name === "shell-kit" ||
    name === "action-kit" ||
    name === "uploader-kit" ||
    name === "filter-kit" ||
    name === "pagination-kit" ||
    name === "listing-kit" ||
    name === "breadcrumbs-kit"
  );
}

function sourceProps({ params }: GuidePageProps) {
  return {
    params: params.then(({ name, slug = [] }) => {
      if (!isGuideKit(name)) notFound();
      return { slug: ["kits", name, ...slug] };
    }),
  };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getDocsParams().flatMap(({ slug }) =>
    slug[0] === "kits" && isGuideKit(slug[1]) ? [{ name: slug[1], slug: slug.slice(2) }] : [],
  );
}

export function generateMetadata(props: GuidePageProps) {
  return getDocsMetadata(sourceProps(props));
}

export default function GuidePage(props: GuidePageProps) {
  return DocsPage(sourceProps(props));
}
