import DocsPage, {
  generateMetadata as getDocsMetadata,
  generateStaticParams as getDocsParams,
} from "@modules/documentation/page";

type ComponentPageProps = { params: Promise<{ slug?: string[] }> };

function sourceProps({ params }: ComponentPageProps) {
  return { params: params.then(({ slug = [] }) => ({ slug: ["components", ...slug] })) };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getDocsParams()
    .filter(({ slug }) => slug[0] === "components")
    .map(({ slug }) => ({ slug: slug.slice(1) }));
}

export function generateMetadata(props: ComponentPageProps) {
  return getDocsMetadata(sourceProps(props));
}

export default function ComponentPage(props: ComponentPageProps) {
  return DocsPage(sourceProps(props));
}
